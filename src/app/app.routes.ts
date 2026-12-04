
import { TestingPage } from './pages/testing.page';
import type { Routes } from '@angular/router';


const ORIGIN = '/testing'

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: ORIGIN},
  { path: 'testing', component: TestingPage },
  { path: '**', pathMatch: 'full', redirectTo: ORIGIN},
]

