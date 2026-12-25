/** Modelo de datos de la partida. Todo es JSON puro: se guarda y se carga tal cual. */
export type Appearance = { figure: string; cloth: string; hair: string; skin: string };
export type Sex = 'm' | 'f';
export type Skill = 'vigor' | 'dexterity' | 'talent' | 'erudition' | 'presence' | 'scripts';
export type Rank = 'apprentice' | 'mage' | 'archmage';
export type TaskKind = 'lead' | 'meditate' | 'chop' | 'fish' | 'gather' | 'mine' | 'garden' | 'tend' | 'grind' | 'cook' | 'distill' | 'craft' | 'copy' | 'restore' | 'heal' | 'stargaze' | 'summon' | 'forge' | 'necromancy';
/** Oficio avanzado: se estudia una vez, es para siempre y da acceso a un edificio. */
export type Specialty = 'necromancer' | 'astrologer' | 'summoner' | 'runesmith';
export type Task = { kind: TaskKind; arg?: string };
/** Alba, Cénit, Ocaso, Vigilia. */
export type Schedule = [Task | null, Task | null, Task | null, Task | null];
export type Illness = { level: 'mild' | 'severe' | 'critical'; days: number };
export type Orientation = 'scribes' | 'herbalists' | 'breeders';
export type Season = 'spring' | 'summer' | 'autumn' | 'winter';
export type Moon = 'new' | 'waxing' | 'full' | 'waning';

export type Mage = {
  id: number; name: string; sex: Sex; script: string; rank: Rank;
  /** Día absoluto de nacimiento (negativo si nació antes de empezar la partida). */
  birthDay: number; joinedDay: number;
  skills: Record<Skill, number>;
  focus: number; health: number; illness: Illness | null; enlightened: boolean;
  schedule: Schedule;
  /** Tareas hechas hoy; se vacía en el cierre del día. */
  done: TaskKind[];
  streak: Partial<Record<TaskKind, number>>;
  look: Appearance;
  /** false mientras es un recién llegado sin tarea: se dibuja con figura de recluta. */
  settled: boolean;
  isolatedUntil: number;
  specialty?: Specialty;
};
export type Lot = { qty: number; made: number; ready: number; expires: number | null; stars: number };
export type Building = { level: number; condition: number; work: { to: number; daysLeft: number } | null };
export type Plot = { crop: string | null; phase: 'empty' | 'sowing' | 'growing' | 'harvest'; progress: number; days: number; cared: number; caredToday: boolean; bonus: number };
export type Creature = { id: number; kind: string; sex: Sex; born: number; hungry: number; lastBirth: number; fedToday: boolean };
export type Book = { spell: string; level: number; pages: number; total: number; condition: number };
export type ActiveEvent = { kind: string; expires: number; mageId?: number };
export type ChronicleEntry = { tick: number; key: string; weight: 1 | 2 | 3; data: Record<string, string | number> };

export type GameState = {
  version: 1; seed: number; rng: number; tick: number; nextId: number;
  school: string; region: string; orientation: Orientation; gold: number;
  mages: Mage[]; graves: { name: string; day: number; age: number; enlightened: boolean }[];
  store: Record<string, Lot[]>;
  /** Fracciones de producción pendientes de completar una unidad. */
  carry: Record<string, number>;
  buildings: Record<string, Building>;
  plots: Plot[]; creatures: Creature[]; separated: string[]; books: Book[];
  forest: number; villagers: number; tithePenaltyUntil: number; guards: number;
  event: ActiveEvent | null; lastEventDay: number; lastVillageDay: number; lastRecruitDay: number; recruitBlockedUntil: number;
  successionBy: number | null;
  score: number; schoolLevel: number;
  chronicle: ChronicleEntry[];
};

export type Command =
  | { type: 'setSchedule'; mageIds: number[]; schedule: Schedule }
  | { type: 'build'; building: string }
  | { type: 'plant'; plot: number; crop: string | null }
  | { type: 'buy' | 'sell'; product: string; qty: number }
  | { type: 'buyCreature'; kind: string; sex: Sex }
  | { type: 'sellCreature' | 'slaughter'; id: number }
  | { type: 'separate'; kind: string; separated: boolean }
  | { type: 'usePotion'; potion: string; mageId?: number; plot?: number }
  | { type: 'resolveEvent'; option: number }
  | { type: 'chooseArchmage' | 'expel'; mageId: number }
  | { type: 'specialize'; mageId: number; specialty: Specialty }
  | { type: 'dismissGuards' };
export type CommandResult = { ok: true } | { ok: false; error: string };
