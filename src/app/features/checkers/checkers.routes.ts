import { Routes } from '@angular/router';
import { CheckersBoard } from './pages/checkers-board/checkers-board';

export const CHECKERS_ROUTES: Routes = [
  {
    path: '',
    component: CheckersBoard,
  },
];
