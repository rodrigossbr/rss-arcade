export type AppLang = 'pt' | 'en';

export interface ArcadeDictionary {
  readonly langToggleAria: string;
  readonly langToggleTitle: string;
  readonly themeSelector: {
    readonly groupAria: string;
    readonly arcade: string;
    readonly dark: string;
    readonly light: string;
  };
  readonly home: {
    readonly subtitle: string;
    readonly playNow: string;
    readonly allRightsReserved: string;
    readonly developedBy: string;
    readonly mitLicense: string;
    readonly cards: {
      readonly snakeTitle: string;
      readonly snakeDesc: string;
      readonly riverTitle: string;
      readonly riverDesc: string;
      readonly checkersTitle: string;
      readonly checkersDesc: string;
      readonly junglePitTitle: string;
      readonly junglePitDesc: string;
      readonly upcomingTitle: string;
      readonly upcomingDesc: string;
    };
  };
  readonly snake: {
    readonly score: string;
    readonly highScore: string;
    readonly walls: string;
    readonly sound: string;
    readonly startHint: string;
    readonly playNow: string;
    readonly paused: string;
    readonly resume: string;
    readonly finalScore: string;
    readonly tryAgain: string;
    readonly youWin: string;
    readonly playAgain: string;
    readonly controlsHint: string;
  };
  readonly riverRaid: {
    readonly score: string;
    readonly highScore: string;
    readonly fuel: string;
    readonly destroyed: string;
    readonly finalScore: string;
    readonly startMission: string;
    readonly tryAgain: string;
    readonly sound: string;
    readonly controlsLine1: string;
    readonly controlsLine2: string;
  };
  readonly checkers: {
    readonly lightPieces: string;
    readonly turn: string;
    readonly wins: string;
    readonly ai: string;
    readonly player2: string;
    readonly ready: string;
    readonly end: string;
    readonly aiThinking: string;
    readonly capture: string;
    readonly yourTurn: string;
    readonly captureP2: string;
    readonly turnP2: string;
    readonly undoAria: string;
    readonly undoBtn: string;
    readonly restartAria: string;
    readonly restartBtn: string;
    readonly toggleSoundAria: string;
    readonly soundOffBtn: string;
    readonly soundOnBtn: string;
    readonly startDialogAria: string;
    readonly title: string;
    readonly subtitle: string;
    readonly playNow: string;
    readonly gameOverDialogAria: string;
    readonly drawTitle: string;
    readonly youWinTitle: string;
    readonly aiWinsTitle: string;
    readonly lightWinsTitle: string;
    readonly darkWinsTitle: string;
    readonly drawSubtitle: string;
    readonly capturesPrefix: string;
    readonly playAgain: string;
    readonly modeGroupAria: string;
    readonly vsAi: string;
    readonly twoPlayers: string;
    readonly difficultyGroupAria: string;
    readonly easy: string;
    readonly medium: string;
    readonly hard: string;
    readonly soundLabel: string;
    readonly boardAria: string;
    readonly hintRules: string;
    readonly hintUndo: string;
    readonly hintClear: string;
  };
  readonly junglePit: {
    readonly title: string;
    readonly subtitle: string;
    readonly score: string;
    readonly highScore: string;
    readonly stage: string;
    readonly lives: string;
    readonly time: string;
    readonly relics: string;
    readonly screen: string;
    readonly startExpedition: string;
    readonly continueStage: string;
    readonly nextStage: string;
    readonly retryStage: string;
    readonly playAgain: string;
    readonly resume: string;
    readonly pause: string;
    readonly paused: string;
    readonly stageCleared: string;
    readonly timeBonus: string;
    readonly gameOver: string;
    readonly victoryTitle: string;
    readonly victorySubtitle: string;
    readonly finalScore: string;
    readonly selectStage: string;
    readonly soundOn: string;
    readonly soundOff: string;
    readonly controlsDesktop: string;
    readonly controlsShortcuts: string;
    readonly canvasAria: string;
    readonly stageNames: readonly string[];
  };
}

export const ARCADE_DICTIONARY: Readonly<Record<AppLang, ArcadeDictionary>> = {
  pt: {
    langToggleAria: 'Alternar idioma para Inglês',
    langToggleTitle: 'Switch to English',
    themeSelector: {
      groupAria: 'Seleção de tema',
      arcade: 'Modo Arcade',
      dark: 'Modo Escuro',
      light: 'Modo Claro',
    },
    home: {
      subtitle: 'Coletânea interativa de jogos clássicos desenvolvidos nativamente em Angular',
      playNow: 'JOGAR AGORA',
      allRightsReserved: 'Todos os direitos reservados.',
      developedBy: 'Desenvolvido por',
      mitLicense: 'Licença MIT',
      cards: {
        snakeTitle: 'Snake Game',
        snakeDesc: 'O clássico. Coma, cresça e sobreviva!',
        riverTitle: 'River Raid Game',
        riverDesc: 'O clássico de aviões do Atari!',
        checkersTitle: 'Damas',
        checkersDesc: 'Damas Brasileiras contra IA Minimax ou 2 jogadores!',
        junglePitTitle: 'Jungle Pit',
        junglePitDesc: 'Aventura retrô estilo Pitfall com 10 fases, cipós, jacarés e túneis!',
        upcomingTitle: 'Em Breve',
        upcomingDesc: 'Próximo lançamento: Tetris está em desenvolvimento!',
      },
    },
    snake: {
      score: 'PONTOS',
      highScore: 'RECORDE',
      walls: 'Paredes',
      sound: 'Som',
      startHint: 'Use as setas para mover',
      playNow: 'JOGAR AGORA',
      paused: 'PAUSADO',
      resume: 'CONTINUAR',
      finalScore: 'Pontuação Final',
      tryAgain: 'TENTAR DE NOVO',
      youWin: 'VOCÊ VENCEU!',
      playAgain: 'JOGAR NOVAMENTE',
      controlsHint: '[Espaço] para Pausar',
    },
    riverRaid: {
      score: 'PONTOS',
      highScore: 'RECORDE',
      fuel: 'COMBUSTÍVEL',
      destroyed: 'DESTRUÍDO!',
      finalScore: 'PONTUAÇÃO FINAL',
      startMission: 'INICIAR MISSÃO',
      tryAgain: 'TENTAR DE NOVO',
      sound: 'Som',
      controlsLine1: '⬅️ ➡️ para Mover • [ESPAÇO] para Atirar',
      controlsLine2: '[ENTER] para Iniciar • [M] para Som ON/OFF',
    },
    checkers: {
      lightPieces: 'CLARAS',
      turn: 'TURNO',
      wins: 'VITÓRIAS',
      ai: 'IA',
      player2: 'JOGADOR 2',
      ready: 'PRONTO',
      end: 'FIM',
      aiThinking: 'IA PENSANDO...',
      capture: 'CAPTURA!',
      yourTurn: 'SUA VEZ',
      captureP2: 'CAPTURA P2!',
      turnP2: 'VEZ P2',
      undoAria: 'Desfazer última jogada',
      undoBtn: '↶ DESFAZER',
      restartAria: 'Reiniciar partida',
      restartBtn: '↻ REINICIAR',
      toggleSoundAria: 'Alternar som',
      soundOffBtn: '🔇 SOM OFF',
      soundOnBtn: '🔊 SOM ON',
      startDialogAria: 'Início do jogo de Damas',
      title: 'DAMAS',
      subtitle: 'Damas Brasileiras com IA Minimax',
      playNow: 'JOGAR AGORA',
      gameOverDialogAria: 'Fim da partida de Damas',
      drawTitle: 'EMPATE!',
      youWinTitle: 'VOCÊ VENCEU!',
      aiWinsTitle: 'IA VENCEU!',
      lightWinsTitle: 'CLARAS VENCERAM!',
      darkWinsTitle: 'ESCURAS VENCERAM!',
      drawSubtitle: '40 lances sem captura ou avanço de pedra',
      capturesPrefix: 'Capturas',
      playAgain: 'JOGAR NOVAMENTE',
      modeGroupAria: 'Modo de jogo',
      vsAi: 'VS IA',
      twoPlayers: '2 Jogadores',
      difficultyGroupAria: 'Dificuldade da IA',
      easy: 'Fácil',
      medium: 'Médio',
      hard: 'Difícil',
      soundLabel: 'Som',
      boardAria: 'Tabuleiro de Damas 8 por 8',
      hintRules: 'Clique na peça para mover · Captura obrigatória · Dama longa',
      hintUndo: 'Desfazer',
      hintClear: 'Limpar seleção',
    },
    junglePit: {
      title: 'JUNGLE PIT',
      subtitle: '10 fases retrô de selva, cipós, jacarés e túneis subterrâneos',
      score: 'PONTOS',
      highScore: 'RECORDE',
      stage: 'FASE',
      lives: 'VIDAS',
      time: 'TEMPO',
      relics: 'RELÍQUIAS',
      screen: 'TELA',
      startExpedition: 'INICIAR EXPEDIÇÃO',
      continueStage: 'JOGAR FASE',
      nextStage: 'PRÓXIMA FASE →',
      retryStage: 'TENTAR NOVAMENTE',
      playAgain: 'NOVA EXPEDIÇÃO',
      resume: 'CONTINUAR',
      pause: 'PAUSAR',
      paused: 'PAUSADO',
      stageCleared: 'FASE CONCLUÍDA!',
      timeBonus: 'Bônus de Tempo',
      gameOver: 'FIM DE EXPEDIÇÃO',
      victoryTitle: 'TEMPLO CONQUISTADO!',
      victorySubtitle: 'Você superou todas as 10 fases e recuperou o Ídolo Dourado!',
      finalScore: 'Pontuação Final',
      selectStage: 'Selecionar Fase',
      soundOn: '🔊 SOM',
      soundOff: '🔇 MUDO',
      controlsDesktop: '⬅️ ➡️ Correr • [ESPAÇO] Pular / Soltar Cipó • ⬆️ ⬇️ Escadas',
      controlsShortcuts: '[P] Pausar • [R] Reiniciar Fase • [M] Som',
      canvasAria: 'Tela do jogo Jungle Pit',
      stageNames: [
        'Borda da Selva',
        'Rio dos Cipós',
        'Pântano dos Jacarés',
        'Túneis Perdidos',
        'Trilha das Cobras',
        'Travessia Aérea',
        'Catacumbas',
        'Selva Noturna',
        'Trilha do Vulcão',
        'O Templo Dourado',
      ],
    },
  },
  en: {
    langToggleAria: 'Switch language to Portuguese',
    langToggleTitle: 'Mudar para Português',
    themeSelector: {
      groupAria: 'Theme selection',
      arcade: 'Arcade Mode',
      dark: 'Dark Mode',
      light: 'Light Mode',
    },
    home: {
      subtitle: 'Interactive portfolio of classic retro games built natively in Angular',
      playNow: 'PLAY NOW',
      allRightsReserved: 'All rights reserved.',
      developedBy: 'Developed by',
      mitLicense: 'MIT License',
      cards: {
        snakeTitle: 'Snake Game',
        snakeDesc: 'The classic. Eat, grow, and survive!',
        riverTitle: 'River Raid Game',
        riverDesc: 'The classic Atari jet shooter tribute!',
        checkersTitle: 'Checkers',
        checkersDesc: 'Brazilian Checkers vs Minimax AI or 2 local players!',
        junglePitTitle: 'Jungle Pit',
        junglePitDesc: 'Pitfall-inspired retro platformer with 10 stages, vines, crocs & tunnels!',
        upcomingTitle: 'Coming Soon',
        upcomingDesc: 'Next release: Tetris is currently in development!',
      },
    },
    snake: {
      score: 'SCORE',
      highScore: 'BEST',
      walls: 'Walls',
      sound: 'Sound',
      startHint: 'Use arrow keys to move',
      playNow: 'PLAY NOW',
      paused: 'PAUSED',
      resume: 'RESUME',
      finalScore: 'Final Score',
      tryAgain: 'TRY AGAIN',
      youWin: 'YOU WIN!',
      playAgain: 'PLAY AGAIN',
      controlsHint: '[Space] to Pause',
    },
    riverRaid: {
      score: 'SCORE',
      highScore: 'BEST',
      fuel: 'FUEL',
      destroyed: 'DESTROYED!',
      finalScore: 'FINAL SCORE',
      startMission: 'START MISSION',
      tryAgain: 'TRY AGAIN',
      sound: 'Sound',
      controlsLine1: '⬅️ ➡️ to Move • [SPACE] to Fire',
      controlsLine2: '[ENTER] to Start • [M] for Sound ON/OFF',
    },
    checkers: {
      lightPieces: 'LIGHT',
      turn: 'TURN',
      wins: 'WINS',
      ai: 'AI',
      player2: 'PLAYER 2',
      ready: 'READY',
      end: 'END',
      aiThinking: 'AI THINKING...',
      capture: 'CAPTURE!',
      yourTurn: 'YOUR TURN',
      captureP2: 'P2 CAPTURE!',
      turnP2: 'P2 TURN',
      undoAria: 'Undo last move',
      undoBtn: '↶ UNDO',
      restartAria: 'Restart match',
      restartBtn: '↻ RESTART',
      toggleSoundAria: 'Toggle sound',
      soundOffBtn: '🔇 SOUND OFF',
      soundOnBtn: '🔊 SOUND ON',
      startDialogAria: 'Checkers game start',
      title: 'CHECKERS',
      subtitle: 'Brazilian Checkers with Minimax AI',
      playNow: 'PLAY NOW',
      gameOverDialogAria: 'Checkers match over',
      drawTitle: 'DRAW!',
      youWinTitle: 'YOU WIN!',
      aiWinsTitle: 'AI WINS!',
      lightWinsTitle: 'LIGHT WINS!',
      darkWinsTitle: 'DARK WINS!',
      drawSubtitle: '40 moves without capture or pawn advance',
      capturesPrefix: 'Captures',
      playAgain: 'PLAY AGAIN',
      modeGroupAria: 'Game mode',
      vsAi: 'VS AI',
      twoPlayers: '2 Players',
      difficultyGroupAria: 'AI difficulty',
      easy: 'Easy',
      medium: 'Medium',
      hard: 'Hard',
      soundLabel: 'Sound',
      boardAria: '8 by 8 Checkers board',
      hintRules: 'Click a piece to move · Mandatory capture · Flying kings',
      hintUndo: 'Undo',
      hintClear: 'Clear selection',
    },
    junglePit: {
      title: 'JUNGLE PIT',
      subtitle: '10 retro stages of vines, crocodiles, campfires & underground tunnels',
      score: 'SCORE',
      highScore: 'BEST',
      stage: 'STAGE',
      lives: 'LIVES',
      time: 'TIME',
      relics: 'RELICS',
      screen: 'SCREEN',
      startExpedition: 'START EXPEDITION',
      continueStage: 'PLAY STAGE',
      nextStage: 'NEXT STAGE →',
      retryStage: 'TRY AGAIN',
      playAgain: 'NEW EXPEDITION',
      resume: 'RESUME',
      pause: 'PAUSE',
      paused: 'PAUSED',
      stageCleared: 'STAGE CLEARED!',
      timeBonus: 'Time Bonus',
      gameOver: 'GAME OVER',
      victoryTitle: 'TEMPLE CONQUERED!',
      victorySubtitle: 'You conquered all 10 stages and recovered the Golden Idol!',
      finalScore: 'Final Score',
      selectStage: 'Select Stage',
      soundOn: '🔊 SFX',
      soundOff: '🔇 MUTE',
      controlsDesktop: '⬅️ ➡️ Run • [SPACE] Jump / Release Vine • ⬆️ ⬇️ Ladders',
      controlsShortcuts: '[P] Pause • [R] Restart Stage • [M] Sound',
      canvasAria: 'Jungle Pit game canvas',
      stageNames: [
        'Jungle Edge',
        'Vine River',
        'Crocodile Swamp',
        'Lost Tunnels',
        'Serpent Trail',
        'Canopy Crossing',
        'Catacombs',
        'Night Jungle',
        'Volcano Trail',
        'The Golden Temple',
      ],
    },
  },
};
