import { TestBed } from '@angular/core/testing';
import { vi } from 'vitest';
import {
  BOARD_SIZE,
  Board,
  BoardCell,
  MAX_MOVES_WITHOUT_PROGRESS,
} from '../../models/checkers.model';
import { CheckersAudioService } from '../audio/checkers-audio.service';
import { CheckersAiService } from '../checkers-ai/checkers-ai.service';
import { CheckersEngineService } from './checkers-engine.service';

function createEmptyBoard(): BoardCell[][] {
  return Array.from({ length: BOARD_SIZE }, () =>
    Array.from({ length: BOARD_SIZE }, () => null as BoardCell),
  );
}

describe('CheckersEngineService', () => {
  let engine: CheckersEngineService;
  let audio: CheckersAudioService;
  let ai: CheckersAiService;

  beforeEach(() => {
    vi.useFakeTimers();
    localStorage.clear();
    TestBed.configureTestingModule({});
    engine = TestBed.inject(CheckersEngineService);
    audio = TestBed.inject(CheckersAudioService);
    ai = TestBed.inject(CheckersAiService);
    vi.spyOn(audio, 'play').mockImplementation(() => undefined);
  });

  afterEach(() => {
    engine.ngOnDestroy();
    vi.useRealTimers();
    localStorage.clear();
  });

  it('should start in IDLE status and reset properly on startGame and stopGame', () => {
    expect(engine.status()).toBe('IDLE');
    expect(engine.canUndo()).toBe(false);
    expect(engine.mustCapture()).toBe(false);
    expect(engine.movablePositionKeys().size).toBe(0);

    // Ignora cliques enquanto IDLE
    engine.selectCell(5, 0);
    expect(engine.selectedPos()).toBeNull();

    engine.startGame();
    expect(engine.status()).toBe('PLAYING');
    expect(engine.currentTurn()).toBe('player');
    expect(engine.pieceCounts().player).toBe(12);
    expect(engine.pieceCounts().opponent).toBe(12);

    engine.stopGame();
    expect(engine.status()).toBe('IDLE');
  });

  it('should allow selecting, deselecting, clearing selection, and moving in PvP mode', () => {
    engine.setMode('pvp');
    engine.startGame();

    // Seleciona peça clara (5, 0) -> destinos válidos [(4, 1)]
    engine.selectCell(5, 0);
    expect(engine.selectedPos()).toEqual({ row: 5, col: 0 });
    expect(engine.validSteps()).toHaveLength(1);
    expect(audio.play).toHaveBeenCalledWith('select');

    // Clicar novamente deseleciona
    engine.selectCell(5, 0);
    expect(engine.selectedPos()).toBeNull();

    // Seleciona e limpa com clearSelection
    engine.selectCell(5, 0);
    engine.clearSelection();
    expect(engine.selectedPos()).toBeNull();

    // Clicar em casa vazia limpa seleção
    engine.selectCell(5, 0);
    engine.selectCell(3, 2);
    expect(engine.selectedPos()).toBeNull();

    // Executa movimento válido (5, 0) -> (4, 1)
    engine.selectCell(5, 0);
    engine.selectCell(4, 1);

    expect(engine.board()[5][0]).toBeNull();
    expect(engine.board()[4][1]?.color).toBe('player');
    expect(engine.currentTurn()).toBe('opponent');
    expect(engine.lastMove()).toEqual({ from: { row: 5, col: 0 }, to: { row: 4, col: 1 } });
    expect(engine.canUndo()).toBe(true);
    expect(audio.play).toHaveBeenCalledWith('move');

    // Desfaz jogada em PvP
    engine.undoMove();
    expect(engine.currentTurn()).toBe('player');
    expect(engine.board()[5][0]?.color).toBe('player');
    expect(engine.board()[4][1]).toBeNull();
  });

  it('should trigger AI turn after human move and support undo back to human turn', () => {
    engine.setMode('ai');
    engine.setDifficulty('easy');
    engine.startGame();

    engine.selectCell(5, 0);
    engine.selectCell(4, 1);

    expect(engine.isAiThinking()).toBe(true);
    // Ignora cliques durante turno da IA
    engine.selectCell(5, 2);
    expect(engine.selectedPos()).toBeNull();

    vi.advanceTimersByTime(500);

    expect(engine.isAiThinking()).toBe(false);
    expect(engine.currentTurn()).toBe('player');
    expect(engine.canUndo()).toBe(true);

    // Undo em modo IA volta até o turno anterior do jogador
    engine.undoMove();
    expect(engine.currentTurn()).toBe('player');
    expect(engine.board()[5][0]?.color).toBe('player');
    expect(engine.board()[4][1]).toBeNull();
  });

  it('should enforce mandatory capture, multi-jump chain lock, and undo mid-chain', () => {
    engine.setMode('pvp');
    engine.startGame();

    const board = createEmptyBoard();
    board[5][0] = { id: 1, color: 'player', isKing: false };
    board[5][4] = { id: 2, color: 'player', isKing: false };
    board[4][5] = { id: 3, color: 'opponent', isKing: false };
    board[2][5] = { id: 4, color: 'opponent', isKing: false };
    board[0][1] = { id: 5, color: 'opponent', isKing: false };

    (engine as unknown as { _board: { set: (b: Board) => void } })._board.set(board);

    expect(engine.mustCapture()).toBe(true);

    // Tentar selecionar peça sem captura obrigatória mostra alerta
    engine.selectCell(5, 0);
    expect(engine.selectedPos()).toBeNull();
    expect(engine.statusAnnouncement()).toContain('Captura obrigatória');

    // Seleciona peça com cadeia dupla (5,4) -> (3,6) -> (1,4)
    engine.selectCell(5, 4);
    engine.selectCell(3, 6);

    // Permanece travado na cadeia em (3,6)
    expect(engine.chainPos()).toEqual({ row: 3, col: 6 });
    expect(engine.selectedPos()).toEqual({ row: 3, col: 6 });
    expect(engine.capturedByPlayer()).toBe(1);
    expect(engine.movablePositionKeys().has('3,6')).toBe(true);

    // Não permite limpar seleção nem trocar peça durante cadeia
    engine.clearSelection();
    expect(engine.selectedPos()).toEqual({ row: 3, col: 6 });
    engine.selectCell(5, 0);
    expect(engine.selectedPos()).toEqual({ row: 3, col: 6 });

    // Undo no meio da cadeia restaura o estado inicial antes do primeiro salto
    engine.undoMove();
    expect(engine.chainPos()).toBeNull();
    expect(engine.capturedByPlayer()).toBe(0);
    expect(engine.board()[5][4]?.color).toBe('player');
    expect(engine.board()[4][5]?.color).toBe('opponent');

    // Agora completa toda a cadeia dupla
    engine.selectCell(5, 4);
    engine.selectCell(3, 6);
    engine.selectCell(1, 4);

    expect(engine.chainPos()).toBeNull();
    expect(engine.capturedByPlayer()).toBe(2);
    expect(engine.currentTurn()).toBe('opponent');
  });

  it('should promote to king, handle victory, opponent victory, and draw by 40 moves', () => {
    engine.setMode('pvp');
    engine.startGame();

    // Cenário de coroação e vitória imediata do jogador (única peça inimiga capturada)
    const winBoard = createEmptyBoard();
    winBoard[2][3] = { id: 1, color: 'player', isKing: false };
    winBoard[1][2] = { id: 2, color: 'opponent', isKing: false };

    (engine as unknown as { _board: { set: (b: Board) => void } })._board.set(winBoard);

    engine.selectCell(2, 3);
    engine.selectCell(0, 1);

    expect(engine.board()[0][1]?.isKing).toBe(true);
    expect(engine.status()).toBe('GAME_OVER');
    expect(engine.winner()).toBe('player');
    expect(engine.playerWins()).toBe(1);
    expect(engine.currentStreak()).toBe(1);
    expect(engine.bestStreak()).toBe(1);
    expect(audio.play).toHaveBeenCalledWith('king');
    expect(audio.play).toHaveBeenCalledWith('win');

    // Cenário de vitória do oponente (peças escuras) em PvP
    engine.startGame();
    const oppWinBoard = createEmptyBoard();
    oppWinBoard[5][2] = { id: 1, color: 'opponent', isKing: false };
    oppWinBoard[6][3] = { id: 2, color: 'player', isKing: false };
    (engine as unknown as { _board: { set: (b: Board) => void } })._board.set(oppWinBoard);
    (engine as unknown as { _currentTurn: { set: (c: 'opponent') => void } })._currentTurn.set(
      'opponent',
    );

    engine.selectCell(5, 2);
    engine.selectCell(7, 4);

    expect(engine.status()).toBe('GAME_OVER');
    expect(engine.winner()).toBe('opponent');
    expect(engine.opponentWins()).toBe(1);
    expect(engine.capturedByOpponent()).toBe(1);
    expect(engine.currentStreak()).toBe(0);

    // Cenário de empate por 40 lances sem progresso (apenas damas movendo)
    engine.startGame();
    const drawBoard = createEmptyBoard();
    drawBoard[4][3] = { id: 1, color: 'player', isKing: true };
    drawBoard[1][2] = { id: 2, color: 'opponent', isKing: true };
    (engine as unknown as { _board: { set: (b: Board) => void } })._board.set(drawBoard);
    (
      engine as unknown as { _movesWithoutProgress: { set: (n: number) => void } }
    )._movesWithoutProgress.set(MAX_MOVES_WITHOUT_PROGRESS - 1);

    engine.selectCell(4, 3);
    engine.selectCell(3, 4);

    expect(engine.status()).toBe('GAME_OVER');
    expect(engine.winner()).toBe('draw');
    expect(engine.draws()).toBe(1);
    expect(audio.play).toHaveBeenCalledWith('draw');
  });

  it('should execute AI multi-jump chain step by step and handle AI win / AI no-moves fallback', () => {
    engine.setMode('ai');
    engine.startGame();

    // IA realiza captura dupla e vence o jogo (e coroa na linha 7)
    const aiChainBoard = createEmptyBoard();
    aiChainBoard[2][5] = { id: 9, color: 'opponent', isKing: false }; // bloqueia captura do jogador sobre (3,4)
    aiChainBoard[3][4] = { id: 1, color: 'opponent', isKing: false };
    aiChainBoard[4][3] = { id: 2, color: 'player', isKing: false };
    aiChainBoard[6][3] = { id: 3, color: 'player', isKing: false };
    // Um peão extra do jogador para fazer o 1o lance que desencadeia a IA
    aiChainBoard[1][0] = { id: 4, color: 'player', isKing: false };

    (engine as unknown as { _board: { set: (b: Board) => void } })._board.set(aiChainBoard);
    vi.spyOn(ai, 'chooseBestMove').mockReturnValue({
      from: { row: 3, col: 4 },
      to: { row: 7, col: 4 },
      path: [
        { row: 3, col: 4 },
        { row: 5, col: 2 },
        { row: 7, col: 4 },
      ],
      captured: [
        { row: 4, col: 3 },
        { row: 6, col: 3 },
      ],
    });

    // Jogador move (1,0) -> (0,1) coroando
    engine.selectCell(1, 0);
    engine.selectCell(0, 1);

    expect(engine.isAiThinking()).toBe(true);
    vi.advanceTimersByTime(450); // 1o salto da IA
    expect(engine.capturedByOpponent()).toBe(1);

    vi.advanceTimersByTime(300); // 2o salto da IA + promoção
    expect(engine.capturedByOpponent()).toBe(2);
    expect(engine.board()[7][4]?.isKing).toBe(true);
    expect(engine.isAiThinking()).toBe(false);

    // Testa toggleMute e setMode reiniciando jogo em andamento
    engine.toggleMute();
    expect(engine.isMuted()).toBe(true);
    engine.setMode('pvp');
    expect(engine.mode()).toBe('pvp');
    expect(engine.status()).toBe('PLAYING');
  });

  it('should finish with player victory if AI returns null move and handle AI defeat sound', () => {
    engine.setMode('ai');
    engine.startGame();
    vi.spyOn(ai, 'chooseBestMove').mockReturnValue(null);

    engine.selectCell(5, 0);
    engine.selectCell(4, 1);
    vi.advanceTimersByTime(500);

    expect(engine.status()).toBe('GAME_OVER');
    expect(engine.winner()).toBe('player');

    // Também verifica som 'lose' quando IA vence no modo ai
    engine.startGame();
    const loseBoard = createEmptyBoard();
    loseBoard[4][3] = { id: 1, color: 'opponent', isKing: false };
    loseBoard[6][1] = { id: 2, color: 'player', isKing: false };
    (engine as unknown as { _board: { set: (b: Board) => void } })._board.set(loseBoard);
    vi.spyOn(ai, 'chooseBestMove').mockReturnValue({
      from: { row: 4, col: 3 },
      to: { row: 6, col: 1 },
      path: [
        { row: 4, col: 3 },
        { row: 6, col: 1 },
      ],
      captured: [{ row: 5, col: 2 }],
    });

    // Jogador move (6,1) -> (5,2), IA captura e elimina única peça do jogador
    engine.selectCell(6, 1);
    engine.selectCell(5, 2);
    vi.advanceTimersByTime(500);

    expect(engine.status()).toBe('GAME_OVER');
    expect(engine.winner()).toBe('opponent');
    expect(audio.play).toHaveBeenCalledWith('lose');
  });
});
