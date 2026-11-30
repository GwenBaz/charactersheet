import { Component, input } from '@angular/core';
import { CharacterSumUp } from '../../../models/Character';

@Component({
  imports: [],
  selector: 'app-character-card',
  styleUrl: './character-card.css',
  templateUrl: './character-card.html',
})
export class CharacterCard {
  public character = input.required<CharacterSumUp>()
}
