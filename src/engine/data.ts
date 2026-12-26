import balance from '../../data/balance.json' with { type: 'json' };
import buildings from '../../data/buildings.json' with { type: 'json' };
import creatures from '../../data/creatures.json' with { type: 'json' };
import crops from '../../data/crops.json' with { type: 'json' };
import gathering from '../../data/gathering.json' with { type: 'json' };
import names from '../../data/names.json' with { type: 'json' };
import products from '../../data/products.json' with { type: 'json' };
import recipes from '../../data/recipes.json' with { type: 'json' };
import specialties from '../../data/specialties.json' with { type: 'json' };
import spells from '../../data/spells.json' with { type: 'json' };
import tasks from '../../data/tasks.json' with { type: 'json' };
import regions from '../../data/regions.json' with { type: 'json' };
import sites from '../../data/sites.json' with { type: 'json' };
import traits from '../../data/traits.json' with { type: 'json' };
import pasts from '../../data/pasts.json' with { type: 'json' };
import upgrades from '../../data/upgrades.json' with { type: 'json' };
import ornaments from '../../data/ornaments.json' with { type: 'json' };
import looks from '../../data/appearance.json' with { type: 'json' };
import type { Moon, Season, Sex, Skill, Specialty, TaskKind } from '../shared/types.ts';

type Dict<T> = Record<string, T>;
export const B = balance;
export const BUILDINGS = buildings as Dict<{ max: number; cost: number[]; days: number; initial?: boolean; freeUpkeep?: boolean; advanced?: boolean }>;
export const CREATURES = creatures as Dict<{ price: number; /** Días que vive de media. */ life: number; /** Probabilidad de que una cría salga de la variante rara. */ odds: number; feed: Dict<number>; adult: number; yields: { product: string; every: number; femaleOnly?: boolean }[]; breed?: { every: number; min: number; max: number }; slaughter: Dict<number>; stable?: boolean; ritual?: Dict<number>; circle?: number }>;
export const CROPS = crops as Dict<{ days: number; yield: number; seasons: string[]; seedShare?: number }>;
export const GATHERING = gathering as { product: string; weights: number[]; amount?: number; moon?: Moon }[];
export const NAMES = names as unknown as Dict<{ script: string; places: string[] } & Record<Sex, string[]>>;
export const PRODUCTS = products as Dict<{ price: number; store: 'materials' | 'granary' | 'kitchen' | 'cellar'; shelf?: number; matures?: number; food?: string; crafted?: boolean }>;
export const RECIPES = recipes as Dict<{ task: string; out: number; in?: Dict<number>; alt?: Dict<number>; erudition?: number }>;
export const SPELLS = spells as Dict<{ levels: number; expands?: string }>;
export const TASKS = tasks as Record<TaskKind, { skill: Skill | null; diet: string; archmageOnly?: boolean; apprentice?: boolean; building?: string; perLevel?: number; slots?: number; args?: string[]; specialty?: Specialty }>;
/** Efectos de un rasgo: multiplicadores, salvo health, gloom, exam, stomach y teach, que se suman. */
export type Trait = { slot?: number[]; skill?: Partial<Record<Skill, number>>; task?: Partial<Record<TaskKind, number>>; winter?: number; alone?: number; company?: number; others?: number; eats?: number; meditate?: number; travel?: number; learn?: number; accident?: number; visit?: number; health?: number; gloom?: number; exam?: number; stomach?: number; teach?: number; not?: string[] };
export const TRAITS = traits as Dict<Trait>;
/** Oficios de antes de llegar y la habilidad que dejaron. */
/** De dónde viene un mago: la habilidad que le dejó, edad mínima, regiones donde tiene sentido y rasgos con los que no encaja. */
export type Origin = { skill: Skill; age?: number; at?: string[]; not?: string[] };
export const PASTS = pasts as Dict<Origin>;
/** Efectos de una mejora: `slots` y `room` van por nivel del edificio (`slots`, uno fijo en la enfermería); `work`, `shelf`, `ill`, `give`, `sick`, `meditate`, `stock` y `sell` multiplican; el resto suma. `sleep` rinde en cualquier tarea, `save` ahorra comida, `nurse` es la probabilidad diaria de curarse sin sanador, `stars` es la parte de pociones que sube una estrella y `allYear` lo que da una siembra fuera de su estación. */
export type Upgrade = { building: string; gold: number; days: number; mats: Dict<number>; slots?: number; work?: number; room?: number; recover?: number; shelf?: number; save?: number; sleep?: number; stars?: number; yield?: number; allYear?: number; ill?: number; give?: number; sick?: number; nurse?: number; meditate?: number; calm?: number; diet?: number; study?: number; stock?: number; sell?: number };
export const UPGRADES = upgrades as Dict<Upgrade>;
/** Adornos: precio, prestigio que piden, encanto y si necesitan tejado. */
export const ORNAMENTS = ornaments.list as Dict<{ gold: number; prestige: number; charm: number; roof?: boolean }>;
export const ROOFS = { colors: ornaments.roofs as Dict<string>, gold: ornaments.roofGold, bare: ornaments.bare };
export const SPECIALTIES = specialties as Record<Specialty, { building: string; needs: Partial<Record<Skill, number>> }>;
export const LOOKS = looks as { figures: Dict<{ stage: 'recruit' | 'settled' | 'archmage'; sex: Sex | 'any'; minAge?: number; maxAge?: number; skill?: Skill }>; cloth: Dict<string[]>; hair: Dict<string[]>; skin: Dict<string[]> };
export const REGIONS = regions as Dict<{ script: string; near: string[]; cheap: string[]; cold: number; /** Grimorios cuyo nivel III hay en esta región. */ thirds: string[] }>;
/** Parcelas del plano: centro y, si es de un edificio inicial, cuál. */
export const SITES = sites as { x: number; y: number; for?: string }[];
export const SEASONS: Season[] = ['spring', 'summer', 'autumn', 'winter'];
