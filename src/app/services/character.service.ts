import { Injectable } from '@angular/core';
import { BaseDbService } from './base-db.service';
import { Character, CharacterSumUp } from '../../models/Character';


@Injectable({
  providedIn: 'root',
})
export class CharacterService extends BaseDbService<Character> {
  protected override readonly tableName = 'characters';

  async create(name: string, race_id:string): Promise<number | undefined> {
    const newLocal = `INSERT INTO characters(
      name, 
      race_id, 
      alignment,
      deity, 
      size_override
      age, 
      gender, 
      height, 
      weight, 
      str,
      dex, 
      con, 
      int,
      wis,
      cha,
      current_hp, 
      damage_reduction, 
      immunities,  
      coin_cp,
      coin_sp,
      coin_gp,
      coin_pp,
      treasures,
      created_at,
      updated_at,

      )

      VALUES (
      $1,
      $2,
      NN,
      '',
      NULL, 
      0, 


      ) 
      `;
    const result = await this.execute(
      newLocal,
      [name, race_id]
    );
    return result.lastInsertId;
  }

  async getAllCharacterSumUp() : Promise<CharacterSumUp[]>{
    const result = await this.query<CharacterSumUp>(
      `
      SELECT character.id, character.name, MAX(character_level.level)
      FROM character JOIN character_level ON character.id = character_level.character_id
      `
    )
    return result
  }

}