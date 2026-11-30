import { Alignment } from "./Alignment";

export interface Character{
    id : string, 
    name : string, 
    player : string, 
    race_id : string, 
    alignment : Alignment
    deity : string, 
    size_override : string | null // null = size of race
    age : number, 
    gender : string, 
    height : number, 
    weight : number, 

    str : number
    dex : number, 
    con : number, 
    int : number,
    wis : number,
    cha : number,

    current_hp : number, 
    damage_reduction : string, 
    immunities : string 

    coin_cp : number,
    coin_sp : number,
    coin_gp : number,
    coin_pp : number,
    treasures : string

    created_at : string
    updated_at : string
}

export interface CharacterSumUp{
    id : string, 
    level : number,
    name : string  
}