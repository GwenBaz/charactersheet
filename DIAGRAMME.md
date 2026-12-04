# Diagramme de classes du schéma

Une classe par table de `schema.sql` (22 tables), plus les parties du document JSON d'un
personnage. Les diagrammes sont en [Mermaid](https://mermaid.js.org/) : ils s'affichent
sur GitHub, dans VS Code avec l'extension « Markdown Preview Mermaid Support », ou en
collant un bloc sur <https://mermaid.live>.

## Deux façons de stocker

- **Le référentiel** (races, classes, compétences, dons, sorts, objets…) est **relationnel** :
  des tables, des clés étrangères, des ids UUID v5 identiques chez tous les joueurs.
- **Un personnage est un document JSON**, rangé dans une seule ligne de la table
  `character` (colonne `data`). Il se charge, se sauvegarde et s'échange en entier. Il
  cite le référentiel par ses ids, **sans clé étrangère** (section 5).

## Lire les flèches

| Trait | Sens | En SQL |
|---|---|---|
| `A *-- B` (losange plein) | B appartient à A et disparaît avec lui | clé étrangère `ON DELETE CASCADE`, ou partie imbriquée du document |
| `A --> B` (flèche pleine) | A fait référence à B ; B ne peut pas être supprimé tant qu'il est utilisé | clé étrangère simple |
| `A ..> B` (pointillés) | A cite B sans que la base le vérifie : par son id dans le document d'un personnage, ou par son nom dans une colonne `effects` | **aucune** clé étrangère |

L'étiquette d'un lien est la colonne ou le champ qui porte la référence. Dans les
diagrammes détaillés, `PK` marque la clé primaire et `FK` une clé étrangère.

Les classes ont le nom de leur table, sauf `class`, qui est un mot réservé de Mermaid :
elle s'appelle `classe` dans le code des diagrammes, mais s'affiche `class`.

`schema_info` (version du schéma, du slug, du langage des effets et du document
personnage, espace de noms des ids) n'a aucun lien : elle n'apparaît pas dans les
diagrammes.

Les colonnes de partage `source`, `author`, `updated_at`, `content_hash` et `deleted`,
présentes dans toutes les tables à id du référentiel, sont résumées par la ligne `partage`.

---

## 1. Vue d'ensemble

Toutes les tables et tous les liens, sans les colonnes. À gauche le référentiel partagé
(ids UUID v5), à droite les personnages (ids UUID v4).

```mermaid
classDiagram
direction LR

namespace Referentiel {
    class language
    class skill
    class skill_synergy
    class situation
    class feature
    class race
    class race_feature
    class race_language
    class classe["class"]
    class class_level
    class class_spell_slots
    class class_feature
    class class_skill
    class spell_school
    class spell
    class spell_class_level
    class item
    class weapon
    class armor
    class special_property
}

namespace Personnages {
    class character
}

skill *-- skill_synergy
race *-- race_feature
race_feature --> feature
race *-- race_language
race_language --> language
race --> classe
classe *-- class_level
classe *-- class_spell_slots
classe *-- class_feature
class_feature --> feature
classe *-- class_skill
class_skill --> skill
spell --> spell_school
spell *-- spell_class_level
spell_class_level --> classe
item *-- weapon
item *-- armor

character ..> race
character ..> classe
character ..> skill
character ..> feature
character ..> language
character ..> item
character ..> special_property
character ..> spell_school
character ..> spell
```

Ce qu'il faut en retenir :

- **Les liens vont toujours des personnages vers le référentiel, jamais l'inverse.** On
  peut donc échanger le référentiel sans rien savoir des personnages, et un personnage
  exporté emmène les éléments du référentiel qu'il cite (section 5.4).
- **Supprimer un personnage, c'est supprimer une ligne** : tout ce qui lui appartient est
  dans son document.
- **On ne supprime jamais une ligne du référentiel** : on la marque `deleted = 1`. Elle
  disparaît des listes de choix, mais les personnages qui la citent la lisent toujours.
  Aucune clé étrangère ne l'impose côté personnage : c'est une règle de l'application.
- **Dans le référentiel, les clés étrangères restent actives** (`PRAGMA foreign_keys = ON`).
- **`situation` reste isolée** : aucune clé étrangère ne la vise, elle n'est citée que
  dans les textes `effects` (section 6). `special_property` n'est citée que par les objets
  d'un personnage.

---

## 2. Règles : compétences, situations, capacités, races, classes

```mermaid
classDiagram
direction TB

class skill {
    TEXT id PK
    TEXT name
    TEXT ability
    INTEGER trained_only
    INTEGER armor_check_penalty
    INTEGER has_specialty
    TEXT description
    partage
}
class skill_synergy {
    TEXT source_skill_id PK FK
    TEXT target_skill_id PK FK
    INTEGER min_ranks
    INTEGER bonus
    TEXT condition
}
class situation {
    TEXT id PK
    TEXT name
    TEXT description
    partage
}
class feature {
    TEXT id PK
    TEXT name
    TEXT kind
    TEXT feat_category
    INTEGER fighter_bonus
    INTEGER has_choice
    INTEGER repeatable
    TEXT prerequisites
    TEXT effects
    TEXT description
    partage
}
class language {
    TEXT id PK
    TEXT name
    TEXT script
    TEXT description
    partage
}
class race {
    TEXT id PK
    TEXT name
    TEXT size
    REAL base_speed_m
    TEXT effects
    INTEGER level_adjustment
    TEXT favored_class_id FK
    INTEGER bonus_skill_points
    INTEGER bonus_feats
    TEXT description
    partage
}
class race_feature {
    TEXT race_id PK FK
    TEXT feature_id PK FK
}
class race_language {
    TEXT race_id PK FK
    TEXT language_id PK FK
    INTEGER automatic
}
class classe["class"] {
    TEXT id PK
    TEXT name
    INTEGER hit_die
    INTEGER skill_points
    INTEGER is_prestige
    INTEGER max_level
    TEXT caster_type
    TEXT casting_ability
    INTEGER knows_all_spells
    TEXT prerequisites
    TEXT description
    partage
}
class class_level {
    TEXT class_id PK FK
    INTEGER level PK
    INTEGER base_attack_bonus
    INTEGER fort_save
    INTEGER ref_save
    INTEGER will_save
}
class class_spell_slots {
    TEXT class_id PK FK
    INTEGER class_level PK
    INTEGER spell_level PK
    INTEGER per_day
    INTEGER known
}
class class_feature {
    TEXT class_id PK FK
    INTEGER level PK
    TEXT feature_id PK FK
    INTEGER rank
}
class class_skill {
    TEXT class_id PK FK
    TEXT skill_id PK FK
}

skill "1" *-- "0..*" skill_synergy : source_skill_id
skill "1" *-- "0..*" skill_synergy : target_skill_id
race "1" *-- "0..*" race_feature : race_id
race_feature "0..*" --> "1" feature : feature_id
race "1" *-- "0..*" race_language : race_id
race_language "0..*" --> "1" language : language_id
race "0..*" --> "0..1" classe : favored_class_id
classe "1" *-- "1..20" class_level : class_id
classe "1" *-- "0..*" class_spell_slots : class_id
classe "1" *-- "0..*" class_feature : class_id
class_feature "0..*" --> "1" feature : feature_id
classe "1" *-- "0..*" class_skill : class_id
class_skill "0..*" --> "1" skill : skill_id
```

`feature` regroupe les dons, les aptitudes de classe et les traits raciaux (`kind`). Une
race les reçoit par `race_feature`, une classe par `class_feature` (avec le niveau et le
rang), un personnage par la liste `features` de son document (section 5).

---

## 3. Magie

```mermaid
classDiagram
direction LR

class spell_school {
    TEXT id PK
    TEXT name
    partage
}
class spell {
    TEXT id PK
    TEXT name
    TEXT school_id FK
    TEXT subschool
    TEXT descriptors
    TEXT components
    TEXT casting_time
    TEXT range
    TEXT target_area
    TEXT duration
    TEXT saving_throw
    TEXT spell_resistance
    TEXT description
    partage
}
class spell_class_level {
    TEXT spell_id PK FK
    TEXT class_id PK FK
    INTEGER level
}
class classe["class"]

spell "0..*" --> "0..1" spell_school : school_id
spell "1" *-- "1..*" spell_class_level : spell_id
spell_class_level "0..*" --> "1" classe : class_id
```

Un sort n'a pas le même niveau selon la classe : c'est `spell_class_level` qui le porte,
pas `spell`.

---

## 4. Objets

```mermaid
classDiagram
direction LR

class item {
    TEXT id PK
    TEXT name
    TEXT category
    REAL weight_kg
    INTEGER price_cp
    TEXT capacity
    TEXT effects
    TEXT description
    partage
}
class weapon {
    TEXT item_id PK FK
    TEXT proficiency
    TEXT wield
    TEXT damage_small
    TEXT damage_medium
    INTEGER crit_range_min
    INTEGER crit_multiplier
    REAL range_increment_m
    TEXT damage_type
}
class armor {
    TEXT item_id PK FK
    TEXT armor_type
    INTEGER ac_bonus
    INTEGER max_dex
    INTEGER check_penalty
    INTEGER arcane_failure
    REAL speed_9m
    REAL speed_6m
}
class special_property {
    TEXT id PK
    TEXT name
    TEXT applies_to
    INTEGER bonus_equivalent
    INTEGER flat_price_cp
    TEXT effects
    TEXT description
    partage
}

item "1" *-- "0..1" weapon : item_id
item "1" *-- "0..1" armor : item_id
```

`weapon` et `armor` sont des **extensions** de `item` (relation 1-1, même clé) : une épée
longue a une ligne dans `item` et une dans `weapon`. `special_property` n'est reliée à
aucun objet du référentiel : c'est l'objet **porté par un personnage** qui reçoit ses
propriétés (`items[].special_property_ids`, section 5).

---

## 5. Personnages : le document JSON

### 5.1 La table

```mermaid
classDiagram
class character {
    TEXT id PK
    TEXT data
    TEXT name
    TEXT created_at
    TEXT updated_at
}
```

| Colonne | Rôle |
|---|---|
| `id` | UUID v4 : deux joueurs peuvent avoir chacun leur « Gandalf » |
| `data` | le document JSON ; la base vérifie seulement que c'est du JSON valide |
| `name` | colonne générée, lue dans `data` (`$.name`) : l'écran de liste n'a pas à parser le document ; obligatoire |
| `created_at`, `updated_at` | ISO 8601 UTC |

Tout le reste (valeurs permises, ids, cohérence) est vérifié par l'application, à
l'enregistrement et à l'import.

### 5.2 La forme du document

Les parties imbriquées (losanges pleins) sont des listes d'objets dans le document. Les
pointillés sont des ids du référentiel, ou d'un autre objet du même document pour
`container_id`. Les tables du référentiel apparaissent sans leurs colonnes.

```mermaid
classDiagram
direction LR

class character {
    TEXT data
}
class doc["document"] {
    integer format
    string name
    string player
    string race_id
    string alignment
    string deity
    string size_override
    integer age
    string gender
    string height
    string weight
    object abilities
    integer hp_current
    integer nonlethal_damage
    integer action_points
    string action_dice
    string damage_reduction
    string immunities
    object coins
    string notes
    string[] language_ids
}
class doc_level["levels[]"] {
    string class_id
    integer hp_roll
    string ability_increase
}
class doc_skill["skills[]"] {
    string skill_id
    string specialty
    number ranks
    integer misc
}
class doc_feature["features[]"] {
    string feature_id
    string choice
    integer level_gained
    string origin
    string notes
}
class doc_item["items[]"] {
    string id
    string item_id
    string custom_name
    integer quantity
    string location
    string container_id
    boolean equipped
    boolean masterwork
    integer enhancement
    number weight_kg
    integer value_cp
    string[] special_property_ids
    string notes
}
class doc_caster["casters[]"] {
    string class_id
    string specialty_school_id
    string[] forbidden_school_ids
    string[] spell_ids
    integer[] slots_used
}
class doc_modifier["modifiers[]"] {
    string label
    string effects
    boolean active
    boolean temporary
}

class race
class classe["class"]
class skill
class feature
class language
class item
class special_property
class spell_school
class spell

character "1" *-- "1" doc : data
doc "1" *-- "0..*" doc_level : levels
doc "1" *-- "0..*" doc_skill : skills
doc "1" *-- "0..*" doc_feature : features
doc "1" *-- "0..*" doc_item : items
doc "1" *-- "0..*" doc_caster : casters
doc "1" *-- "0..*" doc_modifier : modifiers

doc ..> race : race_id
doc ..> language : language_ids
doc_level ..> classe : class_id
doc_skill ..> skill : skill_id
doc_feature ..> feature : feature_id
doc_item ..> item : item_id
doc_item ..> doc_item : container_id
doc_item ..> special_property : special_property_ids
doc_caster ..> classe : class_id
doc_caster ..> spell_school : specialty_school_id, forbidden_school_ids
doc_caster ..> spell : spell_ids
```

Exemple (les ids du référentiel sont écrits `race/halfelin` au lieu de leur UUID v5, pour
la lecture) :

```json
{
  "format": 1,
  "name": "Lidda",
  "player": "Gwen",
  "race_id": "race/halfelin",
  "alignment": "CB",
  "deity": null,
  "size_override": null,
  "age": 32,
  "gender": "F",
  "height": "0,90 m",
  "weight": "17 kg",
  "abilities": { "str": 10, "dex": 15, "con": 14, "int": 12, "wis": 10, "cha": 8 },
  "hp_current": 7,
  "nonlethal_damage": 0,
  "action_points": null,
  "action_dice": null,
  "damage_reduction": null,
  "immunities": null,
  "coins": { "cp": 0, "sp": 4, "gp": 12, "pp": 0 },
  "notes": null,
  "language_ids": ["language/commun", "language/halfelin"],
  "levels": [
    { "class_id": "class/roublard", "hp_roll": 6, "ability_increase": null }
  ],
  "skills": [
    { "skill_id": "skill/deplacement-silencieux", "specialty": "", "ranks": 4, "misc": 0 },
    { "skill_id": "skill/profession", "specialty": "marin", "ranks": 2, "misc": 0 }
  ],
  "features": [
    { "feature_id": "feature/arme-de-predilection", "choice": "épée courte",
      "level_gained": 1, "origin": "level", "notes": null }
  ],
  "items": [
    { "id": "0b6f…", "item_id": "item/sac-a-dos", "custom_name": null, "quantity": 1,
      "location": "dos", "container_id": null, "equipped": true, "masterwork": false,
      "enhancement": 0, "weight_kg": null, "value_cp": null,
      "special_property_ids": [], "notes": null },
    { "id": "4c2e…", "item_id": "item/epee-courte", "custom_name": "Croc", "quantity": 1,
      "location": "ceinture", "container_id": null, "equipped": true, "masterwork": false,
      "enhancement": 1, "weight_kg": null, "value_cp": null,
      "special_property_ids": ["special_property/de-feu"], "notes": null },
    { "id": "9a71…", "item_id": "item/corde-en-soie", "custom_name": null, "quantity": 1,
      "location": null, "container_id": "0b6f…", "equipped": false, "masterwork": false,
      "enhancement": 0, "weight_kg": null, "value_cp": null,
      "special_property_ids": [], "notes": null }
  ],
  "casters": [],
  "modifiers": [
    { "label": "Bénédiction", "effects": "attack+1:morale, saves+1:morale [contre la terreur]",
      "active": true, "temporary": true }
  ]
}
```

### 5.3 Règles du document

Elles remplacent les `CHECK` et les clés primaires des anciennes tables `character_*` ;
c'est l'application qui les applique.

| Champ | Règle |
|---|---|
| `format` | entier, version du document ; l'application écrit celle de `schema_info.character_format` et met à jour un document plus ancien à sa lecture |
| `name` | obligatoire (la colonne `name` le refuse absent) |
| `alignment` | `LB`, `NB`, `CB`, `LN`, `N`, `CN`, `LM`, `NM`, `CM`, ou `null` |
| `size_override` | une taille de `race.size`, ou `null` = taille de la race |
| `abilities` | `str`, `dex`, `con`, `int`, `wis`, `cha` : valeur tirée, avant race, niveaux et objets ; 10 par défaut |
| `coins` | `cp`, `sp`, `gp`, `pp` : entiers, 0 par défaut |
| `levels` | une entrée par niveau gagné, dans l'ordre : l'entrée *i* est le niveau global *i* + 1. `hp_roll` = dé de vie de ce niveau (max au niveau 1) ; `ability_increase` = `str` … `cha` aux niveaux 4, 8, 12…, sinon `null` |
| `skills` | une entrée par couple (`skill_id`, `specialty`) ; `specialty` vaut `""` si sans objet ; `ranks` par pas de 0,5 (hors classe) |
| `features` | une entrée par couple (`feature_id`, `choice`) ; `choice` vaut `""` si sans objet. Dons choisis, et aptitudes ou traits seulement s'ils portent un choix (Ennemi juré : orques) : les autres se déduisent de la race et des classes. `origin` : `level`, `class_bonus`, `race_bonus`, `other` |
| `language_ids` | sans doublon |
| `items` | `id` : UUID v4, unique dans le document ; `item_id` à `null` = objet libre, nommé par `custom_name` ; `container_id` = `id` d'un autre objet du document, ou `null` ; `weight_kg` à `null` = poids du référentiel ; `enhancement` de +1 à +5, 0 sinon. L'ordre de la liste est l'ordre d'affichage |
| `casters` | une entrée par classe de lanceur, `class_id` sans doublon. `spell_ids` = sorts connus, vide pour une classe à `knows_all_spells = 1`. `slots_used` = 10 entiers ≥ 0, emplacements utilisés par niveau de sort (0 à 9) depuis le dernier repos ; le repos les remet à 0 |
| `modifiers` | `effects` obligatoire, en forme canonique (`EFFETS.md`) |

Un champ absent prend sa valeur par défaut (`null`, 0, `""` ou liste vide) : un document
d'un format plus ancien reste lisible.

Règle de fond, inchangée : **on stocke ce que le joueur choisit ou tire aux dés, jamais ce
qui se calcule** (modificateurs, PV max, CA totale, sauvegardes, BBA, totaux de
compétences, nombre d'emplacements de sorts…). La « valeur temporaire » d'une
caractéristique est la valeur de base plus les `modifiers` actifs.

Points de lecture :

- **`casters` est un intermédiaire** : sorts connus, emplacements utilisés et écoles
  interdites dépendent de la classe qui lance (un prêtre-magicien a deux listes).
- **Personne ne prépare ses sorts** (règle maison) : `spell_ids` dit seulement « ce sort
  est connu ». Le nombre d'emplacements se calcule (`class_spell_slots`, sorts en bonus,
  école de prédilection) ; seule l'utilisation se stocke.
- **Un objet se range dans un autre** par `container_id`. Supprimer le sac remet son
  contenu hors de tout récipient (`container_id` à `null`) : c'est à l'application de le
  faire.

### 5.4 Pourquoi les ids restent bons

Rien dans la base ne relie le document au référentiel. Les ids tiennent par trois règles :

1. **Saisie par listes de choix** : l'application ne propose que des ids existants et non
   supprimés.
2. **Jamais de suppression dans le référentiel** : `deleted = 1` retire l'élément des
   listes de choix, mais un personnage qui le cite le lit toujours.
3. **Un personnage s'exporte avec ce qu'il cite** : son document, plus les lignes du
   référentiel visées par ses champs `*_id` et `*_ids` (et les liens qui les décrivent :
   `weapon`, `armor`, `class_level`…), plus les situations citées par ses `modifiers`
   (`EFFETS.md`). À l'import, le référentiel passe d'abord, le document ensuite.

Filet de sécurité : un id qui ne se résout pas s'affiche « entrée inconnue », sans bloquer
la fiche.

---

## 6. Les effets : des liens sans clé étrangère

Quatre tables du référentiel ont une colonne `effects`, et les `modifiers` d'un personnage
un champ `effects` : tous sont écrits dans le langage décrit par `EFFETS.md`. Ces textes
citent des compétences et des situations **par leur nom**, pas par leur id : SQLite ne
peut pas vérifier ces liens, c'est l'analyseur des effets qui le fait, à chaque saisie et à
chaque import.

```mermaid
classDiagram
direction LR

class race {
    TEXT effects
}
class feature {
    TEXT effects
}
class item {
    TEXT effects
}
class special_property {
    TEXT effects
}
class doc_modifier["modifiers[] (personnage)"] {
    string effects
}
class skill {
    TEXT name
}
class situation {
    TEXT name
}

race ..> skill : effects
feature ..> skill : effects
item ..> skill : effects
special_property ..> skill : effects
doc_modifier ..> skill : effects
race ..> situation : effects
feature ..> situation : effects
item ..> situation : effects
special_property ..> situation : effects
doc_modifier ..> situation : effects
```

Conséquences :

- une compétence citée doit exister : sinon l'effet est refusé (`CIBLE_INCONNUE`) ;
- une situation citée peut ne pas exister : elle devient une situation libre ;
- renommer une compétence ou une situation ne prévient pas SQLite : c'est l'application
  qui doit remettre en forme les textes qui la citent (`EFFETS.md`, 7.3), documents des
  personnages compris ;
- à l'import, compétences et situations passent avant les tables qui les citent
  (`EFFETS.md`, section 9).
