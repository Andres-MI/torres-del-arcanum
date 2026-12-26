/** Textos en español. Tono: humor seco (GDD §2). No todas las frases llevan chiste: el que no aporta, sobra. */
import type { ChronicleEntry, RivalKind, Specialty, Trip, GameState } from '../shared/types.ts';

export const SLOTS = ['Alba', 'Cénit', 'Ocaso', 'Vigilia'];
export const MONTHS = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
export const SEASON = { spring: 'Primavera', summer: 'Verano', autumn: 'Otoño', winter: 'Invierno' };
export const MOON = { new: 'luna nueva', waxing: 'creciente', full: 'luna llena', waning: 'menguante' };
export const RANK = { apprentice: ['Aprendiz', 'Aprendiza'], mage: ['Mago', 'Maga'], archmage: ['Archimago', 'Archimaga'] };
export const SKILL = { vigor: 'Vigor', dexterity: 'Maña', talent: 'Don arcano', erudition: 'Erudición', presence: 'Presencia', scripts: 'Lenguas' };
/** Para qué sirve cada habilidad. */
export const SKILL_USE = { vigor: 'Talar, picar y cuidar el huerto.', dexterity: 'Pescar, recolectar, cuidar criaturas y los oficios. Ayuda un poco en todo lo demás.', talent: 'Copiar y restaurar grimorios, invocar.', erudition: 'Sanar, destilar y copiar los niveles altos.', presence: 'Atraer aldeanos y dirigir la escuela.', scripts: 'Copiar en otras escrituras.' };
/** Lugares del plano que no son edificios. */
export const OUTSIDE: Record<string, [string, string]> = { forest: ['Bosque', 'De aquí salen la leña, las setas y casi todos los esguinces.'], river: ['Río', 'Se pesca mejor de lo que parece y peor de lo que cuentan.'], mine: ['Mina', 'Hay piedra y cristal arcano. El techo aguanta desde 1090.'], yard: ['Plaza', 'Los magos sin tarea esperan aquí a que alguien se acuerde de ellos.'] };
export const ILL = { mild: 'Enfermedad leve', severe: 'Enfermedad grave', critical: 'Estado crítico' };
export const TASK: Record<string, string> = { lead: 'Dirigir', meditate: 'Meditar', chop: 'Talar', fish: 'Pescar', gather: 'Recolectar', 'mine:stone': 'Picar piedra', 'mine:crystal': 'Sacar cristal', garden: 'Huerto', 'garden:hay': 'Segar heno', tend: 'Cuidar criaturas', 'grind:flour': 'Moler harina', 'grind:dust': 'Moler cristal', 'cook:bread': 'Hornear pan', 'cook:cheese': 'Hacer queso', 'distill:healthPotion': 'Destilar salud', 'distill:focusElixir': 'Destilar maná', 'distill:growthTonic': 'Destilar tónico', 'craft:parchment': 'Hacer pergamino', 'craft:ink': 'Hacer tinta', 'craft:flask': 'Soplar frascos', restore: 'Restaurar libros', heal: 'Sanar', stargaze: 'Leer los astros', necromancy: 'Dar trabajo a los difuntos', 'forge:rune': 'Grabar runas', 'summon:emberHen': 'Invocar gallina de brasa', 'summon:mistGoose': 'Invocar ganso de niebla', 'summon:mossGoat': 'Invocar cabra de musgo', 'summon:stoneOx': 'Invocar buey de piedra', 'summon:lunarMoth': 'Invocar polilla lunar', 'summon:singingToad': 'Invocar sapo cantor', 'summon:firefly': 'Invocar luciérnaga mayor', 'summon:griffin': 'Invocar grifo', 'distill:beastSalve': 'Destilar ungüento', 'distill:vigilWater': 'Destilar agua de vigilia', 'weave:robe': 'Tejer túnicas', teach: 'Dar clase', learn: 'Aprender' };
export const PRODUCT: Record<string, string> = { wood: 'Madera', stone: 'Piedra', iron: 'Hierro', water: 'Agua', crystal: 'Cristal arcano', dust: 'Polvo de cristal', hide: 'Piel', wool: 'Lana', parchment: 'Pergamino', ink: 'Tinta arcana', quill: 'Pluma', flask: 'Frasco', salt: 'Sal', galls: 'Agallas', hay: 'Heno', moss: 'Musgo de cueva', herbs: 'Hierbas mágicas', mandrake: 'Mandrágora', moonflower: 'Flor de luna', cereal: 'Cereal', seeds: 'Semillas', flour: 'Harina', bread: 'Pan', meat: 'Carne', fish: 'Pescado', fruit: 'Fruta', vegetable: 'Verdura', mushroom: 'Setas', legume: 'Legumbre', milk: 'Leche', eggs: 'Huevos', honey: 'Miel', cheese: 'Queso', healthPotion: 'Poción de salud', focusElixir: 'Elixir de maná', growthTonic: 'Tónico de crecimiento', rune: 'Runa grabada', silk: 'Seda lunar', mucus: 'Mucosidad de sapo', fineQuill: 'Pluma de grifo', robe: 'Túnica', beastSalve: 'Ungüento de bestias', vigilWater: 'Agua de vigilia' };
export const FOOD: Record<string, string> = { porridge: 'gachas', bread: 'pan', meat: 'carne', fish: 'pescado', fruit: 'fruta', vegetable: 'verdura', legume: 'legumbre', cheese: 'queso', eggs: 'huevos' };
export const STORE = { materials: 'Materiales', granary: 'Granero', kitchen: 'Cocina', cellar: 'Bodega' };
export const BUILDING: Record<string, [string, string]> = {
  tower: ['Torre Mayor', 'Aquí vive el Archimago, con ciento doce escalones hasta la cama.'], meditationHall: ['Sala de meditación', 'Caben diez magos por nivel. Se oyen los ronquidos de alguno.'], stoneGarden: ['Jardín de piedras', 'Ayuda al maná de toda la escuela. Nadie sabe quién puso la piedra grande.'], dormitory: ['Dormitorio', 'Diez camas por nivel.'], kitchen: ['Cocina', 'Guarda 300 raciones por nivel. El caldero es anterior a la escuela.'], refectory: ['Comedor', 'Sin él se come de pie en el patio y el maná baja.'], garden: ['Huerto', 'Un bancal por nivel.'], granary: ['Granero', 'Para el cereal y las semillas. El gato va incluido.'], pens: ['Criadero', 'Veinte criaturas por nivel. Cerrar siempre la puerta de abajo.'], mill: ['Molino', 'Muele cereal y también cristal. Conviene limpiar entre una cosa y la otra.'], laboratory: ['Laboratorio', 'Se destilan pociones. La mancha del techo es de la gestión anterior.'], cellar: ['Bodega', 'Guarda las pociones y madura el queso.'], warehouse: ['Almacén', 'Da más sitio para materiales.'], library: ['Biblioteca', 'Trabajan dos copistas por nivel.'], workshop: ['Taller', 'Aquí se hacen el pergamino, la tinta y los frascos.'], infirmary: ['Enfermería', 'Cabe un sanador. Los enfermos se curan antes, aunque se quejen de las sopas.'], hearth: ['Hogar de fuego', 'Con él encendido, el invierno no quita salud.'], mausoleum: ['Mausoleo', 'Veinte plazas por nivel. Si se llena, los vivos enferman.'],
  observatory: ['Observatorio', 'Leer los astros de noche da maná a toda la escuela.'], summoningCircle: ['Círculo de invocación', 'Trae criaturas a cambio de cristal. Una de cada veinte veces viene otra cosa.'], runeForge: ['Forja rúnica', 'Convierte hierro y cristal en runas, que se venden caras.'], necroTower: ['Torre del nigromante', 'Los difuntos del mausoleo talan y pican. Al resto de la escuela le baja el maná verlos pasar.'],
  apprenticeHall: ['Salón de aprendices', 'Llega un aprendiz cada 60, 45 o 30 días, según el nivel.'], classroom: ['Aula', 'Un maestro y cuatro alumnos por nivel. Se mejora en todas las habilidades a la vez.'], weavery: ['Tejeduría', 'Cada mago gasta una túnica en dos años. Con la túnica rota, el invierno le quita salud.'], stable: ['Caballeriza', 'Dos grifos por nivel. En grifo se viaja en la mitad de tiempo.'], guesthouse: ['Hospedería', 'Si el Magíster está contento con nosotros, viene una vez al año y sube el maná de todos.'], council: ['Sala del consejo', 'Cada nivel da cinco puntos de Presencia al Archimago.'],
};
export const SPELL: Record<string, string> = { prime: 'Grimorio Primero', healing: 'Sanación mayor', growth: 'Crecimiento', preservation: 'Preservación', architecture: 'Arquitectura arcana', pocketDormitory: 'Bolsillo del dormitorio', pocketGranary: 'Bolsillo del granero', pocketWarehouse: 'Bolsillo del almacén', pocketPens: 'Bolsillo del criadero', pocketCellar: 'Bolsillo de la bodega', presence: 'Carta de la Presencia', offering: 'Ofrenda', tongues: 'Lengua de los Pueblos' };
export const SPECIALTY: Record<Specialty, [string, string]> = { necromancer: ['Nigromante', 'Nigromante'], astrologer: ['Astrólogo', 'Astróloga'], summoner: ['Invocador', 'Invocadora'], runesmith: ['Runista', 'Runista'] };
export const CREATURE: Record<string, string> = { emberHen: 'Gallina de brasa', mistGoose: 'Ganso de niebla', mossGoat: 'Cabra de musgo', stoneOx: 'Buey de piedra', lunarMoth: 'Polilla lunar', singingToad: 'Sapo cantor', firefly: 'Luciérnaga mayor', griffin: 'Grifo' };
export const CREATURE_USE: Record<string, string> = { emberHen: 'Da huevos.', mistGoose: 'Da plumas.', mossGoat: 'Da leche y lana.', stoneOx: 'Con él se cosecha más.', lunarMoth: 'Da seda.', singingToad: 'Da mucosidad, que lleva el ungüento.', firefly: 'Alumbra un escritorio: quien copia en la Vigilia rinde un 15 % más.', griffin: 'Reduce los viajes a la mitad y suelta plumas finas.' };
export const REGION: Record<string, string> = { 'castile-aragon': 'Castilla y Aragón', andalus: 'Al-Ándalus', france: 'Francia', empire: 'Sacro Imperio', italy: 'Italia', byzantium: 'Bizancio', scandinavia: 'Escandinavia', england: 'Inglaterra' };
export const SCRIPT: Record<string, string> = { latin: 'latina', arabic: 'árabe', greek: 'griega', runic: 'rúnica' };
/** Cómo se llama y cómo es cada tipo de escuela rival. */
export const RIVAL: Record<RivalKind, [string, string]> = { scribe: ['Scriptorium', 'Copian mucho y prestan poco.'], herbalist: ['Herbolario', 'Se huelen desde la carretera, y no siempre es romero.'], breeder: ['Granja arcana', 'Tienen más animales que alumnos.'], political: ['Cátedra', 'Reciben visitas importantes y las mencionan en cada carta.'] };
export const rivalName = (kind: string, place: string | number) => `${RIVAL[kind as RivalKind][0]} de ${place}`;
export const EVENT: Record<string, { title: string; text: string; options: string[] }> = {
  villageGrain: { title: 'La aldea pide grano', text: 'Han subido seis aldeanos con los sacos vacíos. Llevan un rato en la puerta hablando del tiempo.', options: ['Dar 100 de cereal', 'Negarse (sin tributo un mes)'] },
  plague: { title: 'Plaga en el huerto', text: 'Hay pulgón en los bancales y avanza hacia los que quedan sanos.', options: ['Pagar 200 de oro por echarlos', 'Perder parte de la cosecha', 'Usar un tónico de crecimiento'] },
  fever: { title: 'Fiebre', text: '{name} tiene fiebre. Dice que no es nada y va estornudando de mesa en mesa.', options: ['Aislar 5 días', 'Arriesgarse'] },
  escaped: { title: 'Criatura escapada', text: 'Falta una criatura en el recuento de la noche. La valla está entera y la puerta, cerrada por fuera.', options: ['Salir a buscarla', 'Darla por perdida'] },
  scholar: { title: 'Visita de un erudito', text: 'Un erudito pide cama para una noche. Paga con conversación, en cuatro lenguas, y ya ha empezado.', options: ['Hospedarlo (50 de oro)', 'Rechazarlo'] },
  bandits: { title: 'Bandidos', text: 'Unos hombres armados se ofrecen a protegernos. Cuando se les pregunta de quién, se miran entre ellos.', options: ['Pagar 150 de oro', 'Resistir'] },
  lord: { title: 'Petición del señor', text: 'El señor de estas tierras está en guerra con su cuñado y quiere que la escuela contribuya.', options: ['Entregar 5 pociones de salud', 'Pagar 400 de oro', 'Negarse (sin tributo dos meses)'] },
  bookseller: { title: 'Un librero de paso', text: 'Trae un original de {spell} III envuelto en una manta de caballo. Preguntado por el dueño anterior, cambia de tema.', options: ['Comprarlo (1500 de oro)', 'Dejarlo ir'] },
  chest: { title: 'Un baúl en la cripta', text: 'Al mover una lápida ha aparecido un baúl con el sello de {spell}. Lleva un aviso en la tapa que nadie sabe leer.', options: ['Que lo abra {name}', 'No tocarlo'] },
};
export const ERROR: Record<string, string> = { 'cannot-afford': 'No hay oro o materiales suficientes.', 'no-room': 'No cabe en el almacén.', 'needs-architecture-1': 'Hace falta el grimorio Arquitectura arcana I.', 'needs-architecture-2': 'Hace falta el grimorio Arquitectura arcana II.', 'max-level': 'Ya está al nivel máximo.', 'already-building': 'Ya hay una obra en marcha.', 'missing-building': 'Falta el edificio.', 'needs-specialist': 'Ahí solo trabaja un especialista.', 'already-specialist': 'Ya tiene una especialidad.', 'low-skill': 'Todavía no tiene habilidad suficiente.', 'not-for-apprentices': 'Los aprendices no pueden hacer eso.', 'archmage-only': 'Solo dirige el Archimago.', 'archmage-cannot-copy': 'El Archimago no copia.', 'not-enough': 'No hay suficiente.', 'no-pen-room': 'No hay sitio para más criaturas.', 'needs-site': 'Elige una parcela en el plano.', 'site-taken': 'Esa parcela ya está ocupada.', away: 'Está de viaje.', 'only-mages-travel': 'Solo viajan los magos.', ill: 'Está enfermo.', 'no-griffin': 'No hay ningún grifo libre.', 'no-permit': 'Falta el permiso de esa escuela.', 'needs-friends': 'Para un nivel IV piden una amistad de 70.', 'have-book': 'Ese grimorio ya está en la biblioteca.', 'already-copying': 'Ya hay alguien copiándolo.', 'needs-previous': 'Primero hace falta el nivel anterior.', 'letter-pending': 'Ya hay una carta de camino.', 'have-permit': 'El permiso sigue en vigor.', 'no-election': 'Ahora no hay elecciones, o no te presentas.', 'not-candidate': 'Solo se presentan las escuelas con más puntos.', 'not-magister': 'No tienes el cargo.', 'empty-treasury': 'No hay bastante en las arcas.', 'plot-busy': 'El bancal está ocupado.', 'have-upgrade': 'Eso ya está puesto.', 'low-prestige': 'La escuela todavía no tiene prestigio para eso.', 'swap-later': 'Esa meta se cambió hace poco.', 'bad-argument': 'Esa orden no es válida.' };

/** Pasado de cada mago: lo que cuenta al llegar. */
export const ORIGIN: Record<string, string> = {
  mill: 'Se crió en un molino y todavía habla a gritos.', quarry: 'Picaba piedra para una catedral que sigue sin tejado.', smithy: 'Tiraba del fuelle en una herrería.',
  shepherd: 'Guardaba cabras en la montaña. Perdió una en nueve años y aún pregunta por ella.', juggler: 'Hacía juegos de manos en las ferias, hasta que alguien contó las monedas.', bakery: 'Trabajó en una panadería y conserva las quemaduras.',
  well: 'En su pueblo el pozo se heló en agosto. Hubo una reunión y le pidieron que se marchara.', belfry: 'Dormía en un campanario donde la campana sonaba sola.', witch: 'Aprendió tres inviernos con una bruja. No se escriben.',
  ledger: 'Llevaba las cuentas de un mercader de lana.', convent: 'Entró en un convento y salió a los dos meses, por la ventana.', barber: 'Ayudaba a un barbero que también sacaba muelas.',
  crier: 'Pregonaba el pescado en el puerto.', noble: 'Viene de familia noble, de la rama que no heredó.', inn: 'Servía mesas en una posada y sabe mandar callar a un borracho.',
  pilgrim: 'Ha hecho dos veces el camino de Santiago, la segunda por no preguntar.', ship: 'Pasó seis años en un barco genovés.', contracts: 'Traducía contratos entre mercaderes que no se fiaban el uno del otro.',
};
/** Pistas sobre lo que aprende deprisa. A veces engañan. */
export const HINT: Record<string, string[]> = {
  vigor: ['Subió el baúl a su cuarto sin pedir ayuda. El baúl era de otro.', 'Abre las puertas atrancadas sin notar que lo estaban.', 'Partió un poco de leña para entrar en calor y dejó hecha la del mes.'],
  dexterity: ['Contaba las ovejas de su vecino sin fallar una, y el vecino acabó mudándose.', 'Pela nueces con una mano mientras lee.', 'La primera noche arregló la cerradura de su cuarto. Nadie había dicho que estuviera rota.'],
  talent: ['Las velas de su mesa duran más que las otras.', 'Los gatos se le quedan mirando un poco por encima de la cabeza.', 'Bajó a cenar con guantes la víspera de la nevada.'],
  erudition: ['Ha corregido una fecha en el cartel de la entrada.', 'Pregunta de dónde sale cada cosa y apunta quién se lo dijo.', 'En su pueblo había cuatro libros. Discute con los cuatro.'],
  presence: ['Cuando se levanta de la mesa, se levantan los demás.', 'Vino en carro desde muy lejos y el carretero no quiso cobrar.', 'Se sentó por error en la silla del Archimago y nadie dijo nada.'],
  scripts: ['Habla con cada mercader en la lengua del mercader.', 'Canta en un idioma y no sabe decir cuál es.', 'Lee los sellos de las cartas ajenas. Dice que es por practicar.'],
};
/** Rasgos: nombre en masculino y femenino, y qué hacen. */
export const TRAIT: Record<string, [string, string, string]> = {
  earlyBird: ['Madrugador', 'Madrugadora', 'Rinde un 15 % más al Alba y un 10 % menos en la Vigilia.'], nightOwl: ['Trasnochador', 'Trasnochadora', 'Rinde un 20 % más en la Vigilia y un 15 % menos al Alba.'],
  glutton: ['Glotón', 'Glotona', 'Come el doble. En trabajos de Vigor rinde un 15 % más.'], ironStomach: ['Estómago de hierro', 'Estómago de hierro', 'Come lo que haya: ni la dieta equivocada ni las setas malas le hacen daño.'],
  quiet: ['Amigo del silencio', 'Amiga del silencio', 'Sus meditaciones valen un 25 % más. Si da clase, sus alumnos llegan a 10 puntos menos.'], clumsy: ['Torpe con las bestias', 'Torpe con las bestias', 'Cuida a las criaturas un 40 % peor.'],
  beastFriend: ['Buena mano con las bestias', 'Buena mano con las bestias', 'Cuida a las criaturas un 35 % mejor.'], wanderer: ['Andariego', 'Andariega', 'Viaja en tres cuartas partes del tiempo. Sus meditaciones valen un 10 % menos.'],
  gloomy: ['Melancólico', 'Melancólica', 'Cuando le baja el maná, le baja un punto más. Copia un 15 % más.'], curious: ['Curioso', 'Curiosa', 'Aprende un 35 % más deprisa. Se accidenta el doble en el bosque.'],
  steadyHand: ['Pulso firme', 'Pulso firme', 'Copia y trabaja en el taller un 12 % más.'], hardy: ['Robusto', 'Robusta', 'Tiene 10 puntos más de salud.'],
  sickly: ['Enfermizo', 'Enfermiza', 'Tiene 10 puntos menos de salud. Aprende un 15 % más deprisa.'], greenThumb: ['Buena mano con las plantas', 'Buena mano con las plantas', 'En el huerto rinde un 25 % más.'],
  lazy: ['Comodón', 'Comodona', 'En trabajos de Vigor rinde un 15 % menos. Sus meditaciones valen un 15 % más.'], chilly: ['Friolero', 'Friolera', 'En invierno rinde un 12 % menos.'],
  charmer: ['Encantador', 'Encantadora', 'Sus visitas dan un 60 % más de amistad. Tiene un 8 % más de aprobar los exámenes.'], loner: ['Solitario', 'Solitaria', 'Rinde un 12 % más si nadie hace lo mismo en esa franja, y un 10 % menos si tiene compañía.'],
  chatterbox: ['Parlanchín', 'Parlanchina', 'Quien trabaja a su lado rinde un 7 % menos. Sus visitas dan un 40 % más de amistad.'], goodFellow: ['Buena compañía', 'Buena compañía', 'Quien trabaja a su lado rinde un 7 % más.'],
};
/** Cómo se le descubre cada rasgo y una costumbre suya. */
const HABIT: Record<string, [string, string]> = {
  earlyBird: ['{name} lleva semanas levantándose antes que el gallo. Al gallo se le nota molesto.', '{name} ha barrido el patio antes del Alba y ha despertado a todo el dormitorio.'],
  nightOwl: ['Ya sabemos quién gasta las velas de la biblioteca: {name} no se acuesta nunca.', '{name} ha desayunado a la hora de comer.'],
  glutton: ['Faltaban raciones en la cocina. {name} ha confesado con la boca llena.', '{name} ha preguntado si sobraba guiso. Quedaba para seis.'],
  ironStomach: ['{name} se ha comido las gachas del martes. Era viernes y está perfectamente.', '{name} se ha terminado un queso que íbamos a enterrar.'],
  quiet: ['{name} lleva tres días sin decir una palabra y asegura, por escrito, que está muy bien.', '{name} se ha cambiado de mesa porque alguien masticaba.'],
  clumsy: ['Una gallina ha perseguido a {name} por todo el patio. No es la primera vez.', '{name} ha intentado acariciar a la cabra. La cabra no estaba de acuerdo.'],
  beastFriend: ['Las criaturas siguen a {name} hasta la puerta del comedor.', '{name} ha dejado su manta en el criadero y ha dormido con la capa.'],
  wanderer: ['{name} dijo que salía a estirar las piernas y volvió del pueblo de al lado.', '{name} se ha comprado otras botas. Son las terceras este año.'],
  gloomy: ['{name} mira llover y escribe. Nadie ha querido leer lo que escribe.', '{name} ha dicho que mañana hará peor día.'],
  curious: ['{name} ha metido la mano en un hueco del muro para ver qué había. Había un tejón.', '{name} ha desmontado el reloj de sol.'],
  steadyHand: ['{name} ha escrito una línea recta de un palmo sin regla. La estamos enseñando a las visitas.', '{name} ha enhebrado una aguja a la primera, a oscuras.'],
  hardy: ['A {name} le cayó una viga en el pie. Hemos tenido que cambiar la viga.', '{name} se ha bañado en el río. En enero lo hace igual.'],
  sickly: ['{name} ha pasado por la enfermería tantas veces que ya tiene taza propia.', '{name} ha estornudado al abrir un libro y se ha llevado el libro a la cama.'],
  greenThumb: ['{name} plantó un hueso de cereza en una bota y ha salido un cerezo.', '{name} ha pedido un rincón del patio para sus calabazas.'],
  lazy: ['{name} ha pasado la tarde buscando la postura para empezar a trabajar.', 'Han encontrado a {name} en la leñera, durmiendo sobre la leña sin partir.'],
  chilly: ['{name} lleva tres túnicas puestas. Dos eran nuestras.', '{name} ha arrimado su cama a la cocina.'],
  charmer: ['{name} bajó a la aldea por sal y volvió con sal, dos quesos y una invitación de boda.', 'La molinera ha preguntado por {name}. Es la tercera vez esta semana.'],
  loner: ['{name} cena en la escalera. Dice que en el comedor hay eco.', '{name} ha esperado a que se vaciara el patio para cruzarlo.'],
  chatterbox: ['{name} ha contado la misma historia a tres personas, y las tres estaban en la misma mesa.', 'La tarde de copia ha cundido poco. {name} tenía noticias de su prima.'],
  goodFellow: ['Desde que llegó {name} hay menos discusiones en la mesa del fondo.', '{name} ha hecho la guardia de otro y no lo ha dicho.'],
};
const APT: Record<string, string> = { vigor: 'el trabajo de fuerza', dexterity: 'todo lo que se hace con las manos', talent: 'la magia', erudition: 'el estudio', presence: 'mandar', scripts: 'aprender idiomas' };

const LINES: Record<string, string[]> = {
  'school.founded': ['Se funda {school}. A la ceremonia asisten cinco magos y una cabra que pasaba.'],
  'school.up': ['La escuela alcanza el nivel {level}. El mantenimiento también sube.'], 'school.down': ['La escuela baja al nivel {level}. En la cena nadie ha sacado el tema.'],
  'mage.settled': ['{name} estrena ropa de trabajo.', '{name} ha dejado de esperar en la puerta: ya tiene oficio.', 'A {name} le han dado tarea y una percha con su nombre.'],
  'mage.arrived': ['{name} pide plaza en la escuela.', 'Ha llegado {name} con una bolsa pequeña y los pies mojados.', '{name} se presenta en la puerta y se queda.'],
  'mage.promoted': ['{name} termina el aprendizaje. Ya puede quejarse en las reuniones.'],
  'mage.left': ['{name} se ha marchado de noche. En la cama había una nota de dos líneas.'], 'mage.expelled': ['{name} ya no pertenece a la escuela. Hoy se ha cenado en silencio.'],
  'mage.enlightened': ['{name} ha alcanzado la iluminación durante la Vigilia y ruega que no se haga ruido.'],
  'mage.starving': ['{name} se ha acostado sin cenar porque no quedaba nada.', 'No hubo cena para {name}.'], 'mage.poisoned': ['Las setas que comió {name} eran de las otras.'],
  'mage.ill.mild': ['{name} tose desde ayer.', '{name} no se encuentra bien.'], 'mage.ill.severe': ['{name} guarda cama con fiebre alta.'], 'mage.ill.critical': ['{name} está muy grave.'], 'mage.cured': ['{name} se ha recuperado.', '{name} ya está bien y ha vuelto a protestar por la sopa.'],
  'mage.death.illness': ['Ha muerto {name}, a los {age} años. Han dejado su sitio puesto en la mesa.'], 'mage.death.age': ['{name} murió mientras dormía, a los {age} años. Había dejado los libros en orden.'],
  'mage.gift': ['Después de medio año no hay duda: a {name} se le da bien {skill}.'],
  'archmage.new': ['{name} dirige ahora la escuela. El sombrero le baila un poco.'], 'heal.harm': ['{name} ha atendido a {patient}, que ha salido peor de lo que entró.'],
  'study.necromancer': ['{name} se hace nigromante. Le han puesto la mesa aparte.'], 'study.astrologer': ['{name} estudia los astros y ya ha tropezado dos veces con el mismo cubo.'], 'study.summoner': ['{name} ha aprendido a invocar. La lección de devolver es el año que viene.'], 'study.runesmith': ['{name} ya sabe grabar runas y conserva los diez dedos.'],
  'summon.done': ['{name} ha invocado lo que quería: {kind}.'], 'summon.odd': ['A {name} le ha salido del círculo algo que no era. Se ha ido por su cuenta, dando un portazo.'],
  'gather.rare': ['{name} vuelve del bosque con {product}.'], 'gather.accident': ['{name} se ha caído en el bosque y vuelve cojeando.', 'A {name} le ha dado una rama en la cara.', '{name} encontró el barranco del que hablaban los aldeanos.'],
  'garden.ready': ['Listo para cosechar: {product}.'], 'garden.harvest': ['Cosecha recogida: {qty} de {product}.'],
  'creature.born': ['Nacen crías en el criadero ({qty}): {kind}.'], 'creature.starved': ['Muertes por hambre en el criadero ({qty}): {kind}. Nadie les llevó de comer.'], 'creature.ill': ['Enferman criaturas ({qty}): {kind}.'], 'creature.cured': ['{name} cura a una criatura: {kind}.'], 'creature.death.illness': ['Muertes por enfermedad en el criadero ({qty}): {kind}.'], 'creature.death.age': ['Muertes de vejez en el criadero ({qty}): {kind}.'],
  'book.done': ['{name} termina de copiar {spell} {level}. Mañana escribirá con la izquierda.', '{name} pone la última línea de {spell} {level}.', 'Ya está copiado {spell} {level}. {name} ha pedido el día libre.'], 'book.lost': ['{spell} {level} se ha deshecho en el estante. Llevaba años sin restaurar.'],
  'building.improved': ['Obra terminada en {building}: {upgrade}.'], 'building.adorned': ['Adorno nuevo en {building}: {ornament}.'],
  'building.done': ['Obra terminada: {building}, nivel {level}.'], 'building.lost': ['{building} baja al nivel {level} por falta de cuidados.'], 'upkeep.unpaid': ['Este mes no hubo oro para el mantenimiento ({gold}).'],
  'apprentice.arrived': ['{name} entra de aprendiz. Su familia se despidió desde el carro, sin pararlo.', '{name} empieza de aprendiz y ya ha roto una jarra.', 'Han dejado a {name} en la puerta con una carta de recomendación escrita por su madre.'],
  'trip.out.visit': ['{name} sale de visita a {rival} con un queso para quedar bien.'], 'trip.out.copy': ['{name} parte hacia {rival} con pergamino para semanas.'], 'trip.visit': ['{name} visita {rival}. Le han enseñado los establos dos veces.', '{name} ha comido en {rival}. Dice que allí el pan es mejor.'], 'trip.back': ['{name} ha vuelto del viaje.', '{name} ha vuelto y tiene anécdotas.'], 'trip.exam.yes': ['{name} aprueba el examen de {rival} y empieza a copiar {spell} {level}.'], 'trip.exam.no': ['{name} suspende el examen de {rival} y se vuelve sin {spell} {level}. Según {name}, preguntaron cosas que no entraban.'], 'trip.partial': ['{name} vuelve con {pages} páginas de {spell} {level}. El resto se perdió por el camino.'], 'trip.bandits': ['Unos bandidos han parado a {name} y se han llevado el pergamino. No sabían leer.', 'A {name} le han robado en el camino. Le dejaron las botas porque no eran del número.'],
  'letter.permit.yes': ['{rival} nos concede permiso de copia por medio año.'], 'letter.permit.no': ['{rival} nos niega el permiso de copia, con muy buena letra.'], 'letter.vote.yes': ['{rival} nos promete su voto por escrito.'], 'letter.vote.no': ['{rival} no votará por nosotros. Nos desean suerte.'], 'letter.gift.yes': ['{rival} agradece el regalo y pregunta qué queremos a cambio.'],
  'world.closed': ['Cierra {rival}. En la puerta han puesto que vuelven enseguida.'], 'world.founded': ['Abre una escuela nueva: {rival}.'], 'world.fair': ['Hay feria en la ciudad y se paga más por {product}.'],
  'office.vacant': ['El cargo de Magíster queda vacante. Varias escuelas ya han mandado hacer carteles.'], 'office.elected': ['Nuevo Magíster: {rival}, con {votes} de {total} votos.'], 'office.won': ['Nuestro Archimago es Magíster de la región, con {votes} de {total} votos. Desde hoy come por dos.'], 'office.orphan': ['Sin Archimago no podemos conservar el cargo de Magíster, que queda vacante.'], 'office.deposed': ['Nos han retirado el cargo de Magíster. Vinieron seis a traer el aviso, por si acaso.'], 'office.resigned': ['Nuestro Archimago renuncia a ser Magíster. Ha alegado la espalda.'], 'office.visit': ['El Magíster, de {rival}, se aloja aquí unos días. Sube el maná de todos y baja la despensa.'], 'office.grant': ['Las arcas pagan una obra en {rival}. Le pondrán nuestro nombre a una puerta.'],
  'guards.left': ['Los centinelas se marchan porque no han cobrado.'], 'store.full': ['No cabía en el almacén: {qty} de {product}.'], 'store.spoiled': ['Se ha echado a perder: {qty} de {product}.'],
};
/** Cómo acabó cada suceso. */
const DECIDED: Record<string, string> = {
  'villageGrain.give': 'Se llevan 100 de cereal y prometen acordarse.', 'villageGrain.refuse': 'Se les dice que no. Este mes no pagarán tributo.',
  'plague.pay': 'Por 200 de oro, un hombre con un cubo acaba con el pulgón.', 'plague.lose': 'Se pierde parte de la cosecha.', 'plague.tonic': 'El tónico salva los bancales.',
  'fever.isolate': '{name} pasará cinco días a solas, con la comida en la puerta.', 'fever.risk': 'Se deja estar. A los dos días hay más gente tosiendo.',
  'escaped.search': 'La encuentran de madrugada, subida a un tejado.', 'escaped.abandon': 'No se la vuelve a ver.',
  'scholar.host': 'Se queda una noche. Alguien ha aprendido palabras nuevas, y no todas se pueden repetir.', 'scholar.refuse': 'Sigue su camino sin dejar de hablar.',
  'bandits.pay': 'Cobran 150 de oro y dan las gracias.', 'bandits.resist': 'Se cierra la puerta y se espera a que se cansen.',
  'lord.potions': 'Se le mandan cinco pociones de salud.', 'lord.pay': 'Se pagan 400 de oro para la causa.', 'lord.refuse': 'Se le dice que no. Pasaremos dos meses sin tributo.',
  'bookseller.buy': 'Se compra el original por 1500 de oro, manta incluida.', 'bookseller.refuse': 'Se marcha con la manta y el libro.', 'chest.leave': 'Se vuelve a poner la lápida en su sitio.',
};
const ROMAN = ['', 'I', 'II', 'III', 'IV'];
const low = (t: string) => t.charAt(0).toLowerCase() + t.slice(1);
/** Nombre y qué hace. */
export const UPGRADE: Record<string, [string, string]> = {
  doubleDesks: ['Atriles dobles', 'Un puesto más por nivel para copiar o restaurar. Los copistas comparten vela y, por desgracia, tos.'], newGlass: ['Vidrieras nuevas', 'Entra más luz y se copia un 20 % más rápido.'],
  bunks: ['Literas', 'Tres camas más por nivel. La de arriba se sortea.'], woolBeds: ['Colchones de lana', 'Todos recuperan 1 punto más de salud cada noche.'],
  bigOven: ['Horno grande', 'Se cocina un 30 % más.'], coldLarder: ['Despensa fría', 'La comida cocinada aguanta un 50 % más antes de estropearse.'],
  twinStill: ['Segundo alambique', 'Un destilador más por nivel.'], silkFilter: ['Filtro de seda', 'Las pociones salen con una estrella más, hasta cinco.'],
  ditch: ['Acequia', 'Un 15 % más en cada cosecha.'], greenhouse: ['Invernadero', 'Se puede sembrar y cosechar todo el año, también en invierno.'],
  cleanStraw: ['Paja limpia a diario', 'Las criaturas enferman la mitad.'], loft: ['Altillo', 'Sitio para ocho criaturas más por nivel.'],
  secondHealer: ['Segunda camilla', 'Pueden sanar dos magos a la vez.'], pharmacy: ['Botica', 'Los enfermos pierden la mitad de salud cada día.'],
  longBench: ['Banco largo', 'Un artesano más por nivel.'], goodTools: ['Herramientas de Milán', 'Se fabrica un 30 % más. Están contadas y el herrero lo sabe.'],
  cushions: ['Cojines', 'Quien medita gana un 10 % más de maná.'], hourglass: ['Reloj de cristal', 'Toda la escuela recupera un poco más de maná cada día, medite o no.'],
  twoPots: ['Dos calderos', 'Cualquier comida sienta bien: deja de importar qué plato le toca a cada tarea.'], readings: ['Lecturas en la cena', 'Todos ganan algo de Erudición cada noche. Hablar con la boca llena sigue prohibido.'],
  secondStone: ['Segunda muela', 'Un molinero más por nivel.'], sieve: ['Cedazo fino', 'Se muele un 30 % más.'],
  shelves: ['Estanterías', 'Caben un 40 % más de materiales.'], scales: ['Balanza buena', 'Se vende un 4 % más caro. Los mercaderes han pedido ver la balanza.'],
};
export const ORNAMENT: Record<string, string> = { lanterns: 'Faroles', roses: 'Rosales', banners: 'Estandartes', cypress: 'Cipreses', ivy: 'Hiedra', vane: 'Veleta dorada', statues: 'Grifos de piedra', garland: 'Guirnalda de luces', runes: 'Runas flotantes' };
export const ROOF: Record<string, string> = { slate: 'Azul pizarra', red: 'Rojo teja', plum: 'Ciruela', teal: 'Verde agua', moss: 'Verde musgo', gold: 'Ocre' };
type GoalLike = { target: number; goal?: string | number; id?: string; arg?: string | number };
/** Una meta en palabras. Sirve para el tablero y para la crónica. */
export const goalText = (g: GoalLike): string => {
  const n = g.target, a = String(g.arg ?? ''), many = (one: string, more: string) => (n === 1 ? one : `${n} ${more}`), [spell, level] = a.split(':');
  switch (g.goal ?? g.id) {
    case 'tasks': return 'Dar tarea a todos los magos';
    case 'make': return `Producir en casa ${n} de ${PRODUCT[a]!.toLowerCase()}`;
    case 'harvest': return `Cosechar ${many('un bancal', 'bancales')} del huerto`;
    case 'pantry': return `Tener comida para ${n} días`;
    case 'mana': return `Subir el maná medio a ${n}`;
    case 'healthy': return 'Curar a todos los enfermos';
    case 'visit': return 'Enviar a alguien de visita a otra escuela';
    case 'trade': return `Cerrar ${n} tratos con otras escuelas`;
    case 'build': case 'wonder': return `Construir: ${BUILDING[a]![0]}`;
    case 'raise': return `Llevar al nivel ${n}: ${BUILDING[a]![0]}`;
    case 'copy': return `Tener el grimorio ${SPELL[spell!]} ${ROMAN[Number(level)]}`;
    case 'herd': return `Reunir ${n} criaturas adultas: ${CREATURE[a]!.toLowerCase()}`;
    case 'friend': return `Llegar a ${n} de amistad con una escuela de la región`;
    case 'skill': return `Que alguien llegue a ${n} en ${SKILL[a as keyof typeof SKILL]}`;
    case 'improve': return `Tener ${many('un edificio con mejora', 'edificios con mejora')}`;
    case 'adorn': return `Tener ${many('un edificio adornado', 'edificios adornados')}`;
    case 'level': return `Subir la escuela al nivel ${n}`;
    case 'magister': return 'Ganar las elecciones a Magíster de la región';
    case 'enlighten': return 'Que un mago alcance la iluminación';
    case 'people': return `Ser ${n} en la escuela`;
    case 'books': return `Reunir ${n} grimorios`;
    case 'rare': return `Tener ${many(`un grimorio de nivel ${ROMAN[Number(a)]}`, `grimorios de nivel ${ROMAN[Number(a)]}`)}`;
    default: return 'Cumplir la meta';
  }
};
export const TERM = ['Para estos días', 'Para esta temporada', 'Para este año'];
export const prizeText = (product: string, qty: number) => `${PRODUCT[product]!.toLowerCase()} (${qty})`;
const gain = (n: number) => `Da ${n} de prestigio`;
export function line(e: ChronicleEntry): string {
  const [head, kind, option, failed] = e.key.split('.') as [string, string, string?, string?];
  const d: Record<string, string | number> = { ...e.data };
  if (d.product) d.product = PRODUCT[d.product]!.toLowerCase();
  if (d.building) d.building = BUILDING[d.building]![0];
  if (d.rivalKind) d.rival = rivalName(String(d.rivalKind), d.place!);
  if (head === 'creature') d.qty ??= 1;
  if (d.kind) d.kind = CREATURE[d.kind]!;
  if (d.spell) { d.spell = SPELL[d.spell]!; d.level = ROMAN[Number(d.level)]!; }
  if (d.skill) d.skill = APT[d.skill]!;
  if (d.upgrade) d.upgrade = low(UPGRADE[d.upgrade]![0]);
  if (d.ornament) d.ornament = low(ORNAMENT[d.ornament]!);
  if (d.goal) { const { prize, qty } = e.data; d.goal = low(goalText(e.data as { target: number })).replace(/\.$/, ''); return `Meta cumplida: ${d.goal}. ${gain(Number(e.data.prestige))}${prize ? ` y ${prizeText(String(prize), Number(qty))}` : ''}.`; }
  const fill = (t: string) => t.replace(/\{(\w+)\}/g, (_, k: string) => String(d[k] ?? 'Alguien'));
  if (head === 'event') {
    const ev = EVENT[kind]!;
    if (!option) return `${ev.title}. ${fill(ev.text)}`;
    if (kind === 'chest' && option === 'open') return fill(failed ? '{name} abre el baúl. Dentro solo había una trampa, que funcionaba.' : '{name} abre el baúl y saca un original de {spell} III, algo comido por una esquina.');
    return `${ev.title}. ${fill(DECIDED[`${kind}.${option}`]!)}`;
  }
  const turn = Math.floor(e.tick / 4) + String(d.name ?? '').length;
  if (e.key === 'mage.trait') return fill(HABIT[d.trait!]![0]);
  if (e.key === 'mage.aside') return fill(HABIT[d.trait!]![1]);
  const options = LINES[e.key] ?? [e.key], text = fill(options[turn % options.length]!);
  return d.origin ? `${text} ${ORIGIN[d.origin]}` : text;
}
/** Avisos del móvil. Lo malo aún no ha pasado: se avisa a tiempo de evitarlo. */
const ALERTS: Record<string, string> = { 'mage.death.illness': '{name} se muere si nadie hace nada.', 'mage.ill.critical': '{name} va a ponerse muy grave.', 'mage.starving': 'Pronto no habrá cena para todos.', 'creature.starved': 'Hay hambre en el criadero y va a haber muertes: {kind}.', 'creature.death.illness': 'Una criatura enferma va a morir: {kind}.', 'upkeep.unpaid': 'No habrá oro para el mantenimiento de este mes.' };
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
