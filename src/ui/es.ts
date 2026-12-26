/** Textos en español. Tono: humor seco, lo absurdo contado con solemnidad (GDD §2). */
import type { ChronicleEntry, RivalKind, Specialty, Trip, GameState } from '../shared/types.ts';

export const SLOTS = ['Alba', 'Cénit', 'Ocaso', 'Vigilia'];
export const MONTHS = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
export const SEASON = { spring: 'Primavera', summer: 'Verano', autumn: 'Otoño', winter: 'Invierno' };
export const MOON = { new: 'luna nueva', waxing: 'creciente', full: 'luna llena', waning: 'menguante' };
export const RANK = { apprentice: ['Aprendiz', 'Aprendiza'], mage: ['Mago', 'Maga'], archmage: ['Archimago', 'Archimaga'] };
export const SKILL = { vigor: 'Vigor', dexterity: 'Maña', talent: 'Don arcano', erudition: 'Erudición', presence: 'Presencia', scripts: 'Lenguas' };
/** Para qué sirve cada habilidad. */
export const SKILL_USE = { vigor: 'Talar, picar y cuidar el huerto.', dexterity: 'Pescar, recolectar, criaturas y oficios. Da rapidez en todo.', talent: 'Copiar y restaurar grimorios, invocar.', erudition: 'Sanar, destilar y copiar los niveles altos.', presence: 'Atraer aldeanos y dirigir la escuela.', scripts: 'Copiar en otras escrituras.' };
/** Lugares del plano que no son edificios. */
export const OUTSIDE: Record<string, [string, string]> = { forest: ['Bosque', 'Leña, setas y ramas a la altura de la cara.'], river: ['Río', 'Hay peces. No colaboran.'], mine: ['Mina', 'Piedra y cristal arcano. El eco responde con retraso.'], yard: ['Plaza', 'Aquí espera quien no tiene tarea.'] };
export const ILL = { mild: 'Enfermedad leve', severe: 'Enfermedad grave', critical: 'Estado crítico' };
export const TASK: Record<string, string> = { lead: 'Dirigir', meditate: 'Meditar', chop: 'Talar', fish: 'Pescar', gather: 'Recolectar', 'mine:stone': 'Picar piedra', 'mine:crystal': 'Sacar cristal', garden: 'Huerto', 'garden:hay': 'Segar heno', tend: 'Cuidar criaturas', 'grind:flour': 'Moler harina', 'grind:dust': 'Moler cristal', 'cook:bread': 'Hornear pan', 'cook:cheese': 'Hacer queso', 'distill:healthPotion': 'Destilar salud', 'distill:focusElixir': 'Destilar maná', 'distill:growthTonic': 'Destilar tónico', 'craft:parchment': 'Hacer pergamino', 'craft:ink': 'Hacer tinta', 'craft:flask': 'Soplar frascos', restore: 'Restaurar libros', heal: 'Sanar', stargaze: 'Leer los astros', necromancy: 'Dar trabajo a los difuntos', 'forge:rune': 'Grabar runas', 'summon:emberHen': 'Invocar gallina de brasa', 'summon:mistGoose': 'Invocar ganso de niebla', 'summon:mossGoat': 'Invocar cabra de musgo', 'summon:stoneOx': 'Invocar buey de piedra', 'summon:lunarMoth': 'Invocar polilla lunar', 'summon:singingToad': 'Invocar sapo cantor', 'summon:firefly': 'Invocar luciérnaga mayor', 'summon:griffin': 'Invocar grifo', 'distill:beastSalve': 'Destilar ungüento', 'distill:vigilWater': 'Destilar agua de vigilia', 'weave:robe': 'Tejer túnicas', teach: 'Dar clase', learn: 'Aprender' };
export const PRODUCT: Record<string, string> = { wood: 'Madera', stone: 'Piedra', iron: 'Hierro', water: 'Agua', crystal: 'Cristal arcano', dust: 'Polvo de cristal', hide: 'Piel', wool: 'Lana', parchment: 'Pergamino', ink: 'Tinta arcana', quill: 'Pluma', flask: 'Frasco', salt: 'Sal', galls: 'Agallas', hay: 'Heno', moss: 'Musgo de cueva', herbs: 'Hierbas mágicas', mandrake: 'Mandrágora', moonflower: 'Flor de luna', cereal: 'Cereal', seeds: 'Semillas', flour: 'Harina', bread: 'Pan', meat: 'Carne', fish: 'Pescado', fruit: 'Fruta', vegetable: 'Verdura', mushroom: 'Setas', legume: 'Legumbre', milk: 'Leche', eggs: 'Huevos', honey: 'Miel', cheese: 'Queso', healthPotion: 'Poción de salud', focusElixir: 'Elixir de maná', growthTonic: 'Tónico de crecimiento', rune: 'Runa grabada', silk: 'Seda lunar', mucus: 'Mucosidad de sapo', fineQuill: 'Pluma de grifo', robe: 'Túnica', beastSalve: 'Ungüento de bestias', vigilWater: 'Agua de vigilia' };
export const FOOD: Record<string, string> = { porridge: 'gachas', bread: 'pan', meat: 'carne', fish: 'pescado', fruit: 'fruta', vegetable: 'verdura', legume: 'legumbre', cheese: 'queso', eggs: 'huevos' };
export const STORE = { materials: 'Materiales', granary: 'Granero', kitchen: 'Cocina', cellar: 'Bodega' };
export const BUILDING: Record<string, [string, string]> = {
  tower: ['Torre Mayor', 'Impone. Es su función principal.'], meditationHall: ['Sala de meditación', 'Diez plazas para no hacer nada con disciplina.'], stoneGarden: ['Jardín de piedras', 'Las piedras ayudan al maná. Se mueven poco.'], dormitory: ['Dormitorio', 'Diez camas por nivel.'], kitchen: ['Cocina', 'Guarda 300 raciones por nivel.'], refectory: ['Comedor', 'Sin él comen de pie y se nota.'], garden: ['Huerto', 'Un bancal por nivel.'], granary: ['Granero', 'Cereal, semillas y un gato.'], pens: ['Criadero', 'Veinte criaturas por nivel.'], mill: ['Molino', 'Muele cereal y cristal. Mejor no a la vez.'], laboratory: ['Laboratorio', 'Destilar pociones. Las paredes son gruesas.'], cellar: ['Bodega', 'Pociones y queso, en estantes distintos.'], warehouse: ['Almacén', 'Más sitio para materiales.'], library: ['Biblioteca', 'Dos copistas por nivel. Silencio.'], workshop: ['Taller', 'Pergamino, tinta y frascos.'], infirmary: ['Enfermería', 'Un sanador y varias opiniones.'], hearth: ['Hogar de fuego', 'Evita que el invierno reste salud.'], mausoleum: ['Mausoleo', 'Veinte plazas por nivel. Sin lista de espera.'],
  observatory: ['Observatorio', 'Leer los astros de noche da maná a toda la escuela. Las nubes no se reembolsan.'], summoningCircle: ['Círculo de invocación', 'Trae criaturas a cambio de cristal. Casi siempre la que se pidió.'], runeForge: ['Forja rúnica', 'Convierte hierro y cristal en runas, que se venden caras.'], necroTower: ['Torre del nigromante', 'Los difuntos del mausoleo talan y pican. No se quejan, pero al resto le baja el maná.'],
  apprenticeHall: ['Salón de aprendices', 'Llega un aprendiz cada 60, 45 o 30 días, según el nivel. Los padres no preguntan demasiado.'], classroom: ['Aula', 'Un maestro y cuatro alumnos por nivel. Se aprende de todo, también a mirar por la ventana.'], weavery: ['Tejeduría', 'Una túnica por mago cada dos años. Sin ella, el invierno resta salud.'], stable: ['Caballeriza', 'Dos grifos por nivel. Con grifo se viaja en la mitad de tiempo, o no se vuelve a subir.'], guesthouse: ['Hospedería', 'Si el Magíster está contento, viene una vez al año y sube el maná de todos. Conviene cambiar las sábanas.'], council: ['Sala del consejo', 'Cinco puntos de Presencia para el Archimago por nivel. La silla ayuda.'],
};
export const SPELL: Record<string, string> = { prime: 'Grimorio Primero', healing: 'Sanación mayor', growth: 'Crecimiento', preservation: 'Preservación', architecture: 'Arquitectura arcana', pocketDormitory: 'Bolsillo del dormitorio', pocketGranary: 'Bolsillo del granero', pocketWarehouse: 'Bolsillo del almacén', pocketPens: 'Bolsillo del criadero', pocketCellar: 'Bolsillo de la bodega', presence: 'Carta de la Presencia', offering: 'Ofrenda', tongues: 'Lengua de los Pueblos' };
export const SPECIALTY: Record<Specialty, [string, string]> = { necromancer: ['Nigromante', 'Nigromante'], astrologer: ['Astrólogo', 'Astróloga'], summoner: ['Invocador', 'Invocadora'], runesmith: ['Runista', 'Runista'] };
export const CREATURE: Record<string, string> = { emberHen: 'Gallina de brasa', mistGoose: 'Ganso de niebla', mossGoat: 'Cabra de musgo', stoneOx: 'Buey de piedra', lunarMoth: 'Polilla lunar', singingToad: 'Sapo cantor', firefly: 'Luciérnaga mayor', griffin: 'Grifo' };
export const CREATURE_USE: Record<string, string> = { emberHen: 'Da huevos.', mistGoose: 'Da plumas.', mossGoat: 'Da leche y lana.', stoneOx: 'Mejora las cosechas.', lunarMoth: 'Da seda.', singingToad: 'Da mucosidad para el ungüento.', firefly: 'Alumbra un escritorio: copiar en la Vigilia rinde un 15 % más.', griffin: 'Reduce los viajes a la mitad y suelta plumas finas.' };
export const REGION: Record<string, string> = { 'castile-aragon': 'Castilla y Aragón', andalus: 'Al-Ándalus', france: 'Francia', empire: 'Sacro Imperio', italy: 'Italia', byzantium: 'Bizancio', scandinavia: 'Escandinavia', england: 'Inglaterra' };
export const SCRIPT: Record<string, string> = { latin: 'latina', arabic: 'árabe', greek: 'griega', runic: 'rúnica' };
/** Cómo se llama y cómo es cada tipo de escuela rival. */
export const RIVAL: Record<RivalKind, [string, string]> = { scribe: ['Scriptorium', 'Copian mucho y prestan poco.'], herbalist: ['Herbolario', 'Huele bien desde la carretera.'], breeder: ['Granja arcana', 'Tienen más patas que alumnos.'], political: ['Cátedra', 'Reciben visitas importantes y lo cuentan.'] };
export const rivalName = (kind: string, place: string | number) => `${RIVAL[kind as RivalKind][0]} de ${place}`;
export const EVENT: Record<string, { title: string; text: string; options: string[] }> = {
  villageGrain: { title: 'La aldea pide grano', text: 'Una comisión de aldeanos espera en la puerta. Traen sacos vacíos y buenos modales.', options: ['Dar 100 de cereal', 'Negarse (sin tributo un mes)'] },
  plague: { title: 'Plaga en el huerto', text: 'Unos bichos se han instalado entre los cultivos. Parecen satisfechos.', options: ['Pagar 200 de oro por echarlos', 'Perder parte de la cosecha', 'Usar un tónico de crecimiento'] },
  fever: { title: 'Fiebre', text: '{name} tiene fiebre y asegura que no es contagioso. Lo asegura muy de cerca.', options: ['Aislar 5 días', 'Arriesgarse'] },
  escaped: { title: 'Criatura escapada', text: 'Falta una criatura. Ha dejado la puerta cerrada, que es más de lo que hacen algunos.', options: ['Salir a buscarla', 'Darla por perdida'] },
  scholar: { title: 'Visita de un erudito', text: 'Un erudito pide techo a cambio de conversación. Habla cuatro lenguas y ninguna despacio.', options: ['Hospedarlo (50 de oro)', 'Rechazarlo'] },
  bandits: { title: 'Bandidos', text: 'Unos hombres armados proponen protegernos de unos hombres armados.', options: ['Pagar 150 de oro', 'Resistir'] },
  lord: { title: 'Petición del señor', text: 'El señor de estas tierras tiene una guerra pequeña y pide ayuda. Dice que pide.', options: ['Entregar 5 pociones de salud', 'Pagar 400 de oro', 'Negarse (sin tributo dos meses)'] },
  bookseller: { title: 'Un librero de paso', text: 'Trae un original de {spell} III envuelto en una manta. No aclara de quién era la manta.', options: ['Comprarlo (1500 de oro)', 'Dejarlo ir'] },
  chest: { title: 'Un baúl en la cripta', text: 'Ha aparecido un baúl con el sello de {spell}. También tiene un aviso, pero está en una lengua que nadie lee.', options: ['Que lo abra {name}', 'No tocarlo'] },
};
export const ERROR: Record<string, string> = { 'cannot-afford': 'No hay oro o materiales suficientes.', 'no-room': 'No cabe en el almacén.', 'needs-architecture-1': 'Hace falta el grimorio Arquitectura arcana I.', 'needs-architecture-2': 'Hace falta el grimorio Arquitectura arcana II.', 'max-level': 'Ya está al nivel máximo.', 'already-building': 'Ya hay una obra en marcha.', 'missing-building': 'Falta el edificio.', 'needs-specialist': 'Ahí solo trabaja un especialista.', 'already-specialist': 'Ya tiene una especialidad.', 'low-skill': 'Todavía no tiene habilidad suficiente.', 'not-for-apprentices': 'Los aprendices no pueden hacer eso.', 'archmage-only': 'Solo dirige el Archimago.', 'archmage-cannot-copy': 'El Archimago no copia.', 'not-enough': 'No hay suficiente.', 'no-pen-room': 'No hay sitio para más criaturas.', 'needs-site': 'Elige una parcela en el plano.', 'site-taken': 'Esa parcela ya está ocupada.', away: 'Está de viaje.', 'only-mages-travel': 'Solo viajan los magos.', ill: 'Está enfermo.', 'no-griffin': 'No hay ningún grifo libre.', 'no-permit': 'Falta el permiso de esa escuela.', 'needs-friends': 'Para un nivel IV piden una amistad de 70.', 'have-book': 'Ese grimorio ya está en la biblioteca.', 'already-copying': 'Ya hay alguien copiándolo.', 'needs-previous': 'Primero hace falta el nivel anterior.', 'letter-pending': 'Ya hay una carta de camino.', 'have-permit': 'El permiso sigue en vigor.', 'no-election': 'Ahora no hay elecciones, o no te presentas.', 'not-candidate': 'Solo se presentan las escuelas con más puntos.', 'not-magister': 'No tienes el cargo.', 'empty-treasury': 'No hay bastante en las arcas.', 'plot-busy': 'El bancal está ocupado.', 'bad-argument': 'Esa orden no es válida.' };

const LINES: Record<string, string[]> = {
  'school.founded': ['Se funda {school}. Asistieron cinco magos y una cabra que pasaba.'],
  'school.up': ['La escuela alcanza el nivel {level}. El mantenimiento también.'], 'school.down': ['La escuela baja al nivel {level}. Nadie lo ha mencionado en la cena.'],
  'mage.settled': ['{name} ya tiene oficio y ropa de trabajo. Se le nota al andar.', '{name} deja de esperar en la puerta y empieza a trabajar.'],
  'mage.arrived': ['{name} llega a la escuela con una bolsa y muchas preguntas.', '{name} pide plaza. Dice que le han hablado bien de nosotros; no recuerda quién.'],
  'mage.promoted': ['{name} deja de ser aprendiz. Ha pedido una silla mejor.'],
  'mage.left': ['{name} ha dejado la escuela y una nota breve.'], 'mage.expelled': ['{name} ya no pertenece a la escuela. El silencio en el comedor ha sido notable.'],
  'mage.enlightened': ['{name} ha alcanzado la iluminación durante la Vigilia. Ha pedido que no le molesten.'],
  'mage.starving': ['{name} no ha cenado. No había qué.'], 'mage.poisoned': ['Las setas de {name} no eran de las buenas.'],
  'mage.ill.mild': ['{name} tose con insistencia.'], 'mage.ill.severe': ['{name} guarda cama y no por gusto.'], 'mage.ill.critical': ['{name} está muy grave.'], 'mage.cured': ['{name} se ha recuperado y vuelve a opinar.'],
  'mage.death.illness': ['Ha muerto {name}, a los {age} años. Su sitio en la mesa sigue puesto.'], 'mage.death.age': ['{name} murió a los {age} años, mientras dormía. Había dejado sus libros en orden.'],
  'archmage.new': ['{name} dirige ahora la escuela. El sombrero le queda algo grande.'], 'heal.harm': ['{name} ha atendido a {patient}. {patient} prefiere no repetir.'],
  'study.necromancer': ['{name} se hace nigromante. Ha pedido cenar aparte y nadie se ha opuesto.'], 'study.astrologer': ['{name} estudia los astros. Desde hoy tropieza más.'], 'study.summoner': ['{name} ya sabe invocar. Aún no sabe devolver.'], 'study.runesmith': ['{name} graba runas. Conserva todos los dedos y presume de ello.'],
  'summon.done': ['{name} ha invocado lo que pretendía: {kind}.'], 'summon.odd': ['{name} ha invocado algo. No sabemos qué. Ha pedido la cena.'],
  'gather.rare': ['{name} vuelve del bosque con {product} y barro hasta las cejas.'], 'gather.accident': ['{name} se ha caído en el bosque. El bosque está bien.'],
  'garden.ready': ['Listo para cosechar: {product}.'], 'garden.harvest': ['Cosecha recogida: {qty} de {product}.'],
  'creature.born': ['Nacen crías en el criadero ({qty}): {kind}.'], 'creature.starved': ['Muertes por hambre en el criadero ({qty}): {kind}. Nadie les llevó de comer.'], 'creature.ill': ['Enferman criaturas ({qty}): {kind}.'], 'creature.cured': ['{name} cura a una criatura: {kind}. No le ha dado las gracias.'], 'creature.death.illness': ['Muertes por enfermedad en el criadero ({qty}): {kind}.'], 'creature.death.age': ['Muertes de vejez en el criadero ({qty}): {kind}. Vivieron lo suyo.'],
  'book.done': ['{name} termina de copiar {spell} {level}. No siente la mano derecha.'], 'book.lost': ['{spell} {level} se ha deshecho en el estante.'],
  'building.done': ['Obra terminada: {building}, nivel {level}.'], 'building.lost': ['{building} baja al nivel {level} por falta de cuidados.'], 'upkeep.unpaid': ['No hubo oro para el mantenimiento ({gold}).'],
  'apprentice.arrived': ['{name} llega como aprendiz. Su familia se ha ido muy deprisa.', '{name} empieza de aprendiz. Ya ha roto algo.'],
  'trip.out.visit': ['{name} sale de visita a {rival}. Lleva queso y buenas intenciones.'], 'trip.out.copy': ['{name} parte hacia {rival} con pergamino para semanas.'], 'trip.visit': ['{name} visita {rival}. Han hablado del tiempo en dos idiomas.'], 'trip.back': ['{name} ha vuelto del viaje. Cuenta siempre lo mismo.'], 'trip.exam.yes': ['{name} aprueba el examen de {rival} y empieza a copiar {spell} {level}.'], 'trip.exam.no': ['{name} suspende el examen de {rival}. {spell} {level} se queda en su vitrina. Dice que las preguntas eran de otro tema.'], 'trip.partial': ['{name} vuelve con {pages} páginas de {spell} {level}. Las otras se las quedó el camino.'], 'trip.bandits': ['Unos bandidos han parado a {name}. No sabían leer y se llevaron el pergamino.'],
  'letter.permit.yes': ['{rival} concede el permiso de copia por medio año. Con un sello enorme.'], 'letter.permit.no': ['{rival} niega el permiso de copia. La letra es preciosa.'], 'letter.vote.yes': ['{rival} promete su voto. Por escrito, que ya es algo.'], 'letter.vote.no': ['{rival} no votará por nosotros. Nos desea suerte.'], 'letter.gift.yes': ['{rival} agradece el regalo y pregunta qué queremos.'],
  'world.closed': ['Cierra {rival}. El cartel dice que vuelven enseguida.'], 'world.founded': ['Abre una escuela nueva: {rival}. Ya se han quejado de los vecinos.'], 'world.fair': ['Feria en la ciudad: se paga más por {product}.'],
  'office.vacant': ['El cargo de Magíster queda vacante. Todo el mundo está muy apenado y muy ocupado.'], 'office.elected': ['Nuevo Magíster: {rival}, con {votes} de {total} votos.'], 'office.won': ['Nuestro Archimago es Magíster de la región, con {votes} de {total} votos. Come por dos.'], 'office.orphan': ['Sin Archimago no hay Magíster. El cargo queda vacante.'], 'office.deposed': ['Nos retiran el cargo de Magíster. Han traído el aviso entre seis.'], 'office.resigned': ['Nuestro Archimago renuncia a ser Magíster. Alega motivos de espalda.'], 'office.visit': ['El Magíster, de {rival}, se aloja aquí. A todos les sube el maná; a la cocina, menos.'], 'office.grant': ['Las arcas pagan una obra en {rival}. Le pondrán nuestro nombre a una puerta.'],
  'guards.left': ['Los centinelas se marchan. Querían cobrar.'], 'store.full': ['No cabía: {qty} de {product}.'], 'store.spoiled': ['Se ha echado a perder: {qty} de {product}.'],
};
const ROMAN = ['', 'I', 'II', 'III', 'IV'];
export function line(e: ChronicleEntry): string {
  const [head, kind, option, failed] = e.key.split('.') as [string, string, string?, string?];
  const d: Record<string, string | number> = { ...e.data };
  if (d.product) d.product = PRODUCT[d.product]!.toLowerCase();
  if (d.building) d.building = BUILDING[d.building]![0];
  if (d.rivalKind) d.rival = rivalName(String(d.rivalKind), d.place!);
  if (head === 'creature') d.qty ??= 1;
  if (d.kind) d.kind = CREATURE[d.kind]!;
  if (d.spell) { d.spell = SPELL[d.spell]!; d.level = ROMAN[Number(d.level)]!; }
  const fill = (t: string) => t.replace(/\{(\w+)\}/g, (_, k: string) => String(d[k] ?? 'Alguien'));
  if (head === 'event') {
    const ev = EVENT[kind]!;
    if (!option) return `${ev.title}. ${fill(ev.text)}`;
    const i = ({ villageGrain: ['give', 'refuse'], plague: ['pay', 'lose', 'tonic'], fever: ['isolate', 'risk'], escaped: ['search', 'abandon'], scholar: ['host', 'refuse'], bandits: ['pay', 'resist'], bookseller: ['buy', 'refuse'], chest: ['open', 'leave'], lord: ['potions', 'pay', 'refuse'] } as Record<string, string[]>)[kind]!.indexOf(option);
    if (kind === 'chest' && option === 'open') return fill(failed ? '{name} abre el baúl. Estaba vacío, salvo por la trampa.' : '{name} abre el baúl. Dentro hay un original de {spell} III y una polilla satisfecha.');
    return `${ev.title}: se decidió ${ev.options[i]!.charAt(0).toLowerCase()}${ev.options[i]!.slice(1)}.`;
  }
  const options = LINES[e.key] ?? [e.key];
  return fill(options[e.tick % options.length]!);
}
/** Avisos del móvil. Lo malo aún no ha pasado: se avisa a tiempo de evitarlo. */
const ALERTS: Record<string, string> = { 'mage.death.illness': '{name} se muere si nadie hace nada. No lo dice por presumir.', 'mage.ill.critical': '{name} va a ponerse muy grave.', 'mage.starving': 'Mañana no habrá cena para todos. Ya hay quien mira a las gallinas.', 'creature.starved': 'En el criadero va a morir de hambre: {kind}.', 'creature.death.illness': 'Una criatura no va a superar la enfermedad: {kind}.', 'upkeep.unpaid': 'No habrá oro para el mantenimiento de este mes.' };
export const alertText = (e: ChronicleEntry): string => {
  const t = ALERTS[e.key];
  return t ? t.replace('{name}', String(e.data.name)).replace('{kind}', (CREATURE[e.data.kind!] ?? '').toLowerCase()) : line(e);
};
export const taskName = (t: { kind: string; arg?: string } | null): string => {
  if (!t) return 'Nada';
  if (t.kind === 'copy') { const [id, n] = t.arg!.split(':') as [string, string]; return `Copiar ${SPELL[id]} ${ROMAN[+n]}`; }
  return TASK[t.arg ? `${t.kind}:${t.arg}` : t.kind] ?? t.kind;
};
/** Dónde anda un mago de viaje. */
export const tripLine = (s: GameState, t: Trip): string => {
  const r = s.rivals.find((x) => x.id === t.rival), where = r ? rivalName(r.kind, r.place) : 'una escuela que ya no está', days = `${t.daysLeft} ${t.daysLeft === 1 ? 'día' : 'días'}`;
  const what = t.book ? `, para copiar ${SPELL[t.book.split(':')[0]!]} ${ROMAN[Number(t.book.split(':')[1])]}` : '';
  return t.phase === 'out' ? `De camino a ${where}${what}. Llega en ${days}.` : t.phase === 'stay' ? `En ${where}${t.book ? `, copiando. Lleva ${Math.floor(t.pages)} páginas y le faltan ${Math.ceil(t.paper)}` : ''}.` : `De vuelta desde ${where}. Llega en ${days}.`;
};
export { ROMAN };
