<div align="center">
  <img src="./public/img/logo-with-name.png" alt="RSS Arcade" width="240" />
  <h1>RSS Arcade</h1>
  <p><strong>Portfólio interativo de jogos retrô desenvolvidos nativamente no navegador com Angular moderno, gerenciamento de estado reativo, IA Minimax e renderização em tempo real a 60 FPS</strong></p>

  <p><a href="./README.md">Read in English</a></p>

  [![Versão](https://img.shields.io/badge/Vers%C3%A3o-1.5.0-brightgreen?style=flat-square)](./CHANGELOG.md)
  [![Demo ao Vivo](https://img.shields.io/badge/Demo%20ao%20Vivo-GitHub%20Pages-0284c7?style=flat-square&logo=githubpages&logoColor=white)](https://rodrigossbr.github.io/rss-arcade/?lang=pt)
  [![Angular](https://img.shields.io/badge/Angular-22.3-DD0031?style=flat-square&logo=angular&logoColor=white)](https://angular.dev/)
  [![TypeScript](https://img.shields.io/badge/TypeScript-6.0-3178C6?style=flat-square&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
  [![SCSS](https://img.shields.io/badge/Sass-SCSS-CC6699?style=flat-square&logo=sass&logoColor=white)](https://sass-lang.com/)
  [![Vitest](https://img.shields.io/badge/Vitest-4%20(146%20testes)-6E9F18?style=flat-square&logo=vitest&logoColor=white)](https://vitest.dev/)
  [![Licença](https://img.shields.io/badge/Licen%C3%A7a-MIT-yellow.svg?style=flat-square)](./LICENSE)
</div>

---

O **RSS Arcade** é um portfólio interativo de jogos retrô desenvolvidos nativamente no navegador utilizando **Angular 22 (Zoneless + Signals)**. Este projeto demonstra a aplicação de padrões arquiteturais escaláveis, persistência reativa com `@rssbr/state-store`, identidade visual RSS com temas dinâmicos (**Arcade**, **Escuro** e **Claro**), síntese de áudio via Web Audio, Inteligência Artificial (**Minimax + Poda Alfa-Beta**) e renderização fluida em tempo real.

<div align="center">
  <img src="./docs/prints/home.jpg" alt="Página inicial do RSS Arcade" width="85%">
  <p><em>Tela inicial do RSS Arcade — seleção de jogos com a nova identidade visual e seletor de temas dinâmicos.</em></p>
</div>

---

## Demo ao Vivo

Jogue diretamente no navegador pelo **GitHub Pages**:

👉 **https://rodrigossbr.github.io/rss-arcade/?lang=pt**

---

## Stack Tecnológica

| Camada / Finalidade | Tecnologia | Versão |
| :--- | :--- | :--- |
| **Framework** | [Angular](https://angular.dev/) (Standalone, Zoneless, Signals, Lazy Loading) | `22.3` |
| **Gerenciamento de Estado** | [`@rssbr/state-store`](https://www.npmjs.com/package/@rssbr/state-store) (Biblioteca open-source de estado reativo) | `2.0.0` |
| **Motor de Áudio** | [`@rssbr/audio`](https://www.npmjs.com/package/@rssbr/audio) (Biblioteca zero-dependency de áudio e sintetizador Web Audio API) | `1.0.3` |
| **i18n** | [`@rssbr/i18n-translate`](https://www.npmjs.com/package/@rssbr/i18n-translate) (Dicionários tipados em classes e pluralização) | `1.0.1` |
| **Responsividade** | [`@rssbr/media-query`](https://www.npmjs.com/package/@rssbr/media-query) (`matchMedia` nativo com Signals e diretivas) | `1.0.0` |
| **Linguagem** | TypeScript (`strict`) | `6.0` |
| **Estilização & Identidade** | SCSS (Paletas dinâmicas **Arcade** / **Escuro** / **Claro** com tokens RSS Cobalto → Ciano → Esmeralda) | — |
| **Qualidade & Testes** | Vitest + Cobertura V8 (**62 arquivos, 146 testes**), ESLint 10 (`angular-eslint`), Stylelint 18, Prettier 3 | `4.0` |
| **CI / Deploy** | GitHub Actions (CI + deploy automático no GitHub Pages na branch `master`) | — |

---

## Jogos Inclusos

### 1. Snake Classic 🐍
O clássico jogo da cobrinha, reimaginado com uma arquitetura baseada em grid, efeitos sonoros e controle de estado reativo.
- **Destaques:** Sistema de pontuação, alternância de colisão com paredes, condição de vitória, efeitos sonoros com mute, recorde persistido e aumento progressivo de dificuldade.

<div align="center">
  <img src="./docs/prints/snake.png" alt="Gameplay do Snake" width="800">
</div>

### 2. River Strike (10 Fases) ✈️
Um motor de combate aéreo com rolagem vertical em **10 fases progressivas**, biomas distintos, ilhas centrais, helicópteros patrulhando dentro das margens, jatos inimigos e pontes blindadas ao final de cada setor.
- **Mecânica:** Geração procedural de rio e ilhas, gestão de combustível com reposição garantida, controle de velocidade (`↑`/`↓`), disparo contínuo, seletor de fases desbloqueadas e feedback claro de colisão vs. falta de combustível.
- **Destaques Técnicos:**
  - Loop a 60 FPS independente de taxa de atualização com `requestAnimationFrame` + delta time (`dt`) em **Angular Zoneless + Signals** (mesma velocidade em monitores 60Hz, 120Hz e 144Hz).
  - Recorde e progresso de fases desbloqueadas persistidos via `@rssbr/state-store` e efeitos sonoros retrô sintetizados via Web Audio (`shoot`, `hit`, `explode`, `refuel`, `lowFuel`, `crash`, `stageClear`, `victory`).
  - Sistema de colisão AABB alinhado pixel a pixel com `border-box` nas margens/ilhas, patrulha de helicópteros limitada ao canal do rio e animações isoladas do `transform` de posicionamento.
  - Sistema modular de entidades (Navios, Helicópteros, Jatos, Pontes, Combustível, Projéteis) e renderização otimizada via GPU (`will-change: transform`).

<div align="center">
  <img src="./docs/prints/river-strike.jpg" alt="Gameplay do River Strike" width="800">
</div>

### 3. Jungle Pit (Tributo ao Pitfall do Atari — 10 Fases) 🌴
Um platformer 2D retrô-moderno em HTML5 Canvas a 60 FPS inspirado no clássico *Pitfall!* do Atari 2600, com **10 fases desenhadas à mão** em 7 biomas distintos.
- **Mecânica:** Cipós com física de pêndulo, jacarés com boca animada, troncos rolantes, fogueiras, cobras, areia movediça pulsante, escadas para túneis subterrâneos com escorpiões e morcegos, relíquias colecionáveis e o Ídolo Dourado na fase final.
- **Destaques Técnicos:**
  - Loop a 60 FPS em Canvas (`requestAnimationFrame` + `dt`) com *coyote time*, *jump buffer* e *hitbox padding*.
  - Progresso de fases desbloqueadas, dificuldade (Fácil / Médio / Difícil) e recorde persistidos via `@rssbr/state-store`, efeitos sonoros sintetizados via Web Audio (incluindo grito retrô no cipó) e controles para teclado e touch mobile.

<div align="center">
  <img src="./docs/prints/jungle-pit.png" alt="Gameplay do Jungle Pit" width="800">
</div>

### 4. Cave Rescue (Inspirado no H.E.R.O. — 10 Fases, 3 Dificuldades) ⛑️
Um jogo de resgate subterrâneo em HTML5 Canvas a 60 FPS inspirado no *H.E.R.O.* do Atari 2600, com **10 fases multi-salas** e **3 níveis de dificuldade persistidos** (Fácil, Médio e Difícil).
- **Mecânica:** Voo com jetpack/hélice, laser no visor, dinamite (TNT) para abrir barreiras (com dano progressivo por laser para evitar bloqueios), lanternas que apagam e ativam modo escuro com holofote, paredes de magma, água subterrânea, morcegos, aranhas, cobras, besouros e mineiros presos.
- **Destaques Técnicos:**
  - Transições contínuas entre salas `20×11` com passagens alinhadas, barra de energia, explosões com screen shake e efeitos sonoros sintetizados via `@rssbr/audio`.
  - Recorde, fases desbloqueadas e dificuldade persistidos via `@rssbr/state-store`, além de controles responsivos para desktop e touch mobile.

<div align="center">
  <img src="./docs/prints/cave-rescue.png" alt="Gameplay do Cave Rescue" width="800">
</div>

### 5. Turbo Horizon (Inspirado no Enduro — 10 Etapas, 3 Dificuldades) 🏎️
Um jogo de corrida pseudo-3D em HTML5 Canvas a 60 FPS inspirado no *Enduro* do Atari 2600, com **10 etapas progressivas**, ciclo dinâmico de clima/horário e **3 níveis de dificuldade persistidos** (Fácil, Médio e Difícil).
- **Mecânica:** Curvas em perspectiva, velocidade de cruzeiro com turbo e freio, física de aderência na neve, faróis acesos à noite com lanternas traseiras brilhantes, neblina densa no horizonte, meta de ultrapassagens e penalidade fora da pista.
- **Destaques Técnicos:**
  - Renderizador em faixas de perspectiva com céu/sol/estrelas/montanhas em paralaxe, spawn justo de tráfego, áudio retrô sintetizado (`@rssbr/audio`), progresso persistido (`@rssbr/state-store`) e controles touch mobile.

<div align="center">
  <img src="./docs/prints/turbo-horizon.png" alt="Gameplay do Turbo Horizon" width="800">
</div>

### 6. Cyber Maze (Inspirado no Pac-Man — 10 Fases, 3 Dificuldades) 👾
Um arcade de labirinto neon em HTML5 Canvas a 60 FPS com **10 fases simétricas desenhadas à mão**, **4 fantasmas com personalidades distintas**, **3 níveis de dificuldade persistidos** (Fácil, Médio e Difícil) e **10 músicas chiptune exclusivas**.
- **Mecânica:** Buffer de curva suave nas esquinas, túneis de teletransporte laterais, 4 pastilhas de poder (modo assustado + combo `200 → 400 → 800 → 1600`), regeneração dos fantasmas sem farm infinito, frutas bônus (em 35% e 70% da fase) e física em sub-steps para precisão em altas velocidades.
- **Destaques Técnicos:**
  - Todas as 10 fases comprovadas 100% alcançáveis por BFS nos testes unitários.
  - Recorde, fases desbloqueadas e dificuldade persistidos via `@rssbr/state-store`, efeitos sonoros sintetizados via `@rssbr/audio` e D-pad touch mobile (`@rssbr/media-query`).

<div align="center">
  <img src="./docs/prints/cyber-maze.jpg" alt="Gameplay do Cyber Maze" width="800">
</div>

### 7. Damas (Damas Brasileiras) ♟️
Jogo clássico de Damas Brasileiras com Inteligência Artificial baseada em **Minimax com Poda Alfa-Beta** e modo local para 2 jogadores.
- **Regras:** Captura obrigatória com lei da maioria, captura para trás com pedras comuns, capturas múltiplas em cadeia, Dama longa (voadora) e empate por 40 lances sem progresso.
- **Destaques Técnicos:**
  - IA determinística **Minimax + Alfa-Beta** com 3 níveis de dificuldade (Fácil, Médio, Difícil), ordenação de jogadas e heurística posicional.
  - Execução passo a passo de capturas múltiplas da IA, histórico para desfazer jogadas (`Z`), estatísticas persistidas via `@rssbr/state-store`, efeitos sonoros sintetizados via Web Audio e tabuleiro 8×8 acessível (WCAG AA).

<div align="center">
  <img src="./docs/prints/checkers.png" alt="Gameplay do jogo de Damas" width="800">
</div>

### 8. Tetris 🧱 *(Em Desenvolvimento)*
- **Foco:** Rotação de tetrominós, pontuação por linhas eliminadas, curva de gravidade progressiva e controles responsivos.

---

## Arquitetura do Projeto

O código foi estruturado focando em escalabilidade e separação de responsabilidades (Modular Monolith):

```text
public/
├── favicon.png            # Favicon da marca RSS Arcade
└── img/
    └── logo-arcade.png    # Logotipo da marca RSS Arcade
src/
├── assets/sounds/         # Efeitos sonoros retrô (.ogg)
├── styles/                # Paletas SCSS compartilhadas (Arcade / Escuro / Claro)
└── app/
    ├── core/              # Serviços Singleton, i18n, serviço de Tema e tipos compartilhados
    ├── features/          # Módulos independentes carregados sob demanda
    │   ├── home/          # Dashboard do RSS Arcade e cards de jogos
    │   ├── snake-game/    # Engine de Grid, áudio e UI do Snake
    │   ├── river-strike/  # Combate aéreo de 10 fases, áudio sintetizado e UI do River Strike
    │   ├── jungle-pit/    # Platformer 2D Canvas de 10 fases, renderizador, áudio e UI
    │   ├── cave-rescue/   # Resgate subterrâneo multi-salas de 10 fases, renderizador, áudio e UI
    │   ├── turbo-horizon/ # Corrida pseudo-3D de resistência de 10 etapas, renderizador, áudio e UI
    │   ├── cyber-maze/    # Labirinto neon de 10 fases, IA dos fantasmas, renderizador, áudio e UI
    │   └── checkers/      # Regras de Damas Brasileiras, IA Minimax, áudio sintetizado e UI
    └── shared/            # Componentes e diretivas reutilizáveis (Botão Voltar, Seletor de Tema, Tooltip)
```

### Principais Padrões Utilizados

- **Angular Signals & Zoneless:** Gerenciamento de estado reativo, performático e livre de vazamentos de memória.
- **Standalone Components & Lazy Loading:** Arquitetura sem NgModules com chunks carregados sob demanda por jogo.
- **Temas Dinâmicos RSS:** Variáveis CSS com canais RGB gerados via Sass nos temas Arcade, Escuro e Claro.
- **Qualidade Automatizada:** Prettier, ESLint (TS + Templates + Acessibilidade), Stylelint e cobertura V8 com Vitest.

---

## Como Executar Localmente

### Pré-requisitos
- **Node.js 22+** e **npm 10+**

### 1. Instalar dependências

```bash
npm install
```

### 2. Iniciar localmente

```bash
npm start
```

### 3. Build, Lint e Testes

```bash
npm run format:check    # Verifica formatação Prettier
npm run lint            # ESLint (TS + HTML + Acessibilidade) + Stylelint (SCSS)
npm run test:ci         # Executa testes unitários com relatório de cobertura V8 (HTML + LCOV)
npm run build           # Build de produção
npm run build:gh-pages  # Build de produção com base-href /rss-arcade/ para GitHub Pages
```

---

## Changelog

Consulte [CHANGELOG.md](./CHANGELOG.md) para ver o histórico completo de alterações.

<div align="center">
  <hr>
  <p>Desenvolvido com 💻 e ☕ por <strong>Rodrigo S. Santos</strong></p>
  <img src="https://img.shields.io/badge/Local-Imbé%2C%20RS-blue?style=flat-square&logo=googlemaps&logoColor=white" alt="Local">
  <a href="mailto:rodrigoss.br%40gmail.com" target="_blank">
    <img src="https://img.shields.io/badge/Email-rodrigoss.br%40gmail.com-green?style=flat-square&logo=gmail&logoColor=white" alt="Email">
  </a>
  <a href="./LICENSE">
    <img src="https://img.shields.io/badge/Licen%C3%A7a-MIT-yellow.svg?style=flat-square&logo=opensourceinitiative&logoColor=white" alt="Licença: MIT">
  </a>
  <p>© 2026 Todos os direitos reservados.</p>
</div>
