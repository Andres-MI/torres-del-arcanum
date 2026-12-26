/** Textos en español. Tono: humor seco (GDD §2). No todas las frases llevan chiste: el que no aporta, sobra. */
import type { Area, ChronicleEntry, RivalKind, Specialty, Trip, GameState, Scene } from '../shared/types.ts';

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
export const TASK: Record<string, string> = { lead: 'Dirigir', manage: 'Administrar', meditate: 'Meditar', chop: 'Talar', fish: 'Pescar', gather: 'Recolectar', 'mine:stone': 'Picar piedra', 'mine:crystal': 'Sacar cristal', garden: 'Huerto', 'garden:hay': 'Segar heno', tend: 'Cuidar criaturas', 'grind:flour': 'Moler harina', 'grind:dust': 'Moler cristal', 'cook:bread': 'Hornear pan', 'cook:cheese': 'Hacer queso', 'distill:healthPotion': 'Destilar salud', 'distill:focusElixir': 'Destilar maná', 'distill:growthTonic': 'Destilar tónico', 'craft:parchment': 'Hacer pergamino', 'craft:ink': 'Hacer tinta', 'craft:flask': 'Soplar frascos', restore: 'Restaurar libros', heal: 'Sanar', stargaze: 'Leer los astros', necromancy: 'Dar trabajo a los difuntos', 'forge:rune': 'Grabar runas', 'summon:emberHen': 'Invocar gallina de brasa', 'summon:mistGoose': 'Invocar ganso de niebla', 'summon:mossGoat': 'Invocar cabra de musgo', 'summon:stoneOx': 'Invocar buey de piedra', 'summon:lunarMoth': 'Invocar polilla lunar', 'summon:singingToad': 'Invocar sapo cantor', 'summon:firefly': 'Invocar luciérnaga mayor', 'summon:griffin': 'Invocar grifo', 'distill:beastSalve': 'Destilar ungüento', 'distill:vigilWater': 'Destilar agua de vigilia', 'weave:robe': 'Tejer túnicas', teach: 'Dar clase', learn: 'Aprender' };
export const PRODUCT: Record<string, string> = { wood: 'Madera', stone: 'Piedra', iron: 'Hierro', water: 'Agua', crystal: 'Cristal arcano', dust: 'Polvo de cristal', hide: 'Piel', wool: 'Lana', parchment: 'Pergamino', ink: 'Tinta arcana', quill: 'Pluma', flask: 'Frasco', salt: 'Sal', galls: 'Agallas', hay: 'Heno', moss: 'Musgo de cueva', herbs: 'Hierbas mágicas', mandrake: 'Mandrágora', moonflower: 'Flor de luna', cereal: 'Cereal', seeds: 'Semillas', flour: 'Harina', bread: 'Pan', meat: 'Carne', fish: 'Pescado', fruit: 'Fruta', vegetable: 'Verdura', mushroom: 'Setas', legume: 'Legumbre', milk: 'Leche', eggs: 'Huevos', honey: 'Miel', cheese: 'Queso', healthPotion: 'Poción de salud', focusElixir: 'Elixir de maná', growthTonic: 'Tónico de crecimiento', rune: 'Runa grabada', silk: 'Seda lunar', mucus: 'Mucosidad de sapo', fineQuill: 'Pluma de grifo', robe: 'Túnica', beastSalve: 'Ungüento de bestias', vigilWater: 'Agua de vigilia' };
export const FOOD: Record<string, string> = { porridge: 'gachas', bread: 'pan', meat: 'carne', fish: 'pescado', fruit: 'fruta', vegetable: 'verdura', legume: 'legumbre', cheese: 'queso', eggs: 'huevos' };
/** Variantes raras del criadero. */
export const RARE: Record<string, string> = { emberHen: 'Gallina de brasa azul', mistGoose: 'Ganso de niebla negro', mossGoat: 'Cabra de musgo albina', stoneOx: 'Buey de mármol', lunarMoth: 'Polilla de eclipse', singingToad: 'Sapo barítono', firefly: 'Luciérnaga verde', griffin: 'Grifo blanco' };
/** Series del libro de la escuela: nombre, de qué va y qué se gana al completarla. */
export const SERIES: Record<string, [string, string, string]> = {
  deeds: ['Hitos', 'Lo que se cuenta en las cenas cuando hay invitados.', 'La escuela suma 0,1 meditaciones al día para todos.'],
  library: ['Biblioteca', 'Todos los grimorios que existen. Si uno se estropea, aquí sigue constando que lo tuvimos.', 'Se copia un 5 % más deprisa.'],
  beasts: ['Bestiario', 'Una de cada especie, comprada, criada o invocada.', 'Las criaturas dan un 5 % más.'],
  rare: ['Rarezas', 'Solo salen de una cría o de una invocación. Un adulto raro en el criadero multiplica por diez la probabilidad en su especie.', 'Cuatro puntos más de encanto para la escuela.'],
  finds: ['Bosque y huerto', 'Lo que se ha recogido con las manos propias, o con las de un aprendiz.', 'Se recolecta un 5 % más.'],
  recipes: ['Recetario', 'Cada poción hecha en casa, y cada una con cinco estrellas.', 'Se destila un 5 % más.'],
  works: ['Obras', 'Los edificios que no estaban cuando llegamos.', 'Los edificios cuestan un 10 % menos de mantener.'],
  feasts: ['Fiestas', 'Las fechas señaladas que hemos celebrado de alguna manera.', 'Tres puntos más de encanto para la escuela.'],
  world: ['Mundo', 'Las regiones donde ha estado alguien de la escuela.', 'Se vende un 2 % más caro.'],
};
/** Hitos: nombre, cómo se consigue y qué se escribe en el libro. */
export const DEED: Record<string, [string, string, string]> = {
  harvest: ['Primera cosecha', 'Cosecha un bancal del huerto.', 'Salió más de lo que cabía en los cestos.'],
  year: ['Un año en pie', 'Llega al segundo año.', 'La peña sigue donde estaba y la escuela, encima.'],
  decade: ['Diez años', 'Llega al undécimo año.', 'Ya hay quien dice que antes se comía mejor.'],
  people10: ['Mesa larga', 'Reúne a diez personas en la escuela.', 'Hubo que juntar dos mesas de distinta altura.'],
  people20: ['Dos turnos de cena', 'Reúne a veinte personas en la escuela.', 'El segundo turno se queja de lo que deja el primero.'],
  people30: ['Nadie se sabe todos los nombres', 'Reúne a treinta personas en la escuela.', 'Se ha saludado a un mercader creyendo que era de la casa.'],
  level2: ['Con cierto nombre', 'Sube la escuela al nivel 2.', 'En la aldea ya no nos llaman «los de arriba».'],
  level3: ['Escuela de renombre', 'Sube la escuela al nivel 3.', 'Han venido a vernos desde otra región, y no se habían perdido.'],
  level4: ['Entre las grandes', 'Sube la escuela al nivel 4.', 'Los rivales han dejado de mandar recuerdos.'],
  gold: ['El arca llena', 'Reúne 50.000 de oro.', 'La tapa no cerraba y se sentaron dos aprendices encima.'],
  trades: ['Buenos vecinos', 'Cierra 25 tratos con otras escuelas.', 'Una de ellas ya fía.'],
  goals: ['Palabra cumplida', 'Cumple 25 metas.', 'El tablón está lleno de agujeros de clavo.'],
  steward: ['Alguien lleva las llaves', 'Nombra a un mayordomo.', 'Faltaba la de la despensa. Apareció en la despensa.'],
  promoted: ['Ya no es aprendiz', 'Que un aprendiz llegue a mago.', 'Pidió que dejaran de mandarle a por agua. Se está estudiando.'],
  enlightened: ['La primera iluminación', 'Que un mago alcance la iluminación.', 'Pasó en mitad de la sopa.'],
  enlightened5: ['Cinco iluminados', 'Que cinco magos alcancen la iluminación.', 'Se ahorra mucho en velas.'],
  master: ['Maestría', 'Que alguien llegue a 95 en una habilidad.', 'Ahora corrige a los libros.'],
  elder: ['Ochenta años', 'Que un mago cumpla ochenta.', 'Dijo unas palabras. Fueron muchas.'],
  orders: ['Las cuatro especialidades', 'Ten a la vez nigromante, astrólogo, invocador y runista.', 'Se sientan cada uno en una esquina.'],
  magister: ['Magíster de la región', 'Gana las elecciones a Magíster.', 'El discurso duró menos que el recuento.'],
  successor: ['La torre cambia de manos', 'Que otro mago suceda al Archimago.', 'Lo primero que hizo fue contar los escalones.'],
  original: ['Un original en casa', 'Consigue un original del librero o del baúl de la cripta.', 'Se guarda bajo llave y se enseña demasiado.'],
  exam: ['Examen aprobado', 'Aprueba el examen de otra escuela para copiar un grimorio de nivel IV.', 'Preguntaron lo único que no se había repasado.'],
  finery: ['Casa arreglada', 'Pon adornos en diez edificios.', 'Los aldeanos suben los domingos a mirar.'],
  odd: ['Eso no era', 'Que del círculo salga lo que no se había llamado.', 'Cerró la puerta al irse.'],
  mushrooms: ['Las setas de aquel día', 'Que a alguien le sienten mal las setas.', 'La cocinera sostiene que estaban buenas.'],
};
/** Asuntos del mayordomo y cuánta gente dedica a cada uno. */
export const AREA: Record<Area, [string, string]> = { food: ['Comida', 'Huerto, pesca, pan y molino.'], materials: ['Materiales', 'Madera, piedra y algo de cristal.'], books: ['Libros', 'Sigue los grimorios empezados y restaura los viejos.'], crafts: ['Talleres', 'Pociones, túnicas, pergamino, tinta y frascos, con lo que haya en el almacén.'], forest: ['Bosque', 'Recolectar, menos en invierno.'], study: ['Aula', 'Aprendices que estudian y quien les enseñe.'] };
export const STEWARD = ['Mayordomo', 'Mayordoma'];
export const WEIGHT = ['Nada', 'Poco', 'Normal', 'Mucho'];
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
/** Carta de bienvenida: enseña lo básico, un paso cada vez. */
export const LETTER: { title: string; text: string[]; done?: string }[] = [
  { title: 'Bienvenida a la escuela', text: ['Me alegra que por fin haya llegado alguien. Te escribo deprisa, porque el carro me espera abajo, pero no quería irme sin contarte cómo funciona esta casa.', 'Lo que ves en el plano es todo lo que tenemos. Si tocas un edificio verás quién está dentro y qué está haciendo, y las parcelas vacías esperan a que decidas qué levantar en ellas. Curiosea lo que quieras, que no se rompe nada.'] },
  { title: 'Dales algo que hacer', text: ['Los magos son buena gente, pero si nadie les dice nada se pasan el día mirando por la ventana. El día se reparte en cuatro partes (Alba, Cénit, Ocaso y Vigilia), y en cada una pueden hacer una cosa distinta.', 'Toca una de las casillas vacías de cada mago y elige una tarea. Junto a cada una aparece la habilidad que pide, así que dale la leña a quien tenga Vigor y deja los libros a quien tenga Don arcano. Por quien lleva el sombrero de Archimago no te preocupes, que ya viene con el día organizado.'], done: 'Así me gusta. Ya hay ruido en los pasillos, y eso siempre es buena señal.' },
  { title: 'Déjales tiempo para meditar', text: ['Este es el error que cometí yo, y por eso te lo cuento. La magia sale del maná, y el maná se recupera meditando. Quien trabaja todo el día acaba agotado, rinde la mitad y un buen día hace la maleta.', 'Con dos meditaciones al día se mantienen, y con tres van a más. Lo más cómodo es que trabajen por la mañana y mediten por la tarde. Si quieres, lo dejo puesto en las casillas que tengan libres.'], done: 'Perfecto. Con este ritmo aguantarán bien, y tú también.' },
  { title: 'La despensa', text: ['Os dejo comida para un mes, que parece mucho hasta que ves cenar a un aprendiz. En Almacén tienes lo que hay guardado, y también puedes comprar lo que falte y vender lo que sobre.', 'Para no depender del mercado, manda a alguien a pescar o a recolectar, y siembra el huerto en cuanto llegue la primavera. Cada cual tiene sus gustos según el trabajo que hace, pero con la despensa llena nadie se queja demasiado.'] },
  { title: 'La primera obra', text: ['Tienes {gold} monedas de oro, y lo mejor que puedes hacer con ellas es construir. {advice}', 'Elige el edificio en Obras y luego toca en el plano la parcela donde lo quieras. Piénsalo con calma, pero no guardes el oro para siempre, porque una obra tarda semanas y cuanto antes empiece, mejor.'], done: 'Ya se oyen los martillos. A partir de aquí la escuela empieza a ser tuya.' },
  { title: 'Y ahora, sin prisa', text: ['Lo último es lo más importante: la escuela sigue viva cuando cierras el juego. Un día de aquí dura dos horas de tu reloj, así que basta con pasarse un par de veces al día. Al volver, la crónica te contará lo que ha pasado mientras no estabas.', 'Si vas a faltar mucho tiempo, nombra a un mayordomo en Magos y se ocupará de que nadie se quede sin cenar. Y cuando no sepas por dónde seguir, mira las metas que hay debajo del plano.', 'Cuida bien de todos. Son más listos de lo que parecen, aunque algunos lo disimulen de maravilla.'] },
];
/** Qué construir primero, según con qué se empieza. */
export const ADVICE: Record<string, string> = {
  library: 'Yo empezaría por una biblioteca, porque los grimorios que se copian en ella son lo que hace crecer a una escuela de magia.',
  workshop: 'Como ya tienes biblioteca, yo empezaría por un taller, que es donde se hacen el pergamino y la tinta que se gastan al copiar.' };
/** Escenas, por rasgo: qué se echa de menos, qué hizo al iluminarse y su primera orden al frente de la escuela. */
export const MOMENT: Record<string, [string, string, string]> = {
  earlyBird: ['Desde entonces el gallo canta solo y el patio amanece sin barrer.', 'Pasó antes del Alba, así que no había nadie despierto para verlo.', 'Su primera orden ha sido adelantar la campana. La segunda, esconder la campana para que no la escondan otros.'],
  nightOwl: ['En la biblioteca sobran velas y nadie se alegra.', 'Ocurrió de madrugada, y solo se enteró la lechuza.', 'Ha convocado la primera reunión a medianoche. Han ido tres personas y una dormía.'],
  glutton: ['La cocinera sigue haciendo dos raciones de más. Dice que es por costumbre.', 'Dejó la cena a medias y por eso supimos que pasaba algo.', 'Lo primero que ha inspeccionado es la despensa. Ha tardado toda la tarde y no ha dejado informe.'],
  ironStomach: ['Hubo que tirar un queso. Antes nunca hacía falta.', 'Hay quien lo achaca a las setas, pero las había comido toda la mesa.', 'Ha probado las gachas y no ve motivo para cambiarlas. Se le ha rogado que lo piense.'],
  quiet: ['El comedor está igual de callado que antes y, sin embargo, se nota.', 'No dijo nada. Lo dejó apuntado en un papel, debajo de la sal.', 'Su discurso duró una frase. Se ha pedido que conste como el mejor que se recuerda.'],
  clumsy: ['Los gansos han pasado dos días mirando la puerta del criadero, sin nadie a quien perseguir.', 'Tropezó con el cubo del pasillo y, según cuenta, ya no llegó a caer del todo.', 'Ha pedido que el criadero lo visite otra persona en su nombre.'],
  beastFriend: ['Hay una gallina que todavía duerme delante de su cuarto.', 'Esa noche las criaturas se quedaron en silencio, y luego comieron el doble.', 'Ha subido a la torre con sus libros, una silla y una gallina.'],
  wanderer: ['Sus botas siguen en la entrada, con barro de tres pueblos.', 'Le vino en mitad de un paseo. Terminó el paseo.', 'La primera audiencia la ha dado andando. Hay quien se ha quedado en la segunda cuesta.'],
  gloomy: ['Llovió, y a más de uno le pareció que lo había dejado encargado.', 'Dijo que era de esperar y que seguramente no duraría. Dura.', 'Ha empezado advirtiendo de que esto acabará mal. La escuela lo ha encontrado tranquilizador.'],
  curious: ['En sus bolsillos había dos tornillos del reloj de sol, un diente de tejón y una lista de preguntas.', 'Le preguntamos cómo es. Contestó con otras cuatro preguntas.', 'Ha pedido las llaves de todas las puertas, incluidas las tres que nadie sabía que existían.'],
  steadyHand: ['Dejó una página a medio copiar. La última línea está tan recta como la primera.', 'No derramó ni una gota de lo que tenía en la mano.', 'Ha firmado los papeles de tres años en una mañana. Las firmas son idénticas.'],
  hardy: ['Costó creerlo. La viga del patio había salido peor parada.', 'Se levantó, partió la leña que quedaba y entonces lo contó.', 'Ha subido el escritorio a la torre sin ayuda. Estaba dentro el tintero, abierto.'],
  sickly: ['Tenía dicho que no era nada. Era lo único que decía siempre.', 'Se fue a la enfermería a preguntar si aquello era grave.', 'Ha mandado poner una cama en el despacho y un jarabe en cada piso.'],
  greenThumb: ['Las calabazas del patio han dado fruto fuera de temporada. No se han tocado.', 'En el cuarto ha florecido el perchero.', 'Ha puesto macetas en toda la escalera. Se sube peor, pero huele mejor.'],
  lazy: ['Su banco favorito tiene sol a media mañana. Ahora nos turnamos.', 'Dice que el secreto era no levantarse.', 'Ha declarado que dirigir consiste en no estorbar, y se ha echado la siesta para dar ejemplo.'],
  chilly: ['Han aparecido once mantas en su cuarto. Seis eran de otros y se han dejado donde estaban.', 'Aquella noche se quitó la manta. Fue la primera señal.', 'La torre tiene ahora tres braseros. Las cartas llegan calientes.'],
  charmer: ['Han subido de la aldea más personas de las que cabían, y cada una decía ser la única que venía por amistad.', 'Se ha corrido la voz y hay cola en la puerta. Dos traen flores.', 'El recaudador ha venido a presentar sus respetos y ha olvidado de nuevo a qué venía.'],
  loner: ['Pidió poca gente. Fuimos todos, pero nos pusimos lejos unos de otros.', 'Tardamos dos días en saberlo, porque no le pareció asunto nuestro.', 'Ha colgado un horario de visitas. Está en blanco.'],
  chatterbox: ['Quedó una historia a medias. Hay tres versiones del final y ninguna convence.', 'Estuvo una hora sin hablar. Varias personas fueron a buscar a un sanador.', 'El discurso empezó a la hora de comer y se cenó escuchándolo.'],
  goodFellow: ['Al vaciar su cuarto salieron cosas prestadas a media escuela. Todas las había prestado.', 'Pidió que no se hiciera fiesta y que repartiéramos su cena.', 'Ha empezado por preguntar a cada cual cómo está. Hay quien no sabía qué contestar.'],
};
/** Lo que deja alguien según lo que mejor hacía. */
const LEFT: Record<string, string> = { vigor: 'Media leña del cobertizo la había partido con sus manos.', dexterity: 'Quedan sus arreglos por toda la casa, y ninguno se ha soltado.', talent: 'Lo que se le daba bien era la magia, y procuraba que no se notara mucho.', erudition: 'Dejó anotaciones en los márgenes de casi todos los libros, algunas con insultos al autor.', presence: 'Cuando entraba en una sala la gente bajaba la voz.', scripts: 'Sabía despedirse en más lenguas que nadie en la escuela.' };
/** El relato de una escena, en frases cortas. */
export function sceneText(x: Scene, name: string): string[] {
  const short = name.split(' de ')[0]!, [missed, lit, order] = MOMENT[x.trait]!, book = x.book && `${SPELL[x.book.split(':')[0]!]} ${ROMAN[Number(x.book.split(':')[1])]}`;
  const time = x.founder ? 'estaba aquí desde el primer día' : x.years < 1 ? 'llevaba menos de un año con nosotros' : `llevaba ${x.years === 1 ? 'un año' : `${x.years} años`} en la escuela`;
  if (x.kind === 'death') return [`${short} ${time}${x.rank === 'archmage' ? ' y dirigía la escuela' : ''}. ${missed}`, book ? (x.books === 1 ? `Nos deja un grimorio copiado de su mano: ${book}.` : `Nos deja ${x.books} grimorios copiados de su mano. El último fue ${book}.`) : LEFT[x.skill]!, ...(x.enlightened ? ['Había alcanzado la iluminación, y eso la escuela lo conserva en su cuenta de puntos.'] : [])];
  if (x.kind === 'light') return [`${short} ${time}. ${x.task ? `Ese día tenía por tarea ${low(taskName(x.task))}, y la terminó.` : 'Ese día no tenía ninguna tarea, por si alguien busca el método.'}`, lit, x.lit === 1 ? 'Es la primera persona iluminada de la casa. Con ella medita mejor toda la escuela.' : `Ya van ${x.lit} en la historia de la escuela.`];
  return [`${short} ${time}. ${x.before ? `Ocupa el sitio de ${x.before}, cuyo nombre sigue en la puerta.` : 'El nombre de la puerta sigue siendo el anterior.'}`, order, x.people === 1 ? 'De momento no tiene a nadie a quien mandar.' : `Tiene ${x.people - 1} ${x.people === 2 ? 'persona' : 'personas'} a su cargo.`];
}
/** Fechas señaladas: nombre, de qué va y maneras de celebrarla (nombre, qué se gana y qué queda en la crónica). */
export const FEAST: Record<string, { title: string; text: string; options: Record<string, [string, string, string]> }> = {
  carnival: { title: 'Carnaval', text: 'Al día siguiente empieza la Cuaresma, así que se come lo que quede. En la aldea ya ensayan cómo pintarse la cara.', options: {
    meal: ['Comilona', '8 de maná para cada uno.', 'En Carnaval se acaba la carne. A medianoche queda un hueso y dos personas con derecho a él.'],
    masks: ['Baile de máscaras', 'Las escuelas de la región nos miran mejor (5 de aprecio).', 'Al baile de máscaras vienen todas las escuelas vecinas. Con la cara tapada nos llevamos bastante bien.'] } },
  easter: { title: 'Pascua', text: 'Con ella se acaba la Cuaresma. En la cocina hay quien lleva la cuenta desde el primer día.', options: {
    meal: ['Desayuno de huevos', '15 de salud y 4 de maná para cada uno.', 'Se desayunan huevos por Pascua, de tres en tres y sin hablar.'],
    doors: ['Enseñar la escuela a la aldea', 'Entra un aprendiz nuevo. Pide una cama libre.', 'La aldea sube a ver la escuela. Al cerrar sobra una persona: {name} dice que se queda a aprender.'] } },
  midsummer: { title: 'Noche de San Juan', text: 'La noche más corta del año. Las hierbas valen más y la gente salta por encima del fuego, cosa que el resto del año no hace.', options: {
    fire: ['Encender la hoguera', '10 de maná para cada uno. Alguien se chamusca (5 de salud).', 'Arde la hoguera de San Juan. {name} ha saltado tarde y huele a pelo quemado.'],
    herbs: ['Salir a por hierbas', '3 hierbas por persona y alguna mandrágora o flor de luna. Cuesta 6 de maná.', 'Se vuelve al amanecer con {herbs} de hierbas y {qty} de {product}. Nadie ha dormido.'] } },
  stars: { title: 'Lágrimas de San Lorenzo', text: 'En estas noches caen estrellas. No se ha encontrado ninguna en el suelo, y se ha buscado.', options: {
    watch: ['Subir todos al tejado', '1 de Erudición para cada uno, 2 con observatorio. Cuesta 3 de maná.', 'Se pasan la noche en el tejado apuntando estrellas. Las cuentas no coinciden, pero algo se aprende.'],
    wish: ['Pedir calma', 'La escuela suma 0,25 meditaciones al día para todos durante 28 días.', 'Se quema cristal en el patio y se pide un mes tranquilo.'] } },
  vintage: { title: 'Vendimia', text: 'Faltan manos en las viñas de la aldea. Pagan por jornal y se puede comer uva mientras no se note.', options: {
    pick: ['Ir todos a vendimiar', '40 de oro y 6 de fruta por persona, y 1 de Vigor. Cuesta 5 de maná.', 'Se vuelve de vendimiar con {gold} de oro, {fruit} de fruta y la espalda doblada.'],
    oxen: ['Prestar los bueyes', '60 de oro por cada buey de piedra adulto, hasta ocho. Pide tener alguno.', 'Los bueyes de piedra han tirado de los carros de uva y han traído {gold} de oro.'] } },
  fair: { title: 'Feria de San Miguel', text: 'Una semana de feria en la ciudad. Este año se busca {product}, que se pagará un 50 % más.', options: {
    stall: ['Poner un puesto', 'Todo se vende un 15 % más caro durante la semana de feria.', 'Se abre un puesto en la feria. El de al lado vende campanas y las prueba.'],
    contest: ['Presentar una criatura', 'Va la mejor cuidada. Primer premio: 5 de prestigio y 500 de oro. Las rarezas puntúan más.', ''] } },
  souls: { title: 'Día de Difuntos', text: 'Se llevan velas al cementerio. Hay costumbre de saludar a los que están y prudencia de no esperar respuesta.', options: {
    vigil: ['Velar en el cementerio', 'De 4 a 12 de maná para cada uno, según las tumbas que haya.', ''],
    ask: ['Preguntarles algo', '2 de Erudición para cada uno. Cuesta 6 de maná. Pide nigromante y alguna tumba.', '{name} contesta a todo desde su tumba. Quería saber quién se quedó con su habitación.'] } },
  christmas: { title: 'Navidad', text: 'Alguien ha colgado muérdago en la torre, a una altura que obliga a preguntar cómo.', options: {
    dinner: ['Cena de Navidad', '10 de maná y 10 de salud para cada uno.', 'Cena de Navidad. Se canta en cuatro idiomas a la vez, y la canción tampoco era la misma.'],
    village: ['Repartir grano en la aldea', 'La aldea paga el doble de tributo durante 28 días.', 'Se reparten 150 de cereal en la aldea. Al día siguiente devuelven los sacos, lavados.'] } },
};
/** Ventaja pasajera que deja una fiesta. */
export const FAVOR: Record<string, string> = { calm: 'La escuela suma 0,25 meditaciones al día', tithe: 'La aldea paga el doble de tributo', sell: 'Todo se vende un 15 % más caro' };
const CONTEST = ['Primer premio de la feria para nuestra criatura ({kind}): {prestige} de prestigio y {gold} de oro. Se ha comido la cinta.', 'Segundo premio en la feria ({kind}): {prestige} de prestigio y {gold} de oro. El jurado había desayunado con el dueño de la primera.', 'Nuestra criatura ({kind}) no gana nada en la feria. Tampoco parece que le importe.'];
export const ERROR: Record<string, string> = { 'no-feast': 'Ahora no hay ninguna fiesta cerca.', 'feast-chosen': 'Ya está decidido.', 'feast-needs': 'Falta algo para celebrarlo así.', 'no-steward': 'No hay mayordomo.', 'too-many-hands': 'No puede llevar a tantos magos.', 'steward-only': 'Eso solo lo hace el mayordomo.', 'cannot-afford': 'No hay oro o materiales suficientes.', 'no-room': 'No cabe en el almacén.', 'needs-architecture-1': 'Hace falta el grimorio Arquitectura arcana I.', 'needs-architecture-2': 'Hace falta el grimorio Arquitectura arcana II.', 'max-level': 'Ya está al nivel máximo.', 'already-building': 'Ya hay una obra en marcha.', 'missing-building': 'Falta el edificio.', 'needs-specialist': 'Ahí solo trabaja un especialista.', 'already-specialist': 'Ya tiene una especialidad.', 'low-skill': 'Todavía no tiene habilidad suficiente.', 'not-for-apprentices': 'Los aprendices no pueden hacer eso.', 'archmage-only': 'Solo dirige el Archimago.', 'archmage-cannot-copy': 'El Archimago no copia.', 'not-enough': 'No hay suficiente.', 'no-pen-room': 'No hay sitio para más criaturas.', 'needs-site': 'Elige una parcela en el plano.', 'site-taken': 'Esa parcela ya está ocupada.', away: 'Está de viaje.', 'only-mages-travel': 'Solo viajan los magos.', ill: 'Está enfermo.', 'no-griffin': 'No hay ningún grifo libre.', 'no-permit': 'Falta el permiso de esa escuela.', 'needs-friends': 'Para un nivel IV piden una amistad de 70.', 'have-book': 'Ese grimorio ya está en la biblioteca.', 'already-copying': 'Ya hay alguien copiándolo.', 'needs-previous': 'Primero hace falta el nivel anterior.', 'letter-pending': 'Ya hay una carta de camino.', 'have-permit': 'El permiso sigue en vigor.', 'no-election': 'Ahora no hay elecciones, o no te presentas.', 'not-candidate': 'Solo se presentan las escuelas con más puntos.', 'not-magister': 'No tienes el cargo.', 'empty-treasury': 'No hay bastante en las arcas.', 'plot-busy': 'El bancal está ocupado.', 'have-upgrade': 'Eso ya está puesto.', 'low-prestige': 'La escuela todavía no tiene prestigio para eso.', 'swap-later': 'Esa meta se cambió hace poco.', 'bad-argument': 'Esa orden no es válida.' };

/** Pasado de cada mago: lo que cuenta al llegar. */
export const ORIGIN: Record<string, string> = {
  mill: 'Se crió en un molino y todavía habla a gritos.',
  quarry: 'Picaba piedra para una catedral que sigue sin tejado.',
  smithy: 'Tiraba del fuelle en una herrería.',
  ferry: 'Pasaba gente en barca de una orilla a otra, a fuerza de remo.',
  charcoal: 'Viene de una familia de carboneros. Hay cuellos de camisa que no se aclaran nunca.',
  porter: 'Cargaba sacos en un mercado y aún calcula a ojo lo que pesa la gente.',
  plough: 'Araba tierras de otro con un buey que también era de otro.',
  digger: 'Cavaba pozos. Lo dejó cuando uno salió seco a cuarenta varas.',
  salt: 'Rompía sal en una salina y no se ha vuelto a quejar de la comida sosa.',
  walls: 'Pasó cuatro años guardando un castillo que nadie quiso atacar.',
  whale: 'Salía a por ballenas. En siete años vio dos, y una venía a por el barco.',
  butcher: 'Despiezaba reses en la plaza los días de mercado.',
  shepherd: 'Guardaba cabras en la montaña. Perdió una en nueve años y aún pregunta por ella.',
  juggler: 'Hacía juegos de manos en las ferias, hasta que alguien contó las monedas.',
  bakery: 'Trabajó en una panadería y conserva las quemaduras.',
  ribbon: 'Tejía cintas en el telar de su abuela.',
  nets: 'Remendaba redes en la playa.',
  bees: 'Cuidaba las colmenas de su tía y sabe moverse despacio.',
  glass: 'Soplaba vidrio en un taller hasta que se vino abajo el horno.',
  saddler: 'Cosía sillas de montar para gente que tardaba en pagar.',
  candles: 'Hacía velas de sebo. La cera solo la tocaba en fiestas.',
  snares: 'Ponía lazos para conejos en el monte de un señor que no lo sabía.',
  lutes: 'Construía laúdes. El último lo cambió por unas botas.',
  mint: 'Acuñaba moneda en una ceca. Al salir, cada tarde, le miraban hasta los zapatos.',
  well: 'En su pueblo el pozo se heló en agosto. Hubo una reunión y le pidieron que se marchara.',
  belfry: 'Dormía en un campanario donde la campana sonaba sola.',
  witch: 'Aprendió tres inviernos con una bruja. No se escriben.',
  eclipse: 'Nació durante un eclipse y la comadrona cobró el doble.',
  siblings: 'Tiene seis hermanos mayores, y ninguno quería dormir en su cuarto.',
  dreams: 'Hablaba en sueños y acertaba el tiempo del día siguiente.',
  rain: 'Cobraba por traer la lluvia. Dos pueblos quisieron que devolviera el dinero y otro, que parase.',
  dowser: 'Encontraba agua con una vara de avellano.',
  ruins: 'Creció junto a unas ruinas donde las ovejas no querían pastar.',
  amulets: 'Vendía amuletos por los caminos. Tardó en darse cuenta de que algunos funcionaban.',
  hermit: 'Le subía la comida a un ermitaño, que un día bajó a darle su libro.',
  mirror: 'Rompió un espejo con solo mirarlo. Hay tres testigos.',
  ledger: 'Llevaba las cuentas de un mercader de lana.',
  convent: 'Entró en un convento y salió a los dos meses, por la ventana.',
  barber: 'Ayudaba a un barbero que también sacaba muelas.',
  letters: 'Escribía cartas para quien no sabía escribir. Casi todas eran de amor o de deudas.',
  hospital: 'Fregaba suelos en un hospital y se quedaba a escuchar a los médicos.',
  binder: 'Cosía libros en un taller y los leía antes de entregarlos.',
  herbs: 'Molía hierbas para un boticario y aprendió cuáles no hay que probar.',
  stars: 'Apuntaba eclipses para un astrónomo casi ciego.',
  toledo: 'Barría en Toledo la sala donde traducían libros del árabe, cada día más despacio.',
  law: 'Estudiaba leyes en Bolonia hasta que se acabó el dinero de su padre.',
  keys: 'Guardaba la llave de una biblioteca con once libros.',
  tutor: 'Enseñaba a leer a los hijos de un mercader. Eran nueve.',
  crier: 'Pregonaba el pescado en el puerto.',
  noble: 'Viene de familia noble, de la rama que no heredó.',
  inn: 'Servía mesas en una posada y sabe mandar callar a un borracho.',
  steward: 'Llevaba una casa con más deudas que habitaciones.',
  preacher: 'Predicó en las plazas hasta que llovió tres domingos seguidos.',
  midwife: 'Ayudaba a la partera del pueblo, y allí mandaba la partera.',
  stage: 'Hacía de rey en una compañía de cómicos.',
  horses: 'Vendía caballos en las ferias. Algunos tenían los años que decía.',
  captain: 'Mandó una compañía de doce soldados. Volvieron los doce.',
  boundary: 'En su aldea le llevaban las disputas por las lindes.',
  eldest: 'Crió a cinco hermanos pequeños, y se cenaba a la hora.',
  toll: 'Cobraba el peaje de un puente. Una vez hizo pagar a un obispo.',
  turns: 'Repartía el agua de las acequias. Nadie estaba contento con su turno.',
  pilgrim: 'Ha hecho dos veces el camino de Santiago, la segunda por no preguntar.',
  ship: 'Pasó seis años en un barco genovés.',
  contracts: 'Traducía contratos entre mercaderes que no se fiaban el uno del otro.',
  port: 'Creció en un puerto y aprendió a contar en cuatro lenguas antes que a nadar.',
  envoy: 'Hizo de intérprete en una embajada. La guerra empezó igual.',
  caravan: 'Viajó hasta Damasco con una caravana de sal y pimienta.',
  twoTongues: 'Su madre y su padre hablaban lenguas distintas y discutían en las dos.',
  tombs: 'Copiaba por gusto las inscripciones de las tumbas viejas.',
  songs: 'Acompañó a un trovador y se sabe sus canciones, también las que no se cantan en público.',
  sagas: 'Se aprendió de memoria las sagas de su abuelo, con todos los muertos.',
  errands: 'Hacía recados para un monasterio con monjes de siete países.',
  furs: 'Compraba pieles río arriba, donde nadie entendía a nadie.',
  guard: 'Sirvió en Constantinopla, en la guardia del emperador, y volvió con acento.',
};
/** Pistas sobre lo que aprende deprisa. A veces engañan. */
export const HINT: Record<string, string[]> = {
  vigor: ['Subió el baúl a su cuarto sin pedir ayuda. El baúl era de otro.', 'Abre las puertas atrancadas sin notar que lo estaban.', 'Partió un poco de leña para entrar en calor y dejó hecha la del mes.', 'Cambió de sitio la mesa del comedor porque le daba el sol.', 'Trajo dos cubos de agua del río y no derramó nada.', 'Se quedó con el pomo de una puerta en la mano. Es el segundo.', 'Llegó a pie desde tres pueblos más allá y preguntó dónde dejaba el saco.', 'Ayudó a sacar un carro del barro. Los bueyes miraban.', 'Aprieta tanto los tapones que hay que pedirle que los abra.', 'Levantó el arcón de la entrada para barrer debajo.', 'Parte las nueces con los dedos y las reparte.', 'Bajó una estantería por la escalera con los libros puestos.'],
  dexterity: ['Contaba las ovejas de su vecino sin fallar una, y el vecino acabó mudándose.', 'Pela nueces con una mano mientras lee.', 'La primera noche arregló la cerradura de su cuarto. Nadie había dicho que estuviera rota.', 'Ató el fardo del burro con un nudo que nadie sabe deshacer.', 'Cazó una mosca al vuelo y la soltó fuera.', 'Se cosió la manga mientras le enseñaban el dormitorio.', 'Talla cucharas con los restos de la leña.', 'Sirvió la sopa a toda la mesa sin manchar el mantel.', 'Sacó un anillo del pozo con un hilo y un anzuelo.', 'Afiló los cuchillos de la cocina. Hubo dos cortes esa semana.', 'Hace pájaros doblando recortes de pergamino.', 'Cruzó el patio con seis huevos en las manos y llegaron los seis.'],
  talent: ['Las velas de su mesa duran más que las otras.', 'Los gatos se le quedan mirando un poco por encima de la cabeza.', 'Bajó a cenar con guantes la víspera de la nevada.', 'La lumbre de su cuarto prende a la primera, aunque la leña esté mojada.', 'Dice quién llama a la puerta antes de que llamen.', 'Su sombra llega un poco tarde.', 'Se le enfría la sopa más despacio que a los demás.', 'Encontró el dedal de la cocinera sin levantarse de la silla.', 'Cuando estornuda se apagan dos candiles.', 'Los cuervos del tejado cambian de ventana cuando cambia de cuarto.', 'Soñó con la gotera del desván dos noches antes de que la hubiera.', 'La tinta se le seca antes de soplar.'],
  erudition: ['Ha corregido una fecha en el cartel de la entrada.', 'Pregunta de dónde sale cada cosa y apunta quién se lo dijo.', 'En su pueblo había cuatro libros. Discute con los cuatro.', 'Ha ordenado los tarros de la despensa por fecha.', 'Corrigió la suma de un mercader, a favor del mercader.', 'Lleva un cuaderno para las preguntas y otro para las respuestas. El segundo está casi en blanco.', 'Se sabe el nombre de todas las hierbas del camino.', 'Se leyó las normas de la escuela y encontró dos que se contradicen.', 'Mide la sombra del patio todas las mañanas.', 'Trajo tres libros y una camisa.', 'Calculó cuántos escalones tiene la torre sin subirla.', 'Pide que le repitan las recetas con las cantidades.'],
  presence: ['Cuando se levanta de la mesa, se levantan los demás.', 'Vino en carro desde muy lejos y el carretero no quiso cobrar.', 'Se sentó por error en la silla del Archimago y nadie dijo nada.', 'Preguntó quién mandaba aquí y se hizo un silencio incómodo.', 'Puso paz entre dos vecinos que llevaban un año sin hablarse.', 'Cuando cuenta algo, la cocinera deja de remover.', 'Regateó en la posada hasta que le pagaron el desayuno.', 'Los perros se sientan cuando pasa.', 'Pidió silencio en el comedor y lo consiguió.', 'El correo le entrega a su nombre las cartas de toda la escuela.', 'El día que llegó ya le habían pedido consejo tres personas.', 'Repartió los sitios de la mesa sin que nadie se lo pidiera.'],
  scripts: ['Habla con cada mercader en la lengua del mercader.', 'Canta en un idioma y no sabe decir cuál es.', 'Lee los sellos de las cartas ajenas. Dice que es por practicar.', 'Lee de derecha a izquierda cuando tiene prisa.', 'Habla en sueños, en dos idiomas.', 'Apunta las palabras nuevas en la manga.', 'Sabe de qué pueblo es cada uno por cómo pide el pan.', 'Tradujo la inscripción de la fuente. Era una receta.', 'Imita el acento de cualquiera. A algunos no les ha hecho gracia.', 'Corrige la gramática de las cartas que llegan.', 'Escribe su nombre en cuatro alfabetos.', 'Entendió al buhonero, que llevaba años sin que nadie le entendiera.'],
  founder: ['Fundó la escuela con una herencia y dos baúles de libros.', 'Fundó la escuela después de discutir con los maestros de la suya.', 'Firmó el arriendo de la peña sin preguntar por qué era tan barato.', 'Puso la primera piedra de la torre, y dos dedos debajo.'],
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
/** Cómo se le descubre cada rasgo y costumbres suyas. */
export const HABIT: Record<string, [string[], string[]]> = {
  earlyBird: [['{name} lleva semanas levantándose antes que el gallo. Al gallo se le nota molesto.', '{name} propone reunirse al Alba y luego pregunta por qué no va nadie.'],
    ['{name} ha barrido el patio antes del Alba y ha despertado a todo el dormitorio.', 'Cuando sonó la campana, {name} ya volvía del río.', '{name} dio las buenas noches y todavía era de día.']],
  nightOwl: [['Ya sabemos quién gasta las velas de la biblioteca: {name} no se acuesta nunca.', 'La lechuza de la torre no hacía esos ruidos. Era {name}, que trabaja de noche.'],
    ['{name} ha desayunado a la hora de comer.', '{name} ha llegado a la clase del Alba con la capa del revés.', 'A medianoche había luz en un solo cuarto, el de {name}.']],
  glutton: [['Faltaban raciones en la cocina. {name} ha confesado con la boca llena.', 'La cocinera ha empezado a contar los panes. {name} ha empezado a comérselos antes de la cuenta.'],
    ['{name} ha preguntado si sobraba guiso. Quedaba para seis.', '{name} ha venido a la cocina a ayudar. Ha ayudado con el guiso.', 'Han puesto a {name} en la punta de la mesa, lejos de la olla.']],
  ironStomach: [['{name} se ha comido las gachas del martes. Era viernes y está perfectamente.', 'Toda la mesa pasó mala noche por las setas. {name} repitió.'],
    ['{name} se ha terminado un queso que íbamos a enterrar.', '{name} ha desayunado las sobras del cerdo. Del cubo del cerdo.', 'La leche se había cortado. {name} dice que así está mejor.']],
  quiet: [['{name} lleva tres días sin decir una palabra y asegura, por escrito, que está muy bien.', 'Hemos tardado en darnos cuenta de que {name} estaba en la sala. Llevaba allí toda la tarde.'],
    ['{name} se ha cambiado de mesa porque alguien masticaba.', '{name} ha contestado a una pregunta del jueves.', '{name} ha engrasado la bisagra del comedor sin que nadie se lo pidiera.']],
  clumsy: [['Una gallina ha perseguido a {name} por todo el patio. No es la primera vez.', '{name} entró a dar de comer a los gansos y salió por la ventana.'],
    ['{name} ha intentado acariciar a la cabra. La cabra no estaba de acuerdo.', 'Un ganso guarda el camino del huerto y solo deja pasar a los que no son {name}.', '{name} ha cerrado la puerta del criadero. Se había quedado dentro.']],
  beastFriend: [['Las criaturas siguen a {name} hasta la puerta del comedor.', 'El ganso que muerde a todo el mundo se ha dormido en las rodillas de {name}.'],
    ['{name} ha dejado su manta en el criadero y ha dormido con la capa.', '{name} habla con las cabras y espera a que terminen.', 'Hay una gallina en el cuarto de {name}. Los dos dicen que ha sido un momento.']],
  wanderer: [['{name} dijo que salía a estirar las piernas y volvió del pueblo de al lado.', 'Mandamos a {name} a la aldea y preguntó si se podía ir por el camino largo.'],
    ['{name} se ha comprado otras botas. Son las terceras este año.', '{name} ha dibujado un mapa del valle con todas las fuentes.', '{name} ha cenado de pie, mirando al camino.']],
  gloomy: [['{name} mira llover y escribe. Nadie ha querido leer lo que escribe.', 'Le contamos un chiste a {name}. Dijo que a su tío le pasó algo parecido y que lo enterraron en marzo.'],
    ['{name} ha dicho que mañana hará peor día.', '{name} ha regado las flores del cementerio y ha vuelto de mejor humor.', 'Hacía sol. {name} ha comentado que no durará.']],
  curious: [['{name} ha metido la mano en un hueco del muro para ver qué había. Había un tejón.', '{name} ha preguntado qué hay detrás de la puerta cerrada, y después qué había.'],
    ['{name} ha desmontado el reloj de sol.', '{name} ha probado la tinta. Dice que la negra es peor.', '{name} se ha subido al tejado para ver de dónde salía el humo. Salía de la chimenea.']],
  steadyHand: [['{name} ha escrito una línea recta de un palmo sin regla. La estamos enseñando a las visitas.', '{name} ha partido una vela en doce trozos iguales. Los hemos medido.'],
    ['{name} ha enhebrado una aguja a la primera, a oscuras.', '{name} ha servido trece copas al ras y no ha caído una gota.', '{name} ha dibujado un círculo a mano. El compás está algo ofendido.']],
  hardy: [['A {name} le cayó una viga en el pie. Hemos tenido que cambiar la viga.', 'Cayó granizo y {name} acabó de tender la ropa.'],
    ['{name} se ha bañado en el río. En enero lo hace igual.', '{name} se ha quitado una astilla con los dientes y ha seguido hablando.', '{name} ha dormido en el patio porque dentro hacía calor. Había escarcha.']],
  sickly: [['{name} ha pasado por la enfermería tantas veces que ya tiene taza propia.', '{name} nota el cambio de tiempo en una rodilla y el de estación en las dos.'],
    ['{name} ha estornudado al abrir un libro y se ha llevado el libro a la cama.', '{name} ha vuelto de la enfermería con un jarabe y otro para después del jarabe.', '{name} ha leído un tratado de medicina y cree tener los cuatro primeros capítulos.']],
  greenThumb: [['{name} plantó un hueso de cereza en una bota y ha salido un cerezo.', 'Tiramos una maceta seca y {name} la recogió. Ahora da sombra.'],
    ['{name} ha pedido un rincón del patio para sus calabazas.', '{name} ha estado media tarde quitando caracoles y dejándolos en el huerto del vecino.', 'Han brotado los mangos de las azadas que usa {name}.']],
  lazy: [['{name} ha pasado la tarde buscando la postura para empezar a trabajar.', '{name} conoce todos los bancos de la escuela y cuál tiene sol a cada hora.'],
    ['Han encontrado a {name} en la leñera, durmiendo sobre la leña sin partir.', '{name} ha inventado una forma de barrer sentándose.', '{name} ha ido a buscar la escoba. Fue ayer.']],
  chilly: [['{name} lleva tres túnicas puestas. Dos eran nuestras.', 'Buscábamos al gato de la cocina. Estaba debajo de {name}, o al revés.'],
    ['{name} ha arrimado su cama a la cocina.', '{name} ha asistido a la clase con una manta y un ladrillo caliente.', '{name} ha preguntado cuánto falta para el verano. Se lo hemos dicho y se ha vuelto a la cama.']],
  charmer: [['{name} bajó a la aldea por sal y volvió con sal, dos quesos y una invitación de boda.', 'El recaudador vino a cobrar a la escuela y se quedó a cenar con {name}. Se fue sin cobrar.'],
    ['La molinera ha preguntado por {name}. Es la tercera vez esta semana.', 'Ha llegado una carta perfumada para {name}. Y luego otra, con otra letra.', '{name} ha conseguido que el herrero sonría. Han venido a verlo de la aldea.']],
  loner: [['{name} cena en la escalera. Dice que en el comedor hay eco.', '{name} ha pedido el cuarto del fondo, el que no tiene ventana ni vecinos.'],
    ['{name} ha esperado a que se vaciara el patio para cruzarlo.', '{name} ha felicitado las fiestas a todos con una nota debajo de la puerta.', '{name} ha salido a buscar setas en cuanto ha visto llegar visita.']],
  chatterbox: [['{name} ha contado la misma historia a tres personas, y las tres estaban en la misma mesa.', '{name} acompañó a un mercader hasta la puerta. Tardaron dos horas en llegar.'],
    ['La tarde de copia ha cundido poco. {name} tenía noticias de su prima.', '{name} le ha contado su infancia al pregonero, que ha pedido un vaso de agua.', '{name} ha guardado un secreto desde el desayuno hasta la comida.']],
  goodFellow: [['Desde que llegó {name} hay menos discusiones en la mesa del fondo.', 'Había dos que no se hablaban y {name} los sentó juntos a pelar habas. Ya se hablan.'],
    ['{name} ha hecho la guardia de otro y no lo ha dicho.', '{name} ha remendado la capa de un compañero mientras dormía.', '{name} ha repartido su postre diciendo que no le gustaba. Le gusta.']],
};
const APT: Record<string, string> = { vigor: 'el trabajo de fuerza', dexterity: 'todo lo que se hace con las manos', talent: 'la magia', erudition: 'el estudio', presence: 'mandar', scripts: 'aprender idiomas' };

export const LINES: Record<string, string[]> = {
  'school.founded': ['Se funda {school}. A la ceremonia asisten los cinco magos de la casa y una cabra que pasaba por allí y se quedó hasta el final.'],
  'school.up': ['La escuela alcanza el nivel {level}. El mantenimiento también sube.'], 'school.down': ['La escuela baja al nivel {level}. En la cena nadie ha sacado el tema.'],
  'mage.settled': ['{name} estrena ropa de trabajo.', '{name} ha dejado de esperar en la puerta: ya tiene oficio.', 'A {name} le han dado tarea y una percha con su nombre.'],
  'album.opened': ['Se empieza el libro de la escuela. Entre papeles viejos y lo que recuerda cada uno salen {qty} apuntes.'],
  'album.deed': ['Al libro de la escuela: {deed}. {told} Da {prestige} de prestigio.'],
  'album.half': ['El libro de la escuela va por la mitad en «{series}». Da {prestige} de prestigio.'],
  'album.done': ['Serie completa en el libro de la escuela: {series}. {boon} Da {prestige} de prestigio.'],
  'album.rare': ['Ha aparecido una rareza en el criadero: {rare}. Han ido todos a verla y nadie ha cerrado la valla.'],
  'feast.open': ['Se acerca una fecha señalada: {feast}. Faltan {days} días para decidir qué se hace.'], 'feast.passed': ['{feast} pasa como un día cualquiera.'],
  'steward.named': ['{name} se encarga de repartir las tareas. Ha pedido una mesa y ha vuelto con la del comedor.', '{name} lleva desde hoy el reparto de tareas, y un manojo de llaves que no abre todo.'],
  'steward.gone': ['La escuela se ha quedado sin mayordomo. Cada cual sigue con lo último que le mandaron.'],
  'steward.guard': ['Como no aparecía nadie con autoridad, {name} se ha puesto a organizar también al resto.', '{name} lleva días sin noticias de la dirección y ha empezado a decidir.'],
  'steward.calm': ['{mage} no podía con su alma y {name} le ha mandado a descansar.', '{name} ha puesto a {mage} a meditar hasta que se reponga.'],
  'steward.heal': ['{name} ha mandado a {mage} a cuidar de los enfermos.'],
  'steward.tend': ['{name} ha mandado a {mage} al criadero, que estaba sin nadie.'],
  'steward.potion': ['{name} ha bajado a la bodega a por una poción para {mage}.'],
  'steward.sold': ['No quedaba oro para la cena y {name} ha vendido {product} ({qty}).'],
  'steward.bill': ['{name} ha gastado {gold} de oro en compras. Trae la cuenta hecha.', 'Compras de {name}: {gold} de oro. Hay recibos de todo menos del queso.'],
  'mage.arrived': ['{name} pide plaza en la escuela.', 'Ha llegado {name} con una bolsa pequeña y los pies mojados.', '{name} se presenta en la puerta y se queda.'],
  'mage.promoted': ['{name} termina el aprendizaje. Ya puede quejarse en las reuniones.'],
  'mage.left': ['{name} se ha marchado de noche. En la cama había una nota de dos líneas.'], 'mage.expelled': ['{name} ya no pertenece a la escuela. Hoy se ha cenado en silencio.'],
  'mage.enlightened': ['{name} ha alcanzado la iluminación durante la Vigilia y ruega que no se haga ruido.', '{name} ha alcanzado la iluminación. Por la mañana ha pedido gachas, como siempre.', 'Esta noche había luz en el cuarto de {name} y ninguna vela: ha alcanzado la iluminación.', '{name} ha alcanzado la iluminación y pregunta si hoy hay que trabajar igual. Se le ha dicho que sí.'],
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
  doubleDesks: ['Atriles dobles', 'Un puesto más por nivel y se copia un 10 % más rápido. Compensa cuando faltan sitios.'], newGlass: ['Vidrieras nuevas', 'Entra más luz y se copia un 20 % más rápido.'],
  bunks: ['Literas', 'Una cama más por nivel. La de arriba se sortea.'], woolBeds: ['Colchones de lana', 'Todos duermen bien: rinden un 5 % más en cualquier tarea y recuperan 1 punto más de salud al día.'],
  bigOven: ['Horno grande', 'Se cocina un 30 % más.'], coldLarder: ['Despensa fría', 'Se gasta un 12 % menos de comida y la que hay aguanta la mitad más de tiempo.'],
  twinStill: ['Segundo alambique', 'Un destilador más por nivel. No sirve de nada si no hay quien lo use.'], silkFilter: ['Filtro de seda', 'Seis de cada diez pociones salen con una estrella más, hasta cinco.'],
  ditch: ['Acequia', 'Un 25 % más en cada cosecha.'], greenhouse: ['Invernadero', 'Se siembra y crece todo el año. Lo que se planta fuera de su estación da la mitad.'],
  cleanStraw: ['Paja limpia a diario', 'Las criaturas dan un 15 % más y enferman la mitad.'], loft: ['Altillo', 'Sitio para cuatro criaturas más por nivel.'],
  secondHealer: ['Segunda camilla', 'Pueden sanar dos magos a la vez.'], pharmacy: ['Botica', 'Los enfermos pierden la mitad de salud cada día y a veces se curan solos, sin sanador.'],
  longBench: ['Banco largo', 'Un artesano más por nivel y se fabrica un 10 % más.'], goodTools: ['Herramientas de Milán', 'Se fabrica un 20 % más. Están contadas y el herrero lo sabe.'],
  cushions: ['Cojines', 'Cada meditación cuenta como 1,25. Con 3 al día sube el maná.'], hourglass: ['Reloj de cristal', 'La escuela suma 0,25 meditaciones más al día para todos, mediten o no. Con 3 sube el maná.'],
  twoPots: ['Dos calderos', 'Cualquier comida sienta bien: deja de importar qué plato le toca a cada tarea.'], readings: ['Lecturas en la cena', 'Cada noche, todos mejoran un poco en la habilidad de su oficio. Hablar con la boca llena sigue prohibido.'],
  secondStone: ['Segunda muela', 'Un molinero más por nivel y se muele un 10 % más.'], sieve: ['Cedazo fino', 'Se muele un 25 % más.'],
  shelves: ['Estanterías', 'Caben un 25 % más de materiales.'], scales: ['Balanza buena', 'Se vende un 4 % más caro. Los mercaderes han pedido ver la balanza.'],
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
    case 'feast': return 'Celebrar una fecha señalada';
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
  if (d.rare) d.rare = low(RARE[d.rare]!);
  if (d.deed) { const x = DEED[d.deed]!; d.deed = low(x[0]); d.told = x[2]; }
  if (d.feast) d.feast = FEAST[d.feast]!.title;
  if (d.series) { const x = SERIES[d.series]!; d.series = low(x[0]); d.boon = x[2]; }
  if (d.skill) d.skill = APT[d.skill]!;
  if (d.upgrade) d.upgrade = low(UPGRADE[d.upgrade]![0]);
  if (d.ornament) d.ornament = low(ORNAMENT[d.ornament]!);
  if (d.goal) { const { prize, qty } = e.data; d.goal = low(goalText(e.data as { target: number })).replace(/\.$/, ''); return `Meta cumplida: ${d.goal}. ${gain(Number(e.data.prestige))}${prize ? ` y ${prizeText(String(prize), Number(qty))}` : ''}.`; }
  const fill = (t: string) => t.replace(/\{(\w+)\}/g, (_, k: string) => String(d[k] ?? 'Alguien'));
  if (head === 'feast' && option) {
    if (kind === 'fair' && option === 'contest') return e.data.none ? 'No había criatura en condiciones para la feria. Devuelven la inscripción.' : fill(CONTEST[Number(e.data.place) - 1]!);
    if (kind === 'souls' && option === 'vigil') return Number(e.data.n) ? 'Se pasa la noche de Difuntos en el cementerio, con velas. Cada cual cuenta algo de los que están.' : 'Se llevan velas al cementerio. Todavía no hay nadie enterrado y se agradece.';
    return e.data.full ? 'La aldea sube a ver la escuela. Una persona quería quedarse, pero no había cama. Se devuelve el dinero apartado.' : fill(FEAST[kind]!.options[option]![2]);
  }
  if (head === 'event') {
    const ev = EVENT[kind]!;
    if (!option) return `${ev.title}. ${fill(ev.text)}`;
    if (kind === 'chest' && option === 'open') return fill(failed ? '{name} abre el baúl. Dentro solo había una trampa, que funcionaba.' : '{name} abre el baúl y saca un original de {spell} III, algo comido por una esquina.');
    return `${ev.title}. ${fill(DECIDED[`${kind}.${option}`]!)}`;
  }
  const turn = Math.floor(e.tick / 4) + String(d.name ?? '').length;
  const turned = (l: string[]) => l[turn % l.length]!;
  if (e.key === 'mage.trait') return fill(turned(HABIT[d.trait!]![0]));
  if (e.key === 'mage.aside') return fill(turned(HABIT[d.trait!]![1]));
  const options = LINES[e.key] ?? [e.key], text = fill(turned(options));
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
