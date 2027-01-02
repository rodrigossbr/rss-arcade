import { Routes } from '@angular/router';
import { HomeComponent } from '@feature/home/pages/home/home.component';

export const routes: Routes = [
  {
    path: '',
    component: HomeComponent,
    title: 'RSS Arcade',
  },
  {
    path: 'river-strike',
    title: 'River Strike | RSS Arcade',
    loadChildren: () =>
      import('@feature/river-strike/river-strike.routes').then((m) => m.RIVER_STRIKE_ROUTES),
  },
  {
    path: 'snake',
    title: 'Snake | RSS Arcade',
    loadChildren: () =>
      import('@feature/snake-game/snake-game.routes').then((m) => m.SNAKE_GAME_ROUTES),
  },
  {
    path: 'checkers',
    title: 'Damas | RSS Arcade',
    loadChildren: () => import('@feature/checkers/checkers.routes').then((m) => m.CHECKERS_ROUTES),
  },
  {
    path: 'jungle-pit',
    title: 'Jungle Pit | RSS Arcade',
    loadChildren: () =>
      import('@feature/jungle-pit/jungle-pit.routes').then((m) => m.JUNGLE_PIT_ROUTES),
  },
  {
    path: 'cave-rescue',
    title: 'Cave Rescue | RSS Arcade',
    loadChildren: () =>
      import('@feature/cave-rescue/cave-rescue.routes').then((m) => m.CAVE_RESCUE_ROUTES),
  },
  {
    path: 'turbo-horizon',
    title: 'Turbo Horizon | RSS Arcade',
    loadChildren: () =>
      import('@feature/turbo-horizon/turbo-horizon.routes').then((m) => m.TURBO_HORIZON_ROUTES),
  },
  {
    path: 'cyber-maze',
    title: 'Cyber Maze | RSS Arcade',
    loadChildren: () =>
      import('@feature/cyber-maze/cyber-maze.routes').then((m) => m.CYBER_MAZE_ROUTES),
  },
  {
    path: '**',
    redirectTo: '',
  },
];
