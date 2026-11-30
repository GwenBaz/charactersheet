import { Routes } from '@angular/router';
import { CharacterList } from './pages/character-list/character-list';
export const routes: Routes = [
  { path: '', component: CharacterList },
  { path: '**', component: CharacterList } 
];