import { Component, inject, signal } from '@angular/core';
import { CharacterService } from '../../services/character.service';
import { CharacterSumUp } from '../../../models/Character';
import { CharacterCard } from '../../components/character-card/character-card';

@Component({
  imports: [CharacterCard],
  selector: 'app-character-list',
  styleUrl: './character-list.css',
  templateUrl: './character-list.html',
})
export class CharacterList {
  private characterService = inject(CharacterService); 
  readonly characters = signal<CharacterSumUp[] | null>(null)
  public loading = signal<boolean>(true)

  constructor(){
    this.loadCharacters()
  }

  private async loadCharacters(){
    try {
      const data = await this.characterService.getAllCharacterSumUp()
      this.characters.set(data)

    } catch(error) {
      console.log("Erreur chargement des personnages : ", error)
    } finally{
      this.loading.set(false)
    }
  }

  private async createCharacter(){
    
  }
}
