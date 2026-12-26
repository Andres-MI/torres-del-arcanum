/** Modelo de datos de la partida. Todo es JSON puro: se guarda y se carga tal cual. */
export type Appearance = { figure: string; cloth: string; hair: string; skin: string };
export type Sex = 'm' | 'f';
export type Skill = 'vigor' | 'dexterity' | 'talent' | 'erudition' | 'presence' | 'scripts';
export type Rank = 'apprentice' | 'mage' | 'archmage';
/** Oficio que junta varias tareas parecidas. */
export type Trade = 'materials' | 'kitchen' | 'workshop' | 'laboratory' | 'library' | 'class' | 'ritual';
export type TaskKind = Trade | 'lead' | 'meditate' | 'chop' | 'fish' | 'gather' | 'mine' | 'garden' | 'tend' | 'grind' | 'cook' | 'distill' | 'craft' | 'copy' | 'restore' | 'heal' | 'stargaze' | 'summon' | 'forge' | 'necromancy' | 'weave' | 'teach' | 'learn' | 'manage';
/** Asuntos entre los que el mayordomo reparte a los magos. */
export type Area = 'food' | 'materials' | 'books' | 'crafts' | 'forest' | 'study';
/** Mayordomo: magos a su cargo, importancia de cada asunto (0-3), permiso para comprar, horarios que devolverá, gasto sin anotar y si está cubriendo una ausencia. */
export type Steward = { mageId: number; hands: number[]; weights: Record<Area, number>; shop: boolean; kept: Record<number, Schedule>; spent: number; guarding: boolean };
/** Oficio avanzado: se estudia una vez, es para siempre y da acceso a un edificio. */
export type Specialty = 'necromancer' | 'astrologer' | 'summoner' | 'runesmith';
export type Task = { kind: TaskKind; arg?: string };
/** Alba, Cénit, Ocaso, Vigilia. */
export type Schedule = [Task | null, Task | null, Task | null, Task | null];
export type Illness = { level: 'mild' | 'severe' | 'critical'; days: number };
export type Orientation = 'scribes' | 'herbalists' | 'breeders';
export type Season = 'spring' | 'summer' | 'autumn' | 'winter';
export type Moon = 'new' | 'waxing' | 'full' | 'waning';

/** Viaje a otra escuela: ida, estancia y vuelta. */
export type Trip = { rival: number; purpose: 'visit' | 'copy'; book?: string; griffin: boolean; phase: 'out' | 'stay' | 'back'; daysLeft: number; days: number; rations: number; paper: number; pages: number; examined?: boolean; unused?: number };
export type RivalKind = 'scribe' | 'herbalist' | 'breeder' | 'political';
/** Escuela rival simulada por encima: sin magos ni edificios, solo sus grandes números (§16). */
export type Rival = { id: number; place: string; region: string; kind: RivalKind; ambition: number; attitude: number; momentum: number; score: number;
  /** Cuántos grimorios tiene y en qué orden le gustan. */
  known: number; shelf: string[];
  /** Existencias: positivo, le sobra; negativo, lo busca. */
  stock: Record<string, number>; permitUntil: number; promised: boolean; dealt: number;
  /** Originales que guarda pase lo que pase: los niveles IV y algunos III. */
  treasure: string[] };
/** Cargo de Magíster. `holder` 0 es el jugador; null, vacante. */
export type Office = { holder: number | null; popularity: number; tax: number; treasury: number; election: number | null };
export type Letter = { rival: number; kind: 'permit' | 'vote' | 'gift'; due: number };

/** De dónde viene y cómo es. `seen`: cuántos rasgos se le conocen; `sure`: ya se sabe qué aprende deprisa (`up`) y qué le cuesta (`down`). */
export type Past = { origin: string; hint: string; up: Skill; down: Skill; traits: string[]; seen: number; sure: boolean };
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
  past: Past;
  /** false mientras es un recién llegado sin tarea: se dibuja con figura de recluta. */
  settled: boolean;
  isolatedUntil: number;
  specialty?: Specialty;
  trip?: Trip;
  /** Día en que se le rompe la túnica. */
  robeUntil: number;
  /** Día en que no necesita comer (agua de vigilia). */
  fasting?: number;
};
export type Lot = { qty: number; made: number; ready: number; expires: number | null; stars: number };
export type Building = { level: number; condition: number; work: { to: number; daysLeft: number; /** Obra de mejora: no sube de nivel. */ upgrade?: string } | null; upgrade?: string; ornament?: string; /** Color del tejado, si se ha pintado. */ roof?: string };
/** Meta del tablero. `from`: lo que ya llevaba la cuenta al proponerla; `day`: cuándo se propuso. */
export type Goal = { id: string; arg?: string; target: number; from: number; day: number; prize?: { product: string; qty: number } };
export type Plot = { crop: string | null; phase: 'empty' | 'sowing' | 'growing' | 'harvest'; progress: number; days: number; cared: number; caredToday: boolean; bonus: number };
export type Creature = { id: number; kind: string; sex: Sex; born: number; hungry: number; lastBirth: number; fedToday: boolean;
  /** Salud (0-100) y días enferma. */
  health: number; ill?: number;
  /** Cuidado reciente (0-1), atención recibida hoy, vejez acumulada y vejez a la que muere. */
  care: number; touch: number; worn: number; life: number;
  /** Variante rara: solo sale de cría o de invocación. */
  rare?: boolean };
/** Libro de la escuela: lo apuntado (`serie/entrada`), series por la mitad y series completas con su día. */
export type Album = { found: Record<string, { day: number | null; name?: string }>; half: string[]; done: Record<string, number> };
/** Ventaja pasajera que deja una fiesta. */
export type Favor = { kind: 'calm' | 'tithe' | 'sell'; until: number };
export type Book = { spell: string; level: number; pages: number; total: number; condition: number };
export type ActiveEvent = { kind: string; expires: number; mageId?: number; spell?: string; failed?: boolean };
/** Retrato de una persona en un momento grande: se guarda lo que era entonces. */
export type Scene = { kind: 'death' | 'light' | 'crown'; look: Appearance; rank: Rank; years: number; founder: boolean; enlightened: boolean; trait: string; skill: Skill;
  books: number; book?: string; task?: { kind: TaskKind; arg?: string }; people: number; lit: number; before?: string };
export type ChronicleEntry = { tick: number; key: string; weight: 1 | 2 | 3; data: Record<string, string | number>; scene?: Scene };

export type GameState = {
  version: 1; seed: number; rng: number; tick: number; nextId: number;
  school: string; region: string; orientation: Orientation; gold: number;
  mages: Mage[]; graves: { name: string; day: number; age: number; enlightened: boolean }[];
  store: Record<string, Lot[]>;
  /** Fracciones de producción pendientes de completar una unidad. */
  carry: Record<string, number>;
  buildings: Record<string, Building>;
  plots: Plot[]; creatures: Creature[]; separated: string[]; books: Book[];
  /** Originales conseguidos en sucesos: se copian en casa. */
  originals: string[];
  forest: number; villagers: number; tithePenaltyUntil: number; guards: number;
  event: ActiveEvent | null; lastEventDay: number; lastVillageDay: number; lastRecruitDay: number; recruitBlockedUntil: number;
  successionBy: number | null;
  /** Parcela que ocupa cada edificio (índice en sites.json). */
  sites: Record<string, number>;
  rivals: Rival[]; offices: Record<string, Office>; letters: Letter[];
  fair: { product: string; until: number } | null;
  /** Valor vendido hace poco de cada producto: la ciudad se satura. */
  glut: Record<string, number>;
  /** El Archimago se presenta a Magíster / voto del jugador. */
  candidate: boolean; ballot: number | null; lastApprenticeDay: number;
  score: number; schoolLevel: number;
  chronicle: ChronicleEntry[];
  /** Metas a corto, medio y largo plazo; últimas propuestas, y día del último cambio de cada plazo. */
  goals: Goal[]; recentGoals: string[]; goalSwaps: number[]; prestige: number;
  /** Veces que ha pasado cada cosa y cantidades fabricadas (make.*). */
  tally: Record<string, number>;
  album: Album;
  /** Qué se hace en cada oficio, si se ha fijado. Sin fijar, lo que más falte. */
  orders: Partial<Record<Trade, string>>;
  /** Secciones cuyo consejo ya se ha leído, o null si no se quieren consejos. */
  guide: string[] | null;
  /** Puesto que se está cubriendo antes de abrir y quién se presenta; null con la escuela abierta. */
  hiring: { round: number; pool: Mage[] } | null;
  /** Fecha señalada que se acerca y lo que se ha decidido (`none`: nada). */
  feast: { id: string; day: number; choice: string | null } | null;
  /** Lo que se hace cada año en cada fecha sin preguntar. */
  customs: Record<string, string>; favor: Favor | null;
  steward: Steward | null; /** Última franja en la que el jugador estuvo delante. */ seen: number;
};

export type Command =
  | { type: 'setSchedule'; mageIds: number[]; schedule: Schedule }
  | { type: 'build'; building: string; site?: number }
  | { type: 'plant'; plot: number; crop: string | null }
  | { type: 'buy' | 'sell'; product: string; qty: number }
  | { type: 'buyCreature'; kind: string; sex: Sex }
  | { type: 'sellCreature' | 'slaughter'; id: number }
  | { type: 'separate'; kind: string; separated: boolean }
  | { type: 'usePotion'; potion: string; mageId?: number; plot?: number; creatureId?: number }
  | { type: 'resolveEvent'; option: number }
  | { type: 'chooseArchmage' | 'expel'; mageId: number }
  | { type: 'specialize'; mageId: number; specialty: Specialty }
  | { type: 'dismissGuards' | 'resign' }
  | { type: 'travel'; mageId: number; rival: number; purpose: 'visit' | 'copy'; book?: string; griffin?: boolean }
  | { type: 'sendLetter'; rival: number; kind: Letter['kind'] }
  | { type: 'trade'; rival: number; product: string; side: 'buy' | 'sell'; qty: number }
  | { type: 'stand'; candidate: boolean }
  | { type: 'vote' | 'grant'; rival: number }
  | { type: 'setTax'; tax: number }
  | { type: 'improve'; building: string; upgrade: string }
  | { type: 'adorn'; building: string; ornament: string | null }
  | { type: 'paint'; building: string; roof: string | null }
  | { type: 'guide'; /** Consejo leído. */ tip?: string; /** Activar desde cero o quitar los consejos. */ on?: boolean }
  | { type: 'provision' }
  | { type: 'order'; trade: Trade; job: string | null }
  | { type: 'hire'; id: number | null; task?: Task }
  | { type: 'celebrate'; option: string }
  | { type: 'custom'; feast: string; option: string | null }
  | { type: 'swapGoal'; term: number }
  | { type: 'nameSteward'; mageId: number | null }
  | { type: 'orderSteward'; hands?: number[]; area?: Area; weight?: number; shop?: boolean };
export type CommandResult = { ok: true } | { ok: false; error: string };
