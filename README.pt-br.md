<div align="center">
  <h1>🕹️ Rodrigo's Arcade</h1>
  <p><strong>Portfólio interativo de jogos retrô desenvolvidos nativamente no navegador com Angular moderno, gerenciamento de estado reativo e renderização em tempo real a 60 FPS</strong></p>

  <p><a href="./README.md">Read in English</a></p>

  [![Live Demo](https://img.shields.io/badge/Demo%20ao%20Vivo-GitHub%20Pages-22c55e?style=flat-square&logo=githubpages&logoColor=white)](https://rodrigossbr.github.io/rss-arcade/)
  [![Angular](https://img.shields.io/badge/Angular-22.3-DD0031?style=flat-square&logo=angular&logoColor=white)](https://angular.dev/)
  [![TypeScript](https://img.shields.io/badge/TypeScript-6.0-3178C6?style=flat-square&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
  [![SCSS](https://img.shields.io/badge/Sass-SCSS-CC6699?style=flat-square&logo=sass&logoColor=white)](https://sass-lang.com/)
  [![Vitest](https://img.shields.io/badge/Vitest-4-6E9F18?style=flat-square&logo=vitest&logoColor=white)](https://vitest.dev/)
  [![License](https://img.shields.io/badge/License-MIT-yellow.svg?style=flat-square)](./LICENSE)
</div>

---

Um portfólio interativo de jogos retrô desenvolvidos nativamente no navegador utilizando **Angular** moderno. Este projeto demonstra a aplicação de padrões arquiteturais escaláveis, gerenciamento de estado reativo com Signals e `@rssbr/state-store`, temas retrô dinâmicos e otimização de performance para renderização de frames em tempo real.

<div align="center">
  <img src="./docs/prints/home.png" alt="Página inicial" width="80%">
  <p><em>Demonstração da tela inicial de seleção de jogos.</em></p>
</div>

---

## Demo ao Vivo

Jogue diretamente no navegador pelo **GitHub Pages**:

👉 **https://rodrigossbr.github.io/rss-arcade/**

---

## Stack Tecnológica

| Camada / Finalidade | Tecnologia | Versão |
| :--- | :--- | :--- |
| **Framework** | [Angular](https://angular.dev/) (Standalone, Zoneless, OnPush, Signals, Lazy Loading) | `22.3` |
| **Gerenciamento de Estado** | [`@rssbr/state-store`](https://www.npmjs.com/package/@rssbr/state-store) (Biblioteca open-source de estado reativo) | `2.0.0` |
| **Linguagem** | TypeScript | `6.0` |
| **Estilização** | SCSS (Paletas dinâmicas Retro / Dark / Light com tokens RGB) | — |
| **Qualidade & Testes** | Vitest + Cobertura V8, ESLint 10 (`angular-eslint`), Stylelint 18, Prettier 3 | `4.0` |
| **CI / Deploy** | GitHub Actions (CI + deploy automático no GitHub Pages) | — |

---

## Jogos Inclusos

### 1. Snake Classic 🐍
O clássico jogo da cobrinha, reimaginado com uma arquitetura baseada em grid, efeitos sonoros e controle de estado reativo.
- **Destaques:** Sistema de pontuação, alternância de colisão com paredes, power-ups, efeitos sonoros com mute e aumento progressivo de dificuldade.

<div align="center">
  <img src="./docs/prints/snake.png" alt="Gameplay do Snake" width="800">
</div>

### 2. River Raid (Atari Tribute) ✈️
Um motor de física contínua com rolagem vertical infinita inspirado no clássico do Atari 2600.
- **Mecânica:** Geração procedural do mapa (o rio nunca se repete) e sistema de auto-fire contínuo.
- **Destaques Técnicos:**
  - Loop a 60 FPS independente de taxa de atualização com `requestAnimationFrame` + delta time (`dt`) em **Angular Zoneless + Signals** (mesma velocidade em monitores 60Hz, 120Hz e 144Hz).
  - Recorde persistido via `@rssbr/state-store`.
  - Sistema de colisão AABB com *Hitbox Padding* para uma experiência de jogo mais justa e fluida.
  - Sistema modular de entidades (Inimigos, Combustível, Projéteis).
  - Animações otimizadas via GPU (`will-change: transform`).

<div align="center">
  <img src="./docs/prints/river-raid.png" alt="Gameplay do River Raid" width="800">
</div>

### 3. Checkers (Damas) ♟️ *(Em Desenvolvimento)*
- **Foco:** Inteligência Artificial e algoritmos de tomada de decisão utilizando **Minimax**.

---

## Arquitetura do Projeto

O código foi estruturado focando em escalabilidade e separação de responsabilidades (Modular Monolith):

```text
src/
├── assets/sounds/         # Efeitos sonoros retrô (.ogg)
├── styles/                # Paletas SCSS compartilhadas e tema retrô global
└── app/
    ├── core/              # Serviços Singleton, engine de áudio e Store global
    ├── features/          # Módulos independentes carregados sob demanda
    │   ├── home/          # Interface do Arcade Dashboard
    │   ├── snake-game/    # Engine de Grid, áudio e UI do Snake
    │   └── river-raid/    # Engine de Física e UI do River Raid
    └── shared/            # Componentes reutilizáveis (ex.: Arcade Back Button)
```

### Principais Padrões Utilizados

- **Angular Signals:** Gerenciamento de estado reativo, performático e livre de vazamentos de memória.
- **Standalone Components:** Arquitetura sem NgModules para maior clareza e carregamento otimizado.
- **Lazy Loading:** Os jogos são carregados sob demanda através do roteamento do Angular.
- **SCSS:** Estilização componentizada com variáveis e foco no tema Retro/Neon.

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

### 3. Build e Testes

```bash
npm run lint            # ESLint (TS + HTML + Acessibilidade) + Stylelint (SCSS)
npm run test:ci         # Executa testes unitários com cobertura V8 (Vitest)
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
    <img src="https://img.shields.io/badge/Licen%C3%A7a-MIT-yellow?style=flat-square&logo=opensourceinitiative&logoColor=white" alt="Licença: MIT">
  </a>
  <p>© 2026 Todos os direitos reservados.</p>
</div>
