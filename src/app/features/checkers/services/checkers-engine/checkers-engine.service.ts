import { computed, inject, Injectable, OnDestroy, signal } from '@angular/core';
import {
  AiDifficulty,
  BOARD_SIZE,
  Board,
  CheckersGameStatus,
  CheckersHistorySnapshot,
  CheckersStep,
  CheckersWinner,
  GameMode,
  LastMoveHighlight,
  MAX_MOVES_WITHOUT_PROGRESS,
  PlayerColor,
  Position,
} from '../../models/checkers.model';
import { CheckersSettingsStore } from '../../stores/checkers-settings/checkers-settings.store';
import { CheckersAudioService } from '../audio/checkers-audio.service';
import { CheckersAiService } from '../checkers-ai/checkers-ai.service';
import { CheckersRulesService } from '../checkers-rules/checkers-rules.service';

const AI_MOVE_DELAY_MS = 420;
const AI_CHAIN_STEP_DELAY_MS = 280;

@Injectable({
  providedIn: 'root',
})
export class CheckersEngineService implements OnDestroy {
  private readonly rules = inject(CheckersRulesService);
  private readonly ai = inject(CheckersAiService);
  private readonly audio = inject(CheckersAudioService);
  private readonly store = inject(CheckersSettingsStore);

  private readonly _board = signal<Board>(this.rules.createInitialBoard());
  private readonly _status = signal<CheckersGameStatus>('IDLE');
  private readonly _currentTurn = signal<PlayerColor>('player');
  private readonly _winner = signal<CheckersWinner>(null);
  private readonly _selectedPos = signal<Position | null>(null);
  private readonly _chainPos = signal<Position | null>(null);
  private readonly _lastMove = signal<LastMoveHighlight | null>(null);
  private readonly _capturedByPlayer = signal<number>(0);
  private readonly _capturedByOpponent = signal<number>(0);
  private readonly _movesWithoutProgress = signal<number>(0);
  private readonly _history = signal<readonly CheckersHistorySnapshot[]>([]);
  private readonly _isAiThinking = signal<boolean>(false);
  private readonly _statusAnnouncement = signal<string>('Pronto para jogar Damas.');

  private aiTimerId: ReturnType<typeof setTimeout> | null = null;
  private chainPendingSnapshot: CheckersHistorySnapshot | null = null;

  public readonly boardSize = BOARD_SIZE;
  public readonly board = this._board.asReadonly();
  public readonly status = this._status.asReadonly();
  public readonly currentTurn = this._currentTurn.asReadonly();
  public readonly winner = this._winner.asReadonly();
  public readonly selectedPos = this._selectedPos.asReadonly();
  public readonly chainPos = this._chainPos.asReadonly();
  public readonly lastMove = this._lastMove.asReadonly();
  public readonly capturedByPlayer = this._capturedByPlayer.asReadonly();
  public readonly capturedByOpponent = this._capturedByOpponent.asReadonly();
  public readonly isAiThinking = this._isAiThinking.asReadonly();
  public readonly statusAnnouncement = this._statusAnnouncement.asReadonly();

  public readonly mode = computed(() => this.store.state().mode);
  public readonly difficulty = computed(() => this.store.state().difficulty);
  public readonly playerWins = computed(() => this.store.state().playerWins);
  public readonly opponentWins = computed(() => this.store.state().opponentWins);
  public readonly draws = computed(() => this.store.state().draws);
  public readonly currentStreak = computed(() => this.store.state().currentStreak);
  public readonly bestStreak = computed(() => this.store.state().bestStreak);
  public readonly isMuted = this.audio.isMuted;

  public readonly pieceCounts = computed(() => this.rules.countPieces(this._board()));

  public readonly mustCapture = computed(() => {
    if (this._status() !== 'PLAYING' || this._isAiThinking()) {
      return false;
    }
    if (this._chainPos()) {
      return true;
    }
    return this.rules.hasMandatoryCapture(this._board(), this._currentTurn());
  });

  public readonly movablePositionKeys = computed(() => {
    if (this._status() !== 'PLAYING' || this._isAiThinking()) {
      return new Set<string>();
    }
    const chain = this._chainPos();
    if (chain) {
      return new Set<string>([`${chain.row},${chain.col}`]);
    }
    const positions = this.rules.getMovablePositions(this._board(), this._currentTurn());
    return new Set(positions.map((pos) => `${pos.row},${pos.col}`));
  });

  public readonly validSteps = computed<readonly CheckersStep[]>(() => {
    const selected = this._selectedPos();
    if (!selected || this._status() !== 'PLAYING' || this._isAiThinking()) {
      return [];
    }
    return this.rules.getValidNextStepsForPosition(
      this._board(),
      this._currentTurn(),
      selected,
      this._chainPos() !== null,
    );
  });

  public readonly canUndo = computed(() => {
    if (this._status() !== 'PLAYING' || this._isAiThinking()) {
      return false;
    }
    return this._history().length > 0 || this.chainPendingSnapshot !== null;
  });

  public ngOnDestroy(): void {
    this.stopGame();
  }

  public startGame(): void {
    this.clearAiTimer();
    this.chainPendingSnapshot = null;
    this._board.set(this.rules.createInitialBoard());
    this._status.set('PLAYING');
    this._currentTurn.set('player');
    this._winner.set(null);
    this._selectedPos.set(null);
    this._chainPos.set(null);
    this._lastMove.set(null);
    this._capturedByPlayer.set(0);
    this._capturedByOpponent.set(0);
    this._movesWithoutProgress.set(0);
    this._history.set([]);
    this._isAiThinking.set(false);
    this._statusAnnouncement.set('Partida iniciada! Vez das peças claras.');
  }

  public stopGame(): void {
    this.clearAiTimer();
    this.chainPendingSnapshot = null;
    this._isAiThinking.set(false);
    this._selectedPos.set(null);
    this._chainPos.set(null);
    this._status.set('IDLE');
  }

  public setMode(mode: GameMode): void {
    this.store.updatePartialState({ mode });
    if (this._status() === 'PLAYING') {
      this.startGame();
    }
  }

  public setDifficulty(difficulty: AiDifficulty): void {
    this.store.updatePartialState({ difficulty });
  }

  public toggleMute(): void {
    this.audio.toggleMute();
  }

  public clearSelection(): void {
    if (this._chainPos()) {
      return;
    }
    this._selectedPos.set(null);
  }

  public selectCell(row: number, col: number): void {
    if (this._status() !== 'PLAYING' || this._isAiThinking()) {
      return;
    }

    if (this.mode() === 'ai' && this._currentTurn() === 'opponent') {
      return;
    }

    const matchingStep = this.validSteps().find(
      (step) => step.to.row === row && step.to.col === col,
    );
    if (matchingStep) {
      this.executeHumanStep(matchingStep);
      return;
    }

    // Durante uma captura em cadeia, o jogador não pode trocar de peça
    if (this._chainPos()) {
      return;
    }

    const cell = this._board()[row]?.[col];
    if (!cell || cell.color !== this._currentTurn()) {
      this._selectedPos.set(null);
      return;
    }

    const key = `${row},${col}`;
    if (!this.movablePositionKeys().has(key)) {
      this._statusAnnouncement.set('Captura obrigatória! Selecione uma peça destacada.');
      return;
    }

    const currentSelected = this._selectedPos();
    if (currentSelected && currentSelected.row === row && currentSelected.col === col) {
      this._selectedPos.set(null);
      return;
    }

    this._selectedPos.set({ row, col });
    this.audio.play('select');
  }

  public undoMove(): void {
    if (!this.canUndo()) {
      return;
    }

    this.clearAiTimer();

    // Se estiver no meio de uma captura encadeada, restaura o estado antes de iniciar a cadeia
    if (this.chainPendingSnapshot) {
      this.restoreSnapshot(this.chainPendingSnapshot);
      this.chainPendingSnapshot = null;
      this._statusAnnouncement.set('Jogada desfeita.');
      return;
    }

    const history = this._history();
    if (history.length === 0) {
      return;
    }

    if (this.mode() === 'ai') {
      // Volta até o último snapshot cujo turno era do jogador humano
      let targetIndex = history.length - 1;
      while (targetIndex > 0 && history[targetIndex].currentTurn !== 'player') {
        targetIndex--;
      }
      const target = history[targetIndex];
      this._history.set(history.slice(0, targetIndex));
      this.restoreSnapshot(target);
      this._statusAnnouncement.set('Último turno desfeito.');
      return;
    }

    const previous = history[history.length - 1];
    this._history.set(history.slice(0, -1));
    this.restoreSnapshot(previous);
    this._statusAnnouncement.set('Jogada desfeita.');
  }

  private executeHumanStep(step: CheckersStep): void {
    const activeTurn = this._currentTurn();
    const isStartingChain = this._chainPos() === null;
    const movingPieceBefore = this._board()[step.from.row][step.from.col];
    const snapshot = isStartingChain ? this.createSnapshot() : this.chainPendingSnapshot!;

    // Primeiro aplicamos o passo sem promover para verificar se há continuação de captura
    const provisional = this.rules.applyStep(this._board(), step, false);
    const hasMoreCaptures =
      step.captured !== null &&
      this.rules.getValidNextStepsForPosition(provisional.board, activeTurn, step.to, true).length >
        0;

    if (step.captured) {
      if (activeTurn === 'player') {
        this._capturedByPlayer.update((v) => v + 1);
      } else {
        this._capturedByOpponent.update((v) => v + 1);
      }
    }

    this._lastMove.set({ from: step.from, to: step.to });

    if (hasMoreCaptures) {
      this.chainPendingSnapshot = snapshot;
      this._board.set(provisional.board);
      this._chainPos.set(step.to);
      this._selectedPos.set(step.to);
      this.audio.play('capture');
      this._statusAnnouncement.set('Captura múltipla! Continue saltando com a mesma peça.');
      return;
    }

    // Fim do turno: aplica promoção caso tenha alcançado a última linha
    const finalResult = this.rules.applyStep(this._board(), step, true);
    this._board.set(finalResult.board);
    this._history.update((items) => [...items, snapshot]);
    this.chainPendingSnapshot = null;
    this._chainPos.set(null);
    this._selectedPos.set(null);

    const madeProgress =
      step.captured !== null || (movingPieceBefore !== null && !movingPieceBefore.isKing);
    this._movesWithoutProgress.set(madeProgress ? 0 : this._movesWithoutProgress() + 1);

    if (finalResult.promoted) {
      this.audio.play('king');
    } else if (step.captured) {
      this.audio.play('capture');
    } else {
      this.audio.play('move');
    }

    this.advanceTurn(activeTurn, finalResult.promoted);
  }

  private advanceTurn(justMoved: PlayerColor, promoted: boolean): void {
    const nextTurn = this.rules.getOpponent(justMoved);
    const counts = this.rules.countPieces(this._board());
    const nextHasPieces = nextTurn === 'player' ? counts.player > 0 : counts.opponent > 0;
    const nextLegalMoves = nextHasPieces
      ? this.rules.getLegalTurnMoves(this._board(), nextTurn)
      : [];

    if (!nextHasPieces || nextLegalMoves.length === 0) {
      this.finishGame(justMoved);
      return;
    }

    if (this._movesWithoutProgress() >= MAX_MOVES_WITHOUT_PROGRESS) {
      this.finishGame('draw');
      return;
    }

    this._currentTurn.set(nextTurn);

    if (this.mode() === 'ai' && nextTurn === 'opponent') {
      this._isAiThinking.set(true);
      this._statusAnnouncement.set('IA analisando melhor jogada...');
      this.scheduleAiTurn();
      return;
    }

    const playerLabel = nextTurn === 'player' ? 'peças claras' : 'peças escuras';
    const promoPrefix = promoted ? 'Dama coroada! ' : '';
    this._statusAnnouncement.set(`${promoPrefix}Vez das ${playerLabel}.`);
  }

  private scheduleAiTurn(): void {
    this.clearAiTimer();
    this.aiTimerId = setTimeout(() => {
      this.aiTimerId = null;
      if (this._status() !== 'PLAYING' || this._currentTurn() !== 'opponent') {
        this._isAiThinking.set(false);
        return;
      }

      const bestMove = this.ai.chooseBestMove(this._board(), 'opponent', this.difficulty());
      if (!bestMove) {
        this._isAiThinking.set(false);
        this.finishGame('player');
        return;
      }

      const snapshot = this.createSnapshot();
      this._history.update((items) => [...items, snapshot]);
      this.executeAiPathSteps(bestMove.path, bestMove.captured, 0);
    }, AI_MOVE_DELAY_MS);
  }

  private executeAiPathSteps(
    path: readonly Position[],
    captured: readonly Position[],
    stepIndex: number,
  ): void {
    const from = path[stepIndex];
    const to = path[stepIndex + 1];
    const capturedPos = captured[stepIndex] ?? null;
    const isFinalStep = stepIndex === path.length - 2;
    const pieceBefore = this._board()[from.row][from.col];

    const result = this.rules.applyStep(
      this._board(),
      { from, to, captured: capturedPos },
      isFinalStep,
    );

    this._board.set(result.board);
    this._lastMove.set({ from, to });

    if (capturedPos) {
      this._capturedByOpponent.update((v) => v + 1);
    }

    if (!isFinalStep) {
      this.audio.play('capture');
      this.aiTimerId = setTimeout(() => {
        this.aiTimerId = null;
        if (this._status() !== 'PLAYING') {
          this._isAiThinking.set(false);
          return;
        }
        this.executeAiPathSteps(path, captured, stepIndex + 1);
      }, AI_CHAIN_STEP_DELAY_MS);
      return;
    }

    const madeProgress = captured.length > 0 || (pieceBefore !== null && !pieceBefore.isKing);
    this._movesWithoutProgress.set(madeProgress ? 0 : this._movesWithoutProgress() + 1);

    if (result.promoted) {
      this.audio.play('king');
    } else if (capturedPos) {
      this.audio.play('capture');
    } else {
      this.audio.play('move');
    }

    this._isAiThinking.set(false);
    this.advanceTurn('opponent', result.promoted);
  }

  private finishGame(winner: Exclude<CheckersWinner, null>): void {
    this.clearAiTimer();
    this._isAiThinking.set(false);
    this._selectedPos.set(null);
    this._chainPos.set(null);
    this._winner.set(winner);
    this._status.set('GAME_OVER');

    if (winner === 'player') {
      const nextStreak = this.currentStreak() + 1;
      this.store.updatePartialState({
        playerWins: this.playerWins() + 1,
        currentStreak: nextStreak,
        bestStreak: Math.max(this.bestStreak(), nextStreak),
      });
      this.audio.play('win');
      this._statusAnnouncement.set(
        this.mode() === 'ai' ? 'Vitória! Você derrotou a IA.' : 'Vitória das peças claras!',
      );
      return;
    }

    if (winner === 'opponent') {
      this.store.updatePartialState({
        opponentWins: this.opponentWins() + 1,
        currentStreak: 0,
      });
      this.audio.play(this.mode() === 'ai' ? 'lose' : 'win');
      this._statusAnnouncement.set(
        this.mode() === 'ai' ? 'A IA venceu a partida.' : 'Vitória das peças escuras!',
      );
      return;
    }

    this.store.updatePartialState({
      draws: this.draws() + 1,
      currentStreak: 0,
    });
    this.audio.play('draw');
    this._statusAnnouncement.set('Empate por 40 lances sem progresso.');
  }

  private createSnapshot(): CheckersHistorySnapshot {
    return {
      board: this.rules.cloneBoard(this._board()),
      currentTurn: this._currentTurn(),
      movesWithoutProgress: this._movesWithoutProgress(),
      lastMove: this._lastMove(),
      capturedByPlayer: this._capturedByPlayer(),
      capturedByOpponent: this._capturedByOpponent(),
    };
  }

  private restoreSnapshot(snapshot: CheckersHistorySnapshot): void {
    this._board.set(this.rules.cloneBoard(snapshot.board));
    this._currentTurn.set(snapshot.currentTurn);
    this._movesWithoutProgress.set(snapshot.movesWithoutProgress);
    this._lastMove.set(snapshot.lastMove);
    this._capturedByPlayer.set(snapshot.capturedByPlayer);
    this._capturedByOpponent.set(snapshot.capturedByOpponent);
    this._selectedPos.set(null);
    this._chainPos.set(null);
    this._isAiThinking.set(false);
  }

  private clearAiTimer(): void {
    if (this.aiTimerId !== null) {
      clearTimeout(this.aiTimerId);
      this.aiTimerId = null;
    }
  }
}
