/** Textos en español. Frases enlazadas que explican algo, con humor seco (GDD §2). No todas llevan chiste: el que no aporta, sobra. */
import type { Area, ChronicleEntry, RivalKind, Specialty, Trip, GameState, Scene } from '../shared/types.ts';

export const SLOTS = ['Alba', 'Cénit', 'Ocaso', 'Vigilia'];
export const MONTHS = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
export const SEASON = { spring: 'Primavera', summer: 'Verano', autumn: 'Otoño', winter: 'Invierno' };
export const MOON = { new: 'luna nueva', waxing: 'creciente', full: 'luna llena', waning: 'menguante' };
export const RANK = { apprentice: ['Aprendiz', 'Aprendiza'], mage: ['Mago', 'Maga'], archmage: ['Archimago', 'Archimaga'] };
export const SKILL = { vigor: 'Vigor', dexterity: 'Maña', talent: 'Don arcano', erudition: 'Erudición', presence: 'Presencia', scripts: 'Lenguas' };
/** Para qué sirve cada habilidad. */
export const SKILL_USE = { vigor: 'Sirve para talar, picar en la mina y trabajar el huerto.', dexterity: 'Es lo que piden la pesca, la recolección, las criaturas y los oficios, y ayuda un poco en todo lo demás.', talent: 'Con él se copian y restauran los grimorios, y también se invoca.', erudition: 'Hace falta para sanar y destilar, y para copiar los grimorios de nivel alto.', presence: 'Quien dirige la escuela con mucha Presencia atrae más aldeanos, que pagan tributo.', scripts: 'Permite copiar grimorios escritos en otros alfabetos sin perder tanto tiempo.' };
/** Lugares del plano que no son edificios. */
export const OUTSIDE: Record<string, [string, string]> = { forest: ['Bosque', 'De aquí salen la leña, las setas y casi todos los esguinces. Si se tala mucho, el bosque tarda en recuperarse y se encuentra menos.'], river: ['Río', 'Aquí se pesca durante todo el año, y es la manera más barata de que haya cena. Lo que cuentan los pescadores conviene dividirlo entre dos.'], mine: ['Mina', 'De la mina sacamos piedra para las obras y cristal arcano, que se vende bien. El techo lleva aguantando desde 1090 y nadie quiere ser quien lo compruebe.'], yard: ['Plaza', 'Aquí esperan los magos que no tienen tarea en esta parte del día. Si ves a alguien muy a menudo en la fuente, es que le falta trabajo.'] };
export const ILL = { mild: 'Enfermedad leve', severe: 'Enfermedad grave', critical: 'Estado crítico' };
export const TASK: Record<string, string> = { materials: 'Materiales', kitchen: 'Cocina', workshop: 'Taller', laboratory: 'Laboratorio', library: 'Biblioteca', class: 'Aula', ritual: 'Invocar', lead: 'Dirigir', manage: 'Administrar', meditate: 'Meditar', chop: 'Talar', fish: 'Pescar', gather: 'Recolectar', 'mine:stone': 'Picar piedra', 'mine:crystal': 'Sacar cristal', garden: 'Huerto', 'garden:hay': 'Segar heno', tend: 'Cuidar criaturas', 'grind:flour': 'Moler harina', 'grind:dust': 'Moler cristal', 'cook:bread': 'Hornear pan', 'cook:cheese': 'Hacer queso', 'distill:healthPotion': 'Destilar salud', 'distill:focusElixir': 'Destilar maná', 'distill:growthTonic': 'Destilar tónico', 'craft:parchment': 'Hacer pergamino', 'craft:ink': 'Hacer tinta', 'craft:flask': 'Soplar frascos', restore: 'Restaurar libros', heal: 'Sanar', stargaze: 'Leer los astros', necromancy: 'Dar trabajo a los difuntos', 'forge:rune': 'Grabar runas', 'summon:emberHen': 'Invocar gallina de brasa', 'summon:mistGoose': 'Invocar ganso de niebla', 'summon:mossGoat': 'Invocar cabra de musgo', 'summon:stoneOx': 'Invocar buey de piedra', 'summon:lunarMoth': 'Invocar polilla lunar', 'summon:singingToad': 'Invocar sapo cantor', 'summon:firefly': 'Invocar luciérnaga mayor', 'summon:griffin': 'Invocar grifo', 'distill:beastSalve': 'Destilar ungüento', 'distill:vigilWater': 'Destilar agua de vigilia', 'weave:robe': 'Tejer túnicas', teach: 'Dar clase', learn: 'Aprender' };
export const PRODUCT: Record<string, string> = { wood: 'Madera', stone: 'Piedra', iron: 'Hierro', water: 'Agua', crystal: 'Cristal arcano', dust: 'Polvo de cristal', hide: 'Piel', wool: 'Lana', parchment: 'Pergamino', ink: 'Tinta arcana', quill: 'Pluma', flask: 'Frasco', salt: 'Sal', galls: 'Agallas', hay: 'Heno', moss: 'Musgo de cueva', herbs: 'Hierbas mágicas', mandrake: 'Mandrágora', moonflower: 'Flor de luna', cereal: 'Cereal', seeds: 'Semillas', flour: 'Harina', bread: 'Pan', meat: 'Carne', fish: 'Pescado', fruit: 'Fruta', vegetable: 'Verdura', mushroom: 'Setas', legume: 'Legumbre', milk: 'Leche', eggs: 'Huevos', honey: 'Miel', cheese: 'Queso', healthPotion: 'Poción de salud', focusElixir: 'Elixir de maná', growthTonic: 'Tónico de crecimiento', rune: 'Runa grabada', silk: 'Seda lunar', mucus: 'Mucosidad de sapo', fineQuill: 'Pluma de grifo', robe: 'Túnica', beastSalve: 'Ungüento de bestias', vigilWater: 'Agua de vigilia' };
export const FOOD: Record<string, string> = { porridge: 'gachas', bread: 'pan', meat: 'carne', fish: 'pescado', fruit: 'fruta', vegetable: 'verdura', legume: 'legumbre', cheese: 'queso', eggs: 'huevos' };
/** Variantes raras del criadero. */
export const RARE: Record<string, string> = { emberHen: 'Gallina de brasa azul', mistGoose: 'Ganso de niebla negro', mossGoat: 'Cabra de musgo albina', stoneOx: 'Buey de mármol', lunarMoth: 'Polilla de eclipse', singingToad: 'Sapo barítono', firefly: 'Luciérnaga verde', griffin: 'Grifo blanco' };
/** Series del libro de la escuela: nombre, de qué va y qué se gana al completarla. */
export const SERIES: Record<string, [string, string, string]> = {
  deeds: ['Hitos', 'Las cosas que han pasado en la escuela y que se cuentan en las cenas cuando hay invitados.', 'La escuela suma 0,1 meditaciones al día para todos.'],
  library: ['Biblioteca', 'Aquí están todos los grimorios que existen. Si alguno se estropea en el estante, en esta lista sigue constando que lo tuvimos.', 'Se copia un 5 % más deprisa.'],
  beasts: ['Bestiario', 'Una criatura de cada especie. Da igual si se compró, si nació en casa o si salió del círculo de invocación.', 'Las criaturas dan un 5 % más.'],
  rare: ['Rarezas', 'Las rarezas no se venden en ningún sitio: solo aparecen de vez en cuando entre las crías o en una invocación. Si ya hay un adulto raro en el criadero, es diez veces más fácil que salga otro de su especie.', 'Cuatro puntos más de encanto para la escuela.'],
  finds: ['Bosque y huerto', 'Todo lo que se puede recoger por aquí con las manos propias, o con las de un aprendiz.', 'Se recolecta un 5 % más.'],
  recipes: ['Recetario', 'Cada poción cuenta dos veces: la primera vez que se hace en casa y la primera vez que sale con cinco estrellas.', 'Se destila un 5 % más.'],
  works: ['Obras', 'Los edificios que no estaban cuando llegamos y que hemos ido levantando.', 'Los edificios cuestan un 10 % menos de mantener.'],
  feasts: ['Fiestas', 'Las fechas señaladas que hemos celebrado alguna vez, de la manera que fuera.', 'Tres puntos más de encanto para la escuela.'],
  world: ['Mundo', 'Las regiones que ha pisado alguien de la escuela y de las que ha vuelto para contarlo.', 'Se vende un 2 % más caro.'],
};
/** Hitos: nombre, cómo se consigue y qué se escribe en el libro. */
export const DEED: Record<string, [string, string, string]> = {
  harvest: ['Primera cosecha', 'Cosecha un bancal del huerto.', 'Salió tanto que no cabía en los cestos, y hubo que terminar de subirlo en las capas.'],
  year: ['Un año en pie', 'Llega al segundo año.', 'En la aldea se había apostado sobre si duraríamos un invierno, y alguien ha tenido que pagar.'],
  decade: ['Diez años', 'Llega al undécimo año.', 'Ya hay gente que dice que antes se comía mejor, así que podemos considerarnos una escuela antigua.'],
  people10: ['Mesa larga', 'Reúne a diez personas en la escuela.', 'Para cenar todos juntos hubo que unir dos mesas de distinta altura, y a quien le toca el escalón se le cae la sopa.'],
  people20: ['Dos turnos de cena', 'Reúne a veinte personas en la escuela.', 'Como ya no se cabe en el comedor, se cena en dos turnos, y el segundo se queja de lo que deja el primero.'],
  people30: ['Nadie se sabe todos los nombres', 'Reúne a treinta personas en la escuela.', 'Esta semana hemos dado los buenos días a un mercader durante tres mañanas, pensando que era de la casa.'],
  level2: ['Con cierto nombre', 'Sube la escuela al nivel 2.', 'En la aldea han dejado de llamarnos «los de arriba» y ya usan el nombre de la escuela, casi siempre bien escrito.'],
  level3: ['Escuela de renombre', 'Sube la escuela al nivel 3.', 'Han venido a vernos unos viajeros de otra región que, por primera vez, no se habían perdido.'],
  level4: ['Entre las grandes', 'Sube la escuela al nivel 4.', 'Las escuelas rivales han dejado de mandar recuerdos, que en este oficio es una forma de reconocer algo.'],
  gold: ['El arca llena', 'Reúne 50.000 de oro.', 'La tapa del arca no cerraba y tuvieron que sentarse encima dos aprendices mientras alguien echaba la llave.'],
  trades: ['Buenos vecinos', 'Cierra 25 tratos con otras escuelas.', 'Después de tanto trato, una de ellas ya nos fía, aunque lo apunta todo.'],
  goals: ['Palabra cumplida', 'Cumple 25 metas.', 'De tanto clavar y desclavar papeles, el tablón de las metas tiene más agujeros que madera.'],
  steward: ['Alguien lleva las llaves', 'Nombra a un mayordomo.', 'Al contar las llaves faltaba la de la despensa, que apareció al cabo de dos horas dentro de la despensa.'],
  promoted: ['Ya no es aprendiz', 'Que un aprendiz llegue a mago.', 'Lo primero que pidió fue que dejaran de mandarle a por agua, y la petición todavía se está estudiando.'],
  enlightened: ['La primera iluminación', 'Que un mago alcance la iluminación.', 'Llevábamos años esperándolo y llegó en mitad de la sopa, sin que nadie estuviera mirando.'],
  enlightened5: ['Cinco iluminados', 'Que cinco magos alcancen la iluminación.', 'Con cinco personas iluminadas en la casa se nota la calma, y también el ahorro en velas.'],
  master: ['Maestría', 'Que alguien llegue a 95 en una habilidad.', 'Ha llegado tan lejos que ya no consulta los libros, sino que los corrige.'],
  elder: ['Ochenta años', 'Que un mago cumpla ochenta.', 'En la cena quiso decir unas palabras, y cuando terminó se había enfriado hasta el postre.'],
  orders: ['Las cuatro especialidades', 'Ten a la vez nigromante, astrólogo, invocador y runista.', 'Se llevan bien siempre que cada cual se siente en una esquina distinta del comedor.'],
  magister: ['Magíster de la región', 'Gana las elecciones a Magíster.', 'El discurso estaba preparado para media hora, pero la gente había venido por la comida y se quedó en tres frases.'],
  successor: ['La torre cambia de manos', 'Que otro mago suceda al Archimago.', 'Lo primero que hizo al llegar arriba fue contar los escalones, porque no se fiaba del número.'],
  original: ['Un original en casa', 'Consigue un original del librero o del baúl de la cripta.', 'Se guarda bajo llave por lo que vale, aunque se le enseña a cualquiera que pregunte.'],
  exam: ['Examen aprobado', 'Aprueba el examen de otra escuela para copiar un grimorio de nivel IV.', 'Preguntaron justo lo único que no se había repasado, y aun así salió bien.'],
  finery: ['Casa arreglada', 'Pon adornos en diez edificios.', 'Los domingos suben aldeanos solo por ver los tejados, y hay quien se trae la merienda.'],
  odd: ['Eso no era', 'Que del círculo salga lo que no se había llamado.', 'No llegamos a saber qué era, pero tuvo el detalle de cerrar la puerta al irse.'],
  mushrooms: ['Las setas de aquel día', 'Que a alguien le sienten mal las setas.', 'La cocinera sigue diciendo que las setas estaban buenas y que el problema fue el queso.'],
};
/** Asuntos del mayordomo y cuánta gente dedica a cada uno. */
export const AREA: Record<Area, [string, string]> = { food: ['Comida', 'Manda gente al huerto, a pescar y a moler y hornear, para que haya cena.'], materials: ['Materiales', 'Se encarga de que no falten madera ni piedra, y saca algo de cristal.'], books: ['Libros', 'Continúa los grimorios que ya estén empezados y restaura los viejos.'], crafts: ['Talleres', 'Hace pociones, túnicas, pergamino, tinta y frascos con lo que encuentre en el almacén.'], forest: ['Bosque', 'Envía a recolectar hierbas y setas, menos en invierno, que es cuando más accidentes hay.'], study: ['Aula', 'Pone a estudiar a los aprendices y les busca a alguien que les enseñe.'] };
export const STEWARD = ['Mayordomo', 'Mayordoma'];
export const WEIGHT = ['Nada', 'Poco', 'Normal', 'Mucho'];
export const STORE = { materials: 'Materiales', granary: 'Granero', kitchen: 'Cocina', cellar: 'Bodega' };
export const BUILDING: Record<string, [string, string]> = {
  tower: ['Torre Mayor', 'Desde aquí dirige la escuela el Archimago, que además duerme arriba del todo, a ciento doce escalones de la cena. Al ampliarla, toda la escuela medita mejor.'], meditationHall: ['Sala de meditación', 'Caben diez magos por nivel, y cuanto mejor es la sala más maná recuperan todos. Si oyes un ronquido, alguien ha alcanzado un nivel de calma distinto.'], stoneGarden: ['Jardín de piedras', 'Pasear entre las piedras calma a cualquiera, así que cada nivel ayuda al maná de toda la escuela. Nadie sabe quién trajo la grande ni cómo.'],
  dormitory: ['Dormitorio', 'Cada nivel tiene diez camas. Conviene que sobre alguna, porque los magos nuevos solo se quedan si hay sitio, y durmiendo apretados se pierde salud.'], kitchen: ['Cocina', 'Aquí se cocina y se guardan 300 raciones de comida fresca por nivel. El caldero es más viejo que la escuela y nadie se atreve a fregarlo del todo.'], refectory: ['Comedor', 'Cenar todos juntos sienta mejor de lo que parece: sin comedor habría que comer de pie en el patio y cada día se perdería un poco de maná.'],
  garden: ['Huerto', 'Cada nivel añade un bancal, y en cada bancal se planta una cosa distinta. Hacen falta magos que lo trabajen, porque solo no crece casi nada.'], granary: ['Granero', 'En él se guardan el cereal y las semillas, mil más por cada nivel. El gato venía con el edificio y se gana el sueldo.'], pens: ['Criadero', 'Caben veinte criaturas por nivel, aunque si se llena del todo enferman más. La puerta de abajo hay que cerrarla siempre, y ya sabemos por qué.'],
  mill: ['Molino', 'Con la misma muela se saca harina para el pan y polvo de cristal para la magia. Conviene limpiarla bien entre una cosa y la otra.'], laboratory: ['Laboratorio', 'Aquí se destilan pociones, que curan a los magos o se venden a buen precio. La mancha del techo es de la dirección anterior.'], cellar: ['Bodega', 'Es fresca y oscura, justo lo que necesitan las pociones para conservarse y el queso para madurar.'],
  warehouse: ['Almacén', 'La madera, la piedra y los demás materiales ocupan mucho. Cada nivel deja sitio para 500 más, y lo que no cabe se pierde.'], library: ['Biblioteca', 'En cada nivel hay sitio para dos copistas. Los grimorios que terminan mejoran la escuela entera y son lo que más puntos da.'], workshop: ['Taller', 'Aquí se hacen el pergamino, la tinta y los frascos. Sale más barato que comprarlos cuando se copia o se destila mucho.'],
  infirmary: ['Enfermería', 'Un sanador puede atender aquí a los enfermos, y con cada nivel toda la escuela recupera más salud. De la sopa se quejan incluso los que ya están bien.'], hearth: ['Hogar de fuego', 'Mientras arda, el frío del invierno no le quita salud a nadie. En las regiones del norte es de lo primero que conviene construir.'], mausoleum: ['Mausoleo', 'Es donde descansan los nuestros, con veinte plazas por nivel. Hay que ampliarlo antes de que se llene, porque sin sitio para los muertos enferman los vivos.'],
  observatory: ['Observatorio', 'Cuando alguien que estudia los astros pasa aquí la noche, toda la escuela amanece con más maná. También sirve para saber si va a llover.'], summoningCircle: ['Círculo de invocación', 'Quien sabe invocar trae criaturas a cambio de cristal, sin pasar por el mercado. Una de cada veinte veces acude algo que no se había llamado.'], runeForge: ['Forja rúnica', 'Convierte el hierro y el cristal en runas grabadas, que son de lo que más caro se vende.'], necroTower: ['Torre del nigromante', 'Los difuntos del mausoleo salen a talar y a picar piedra sin pedir nada a cambio. A los vivos les incomoda verlos pasar, y eso les baja el maná.'],
  apprenticeHall: ['Salón de aprendices', 'Es la entrada para la gente joven: llega un aprendiz cada 60, 45 o 30 días según el nivel, siempre que haya cama y buen ambiente.'], classroom: ['Aula', 'Por nivel, un maestro enseña a cuatro alumnos, que mejoran en todas las habilidades a la vez. Es la forma más rápida de convertir a un aprendiz en mago.'], weavery: ['Tejeduría', 'Aquí se tejen las túnicas con lana. A cada mago le dura una dos años, y quien pasa el invierno con la suya rota pierde salud.'],
  stable: ['Caballeriza', 'Los grifos necesitan un sitio aparte, y aquí caben dos por nivel. Con uno se viaja en la mitad de tiempo, si no te importa la altura.'], guesthouse: ['Hospedería', 'Si nos llevamos bien con el Magíster, vendrá una vez al año a quedarse unos días, y su visita sube el maná de todos.'], council: ['Sala del consejo', 'Recibir en una sala como esta impone respeto. Cada nivel da cinco puntos de Presencia al Archimago, y con ellos vienen más aldeanos.'],
};
export const SPELL: Record<string, string> = { prime: 'Grimorio Primero', healing: 'Sanación mayor', growth: 'Crecimiento', preservation: 'Preservación', architecture: 'Arquitectura arcana', pocketDormitory: 'Bolsillo del dormitorio', pocketGranary: 'Bolsillo del granero', pocketWarehouse: 'Bolsillo del almacén', pocketPens: 'Bolsillo del criadero', pocketCellar: 'Bolsillo de la bodega', presence: 'Carta de la Presencia', offering: 'Ofrenda', tongues: 'Lengua de los Pueblos' };
export const SPECIALTY: Record<Specialty, [string, string]> = { necromancer: ['Nigromante', 'Nigromante'], astrologer: ['Astrólogo', 'Astróloga'], summoner: ['Invocador', 'Invocadora'], runesmith: ['Runista', 'Runista'] };
export const CREATURE: Record<string, string> = { emberHen: 'Gallina de brasa', mistGoose: 'Ganso de niebla', mossGoat: 'Cabra de musgo', stoneOx: 'Buey de piedra', lunarMoth: 'Polilla lunar', singingToad: 'Sapo cantor', firefly: 'Luciérnaga mayor', griffin: 'Grifo' };
export const CREATURE_USE: Record<string, string> = { emberHen: 'Pone huevos a diario.', mistGoose: 'Suelta plumas, que hacen falta para copiar.', mossGoat: 'Da leche y lana.', stoneOx: 'Tira del arado, y con él se cosecha más.', lunarMoth: 'De ella se saca la seda lunar.', singingToad: 'Da mucosidad, que es lo que lleva el ungüento de bestias.', firefly: 'Alumbra un escritorio, y quien copia en la Vigilia rinde un 15 % más.', griffin: 'Lleva a los magos de viaje en la mitad de tiempo y suelta plumas finas.' };
export const REGION: Record<string, string> = { 'castile-aragon': 'Castilla y Aragón', andalus: 'Al-Ándalus', france: 'Francia', empire: 'Sacro Imperio', italy: 'Italia', byzantium: 'Bizancio', scandinavia: 'Escandinavia', england: 'Inglaterra' };
export const SCRIPT: Record<string, string> = { latin: 'latina', arabic: 'árabe', greek: 'griega', runic: 'rúnica' };
/** Cómo se llama y cómo es cada tipo de escuela rival. */
export const RIVAL: Record<RivalKind, [string, string]> = { scribe: ['Scriptorium', 'Es gente seria que copia mucho y presta poco.'], herbalist: ['Herbolario', 'Se les huele desde la carretera, y no siempre es romero.'], breeder: ['Granja arcana', 'Tienen más animales que alumnos y les va muy bien así.'], political: ['Cátedra', 'Reciben a gente importante y procuran mencionarlo en cada carta.'] };
export const rivalName = (kind: string, place: string | number) => `${RIVAL[kind as RivalKind][0]} de ${place}`;
export const EVENT: Record<string, { title: string; text: string; options: string[] }> = {
  villageGrain: { title: 'La aldea pide grano', text: 'Han subido seis aldeanos con los sacos vacíos. Llevan un rato en la puerta hablando del tiempo, porque les da apuro pedirlo. Si les ayudamos, hablarán bien de quien dirige la escuela.', options: ['Dar 100 de cereal', 'Negarse (sin tributo un mes)'] },
  plague: { title: 'Plaga en el huerto', text: 'Ha entrado pulgón en los bancales y cada día avanza hacia los que quedan sanos. Si no se hace nada, la próxima cosecha será más pequeña.', options: ['Pagar 200 de oro por echarlos', 'Perder parte de la cosecha', 'Usar un tónico de crecimiento'] },
  fever: { title: 'Fiebre', text: '{name} tiene fiebre. Dice que no es nada, pero va estornudando de mesa en mesa y podría contagiar a los demás. Lo prudente sería que pasara unos días a solas, sin trabajar.', options: ['Aislar 5 días', 'Arriesgarse a que se contagien otros'] },
  escaped: { title: 'Criatura escapada', text: 'En el recuento de la noche falta una criatura. La valla está entera y la puerta, cerrada por fuera, así que habrá salido a buscar la comida que aquí no le daban.', options: ['Salir a buscarla (cansa a un mago)', 'Darla por perdida'] },
  scholar: { title: 'Visita de un erudito', text: 'Un erudito que va de paso pide cama para una noche. Paga con conversación, en cuatro lenguas, y como ya ha empezado, al menos alguien de la escuela aprendería algo.', options: ['Hospedarlo (50 de oro)', 'Rechazarlo'] },
  bandits: { title: 'Bandidos', text: 'Unos hombres armados se ofrecen a protegernos por un precio razonable. Cuando se les pregunta de quién nos protegerían, se miran entre ellos.', options: ['Pagar 150 de oro', 'Resistir (puede haber un herido)'] },
  lord: { title: 'Petición del señor', text: 'El señor de estas tierras está en guerra con su cuñado y quiere que la escuela contribuya. No es una causa muy noble, pero la aldea le hace caso, y sin su permiso no nos pagará el tributo.', options: ['Entregar 5 pociones de salud', 'Pagar 400 de oro', 'Negarse (sin tributo dos meses)'] },
  bookseller: { title: 'Un librero de paso', text: 'Trae un original de {spell} III envuelto en una manta de caballo, y con él podríamos copiarlo sin salir de casa. Cuando le preguntamos por el dueño anterior, cambia de tema.', options: ['Comprarlo (1500 de oro)', 'Dejarlo ir'] },
  chest: { title: 'Un baúl en la cripta', text: 'Al mover una lápida ha aparecido un baúl con el sello de {spell}. Puede que dentro haya un original, aunque la tapa lleva un aviso que nadie sabe leer y eso no suele ponerse por gusto.', options: ['Que lo abra {name}', 'No tocarlo'] },
};
/** Baltasar, el anterior director: se queda unos días para ayudar a empezar. */
export const MENTOR = 'Baltasar';
export const WELCOME = ['Así que vienes a sustituirme. Soy Baltasar, y he dirigido esta casa treinta años, los últimos bastante dormido. Como ves, está vacía: los magos se fueron marchando y yo no corrí detrás.', 'He hecho llamar a unos cuantos que buscan sitio. Te los voy presentando, te digo para qué sirve cada uno y decides tú.'];
/** Qué se busca en cada puesto. */
export const ROLE: Record<string, { title: string; text: string }> = {
  boss: { title: 'Alguien que dirija', text: 'Empecemos por el sombrero grande. Quien haga de Archimago pasará el día dirigiendo, y para eso cuenta la Presencia: cuanta más tenga, más aldeanos vendrán y más tributo pagarán.' },
  'talent.scribes': { title: 'Alguien para los libros', text: 'Ya tenemos biblioteca, así que hace falta alguien que copie grimorios. Fíjate en el Don arcano, que es lo que se usa al copiar, y mira también la Maña, porque ayuda en casi todo.' },
  talent: { title: 'Alguien con magia', text: 'Todavía no hay biblioteca, pero la habrá, y entonces querrás a alguien con Don arcano para copiar grimorios. Conviene tenerlo en casa desde el principio.' },
  vigor: { title: 'Alguien con buenos brazos', text: 'Las obras piden madera y piedra, y ni una cosa ni la otra vienen solas. Para talar y picar en la mina hace falta Vigor.' },
  'third.scribes': { title: 'Alguien que traiga la cena', text: 'Los escribas comen, aunque se les olvide. La pesca pide Maña, y es la forma más barata de llenar la despensa en pleno invierno.' },
  'third.breeders': { title: 'Alguien para el criadero', text: 'Las criaturas no se cuidan solas, y si pasan tres días sin comer las perdemos. Busca a alguien con Maña, que es lo que ellas agradecen.' },
  'third.herbalists': { title: 'Alguien para el laboratorio', text: 'Para destilar pociones se necesita Erudición. Hasta que recojamos hierbas no habrá mucho que destilar, pero más vale tener a la persona antes que la prisa.' },
  apprentice: { title: 'Y un aprendiz', text: 'Los aprendices empiezan sabiendo poco y solo pueden hacer tareas sencillas, pero aprenden trabajando. Aquí no hay mala elección: mira qué habilidad lleva más adelantada.' },
};
/** En qué puede ser bueno alguien, según su mejor habilidad. Dos maneras de decirlo. */
export const GOOD: Record<string, [string, string]> = {
  vigor: ['Lo que más tiene es Vigor, que sirve para talar, picar piedra y trabajar el huerto.', 'Tiene buenos brazos, y eso se nota en el bosque, en la mina y en el huerto.'],
  dexterity: ['Destaca en Maña, así que se le dará bien pescar, cuidar criaturas o trabajar en un taller.', 'Tiene manos hábiles, buenas para la pesca, las criaturas y los oficios.'],
  talent: ['Destaca en Don arcano, que es lo que hace falta para copiar grimorios y, con los años, para invocar.', 'Tiene Don arcano de sobra, y donde más luce es delante de un grimorio.'],
  erudition: ['Destaca en Erudición, que sirve para destilar pociones y para curar enfermos.', 'Ha estudiado mucho, y eso hace falta en el laboratorio y en la enfermería.'],
  presence: ['Destaca en Presencia, que es lo que se necesita para dirigir y para dar clase.', 'Sabe hacerse escuchar, y eso vale para dirigir o para enseñar en el aula.'],
  scripts: ['Destaca en Lenguas, que ayudan a copiar libros escritos en otros alfabetos.', 'Se maneja en varias lenguas, algo muy útil cuando haya que copiar libros de fuera.'],
};
export const VERDICT = { first: 'Para este puesto es mi preferencia.', close: 'También serviría para esto, y la diferencia es poca.', far: 'Aquí buscamos {skill} y se queda en {value}, así que tendrías que quererle para otra cosa.', young: 'También es buena opción, si prefieres que empiece por ahí.' };
export const TASKING = { boss: 'Dirigirá por la mañana y meditará por la tarde. La magia sale del maná, y el maná se recupera meditando.', others: 'El día tiene cuatro partes: trabajará en las dos primeras y meditará en las otras dos. Con menos de dos meditaciones, el maná baja. Cada tarea pide una habilidad, que es el número, y una comida.' };
export const PROMISE = { library: 'Cuando tengas biblioteca, llévale allí, que es lo suyo.', laboratory: 'Cuando tengas laboratorio o enfermería, llévale allí, que es lo suyo.', herbs: 'En primavera, cuando haya hierbas en el almacén, llévale al laboratorio.' };
/** Consejo de Baltasar la primera vez que se entra en cada sección, y lo que señala. */
export const TIPS: Record<string, { text: string; point?: string }> = {
  home: { text: 'Ya está la casa llena. Toca un edificio para ver quién hay dentro, o una parcela vacía para construir. Aquí un día dura dos horas de las tuyas y sigue pasando aunque te vayas, así que basta con asomarse un par de veces al día.', point: '.map' },
  mages: { text: 'Aquí están todos. Tocando a alguien verás de dónde viene, qué se le da bien y qué hay que perdonarle. En Trabajos se cambian las tareas.', point: '.mini' },
  tasks: { text: 'Cada casilla es una parte del día. Toca una y elige el oficio, que cada cual hará ahí lo que más falte. El número es lo buena que es esa persona. Déjales al menos dos meditaciones.', point: '.slots' },
  steward: { text: 'Nombra a alguien con buena Presencia y repartirá las tareas y comprará la comida por ti. Si vas a pasar más de un día fuera, no te vayas sin hacerlo.' },
  works: { text: 'Tienes {gold} de oro, y lo mejor es gastarlo en construir. {advice}', point: '[data-id="{building}"]' },
  stores: { text: 'Cada tarea pide su comida: quien trae materiales quiere carne y quien pesca, fruta. Si comen otra cosa enferman, así que pasa por aquí cada pocos días y completa la despensa.', point: '.larder' },
  land: { text: 'En el huerto se siembra a partir de la primavera, y hace falta alguien con la tarea Huerto. Más abajo están las criaturas, que comen a mediodía.', point: '.tile' },
  library: { text: 'Los grimorios son lo que más hace crecer a una escuela. Yo copiaría primero Arquitectura arcana, que permite hacer obras mayores. Eso sí, copiar gasta pergamino y tinta, y cuando se acaban el copista se queda mirando la pared.', point: '.tile' },
  world: { text: 'Estas son las demás escuelas. Conviene llevarse bien con ellas, porque tienen libros que aquí no hay. Un regalo o una visita ayudan mucho.', point: '.schools' },
  album: { text: 'Aquí se apunta todo lo que consigue la escuela. No hay prisa por llenarlo: yo dejé la mitad en blanco y duermo bien.' },
};
/** Qué construir primero, según con qué se empieza. */
export const ADVICE: Record<string, string> = {
  library: 'Yo empezaría por una biblioteca, porque los grimorios que se copian en ella son lo que hace crecer a una escuela de magia.',
  workshop: 'Como ya tienes biblioteca, yo empezaría por un taller, que es donde se hacen el pergamino y la tinta que se gastan al copiar.' };
/** Escenas, por rasgo: qué se echa de menos, qué hizo al iluminarse y su primera orden al frente de la escuela. */
export const MOMENT: Record<string, [string, string, string]> = {
  earlyBird: ['Desde entonces el gallo canta solo y el patio amanece sin barrer.', 'Pasó antes del Alba, así que no había nadie despierto para verlo y tuvo que contárnoslo en el desayuno.', 'Su primera orden ha sido adelantar la campana, y la segunda, guardarla bajo llave para que nadie la esconda.'],
  nightOwl: ['En la biblioteca sobran velas por primera vez, y a nadie le ha alegrado el ahorro.', 'Ocurrió de madrugada, cuando la única que seguía en pie era la lechuza de la torre.', 'Ha convocado su primera reunión a medianoche, y de las tres personas que han ido una estaba dormida.'],
  glutton: ['La cocinera sigue haciendo dos raciones de más, y cuando se lo decimos contesta que es por costumbre.', 'Supimos que pasaba algo porque se dejó la cena a medias, y eso no lo había hecho nunca.', 'Ha empezado por inspeccionar la despensa. La visita ha durado toda la tarde y de momento no hay informe.'],
  ironStomach: ['Esta semana hubo que tirar un queso, cosa que antes nunca hacía falta.', 'Hay quien lo achaca a las setas, pero las habíamos comido todos y a los demás solo nos dio dolor de tripa.', 'Ha probado las gachas y no ve motivo para cambiarlas, así que le hemos rogado que lo piense con calma.'],
  quiet: ['El comedor está igual de callado que antes y, sin embargo, todos notamos la diferencia.', 'No dijo nada a nadie. Lo dejó apuntado en un papel, debajo de la sal, y lo encontramos a la hora de comer.', 'Su discurso duró una frase, y varias personas han pedido que conste como el mejor que se recuerda.'],
  clumsy: ['Los gansos han pasado dos días mirando la puerta del criadero, sin nadie a quien perseguir.', 'Tropezó con el cubo del pasillo y, según cuenta, ya no llegó a caer del todo.', 'Ha pedido que sea otra persona quien visite el criadero en su nombre, y los gansos parecen decepcionados.'],
  beastFriend: ['Hay una gallina que todavía duerme delante de su cuarto, y nadie tiene corazón para moverla.', 'Aquella noche las criaturas se quedaron en silencio, y a la mañana siguiente comieron el doble.', 'Se ha mudado a la torre con sus libros, una silla y una gallina que no piensa bajar.'],
  wanderer: ['Sus botas siguen en la entrada, con barro de tres pueblos distintos.', 'Le llegó en mitad de un paseo, y como hacía buena tarde decidió terminarlo antes de volver a contarlo.', 'La primera audiencia la ha dado andando, y la mitad de los que iban a pedirle algo se ha quedado en la segunda cuesta.'],
  gloomy: ['Aquel día llovió, y a más de uno le pareció que lo había dejado encargado.', 'Dijo que era de esperar y que seguramente no duraría, pero por ahora dura.', 'Ha empezado su discurso avisando de que esto acabará mal, y a la escuela le ha parecido tranquilizador que no cambie.'],
  curious: ['En sus bolsillos encontramos dos tornillos del reloj de sol, un diente de tejón y una lista de preguntas sin tachar.', 'Le preguntamos cómo es por dentro y nos contestó con otras cuatro preguntas, todas mejores que la nuestra.', 'Ha pedido las llaves de todas las puertas, y han aparecido tres de las que nadie tenía noticia.'],
  steadyHand: ['Dejó una página a medio copiar, y la última línea está tan recta como la primera.', 'Tenía una copa en la mano cuando ocurrió, y no derramó ni una gota.', 'Ha firmado en una mañana los papeles de tres años, y si se ponen a contraluz todas las firmas coinciden.'],
  hardy: ['Costó creerlo, porque la última vez que se le cayó una viga encima hubo que cambiar la viga.', 'Se levantó, partió la leña que quedaba y solo entonces nos lo contó.', 'Ha subido el escritorio a la torre sin ayuda, con el tintero abierto encima, y no se ha manchado ni un escalón.'],
  sickly: ['Nos había dicho que no era nada, que es lo que decía siempre, y esa vez tampoco le hicimos mucho caso.', 'Lo primero que hizo fue ir a la enfermería a preguntar si aquello era grave.', 'Ha mandado poner una cama en el despacho y un jarabe en cada piso, por si le pilla a media escalera.'],
  greenThumb: ['Las calabazas del patio han dado fruto fuera de temporada y hemos decidido no tocarlas.', 'A la mañana siguiente había florecido el perchero de su cuarto.', 'Ha llenado la escalera de macetas, así que ahora se sube peor, pero huele mejor.'],
  lazy: ['Su banco favorito tiene sol a media mañana, y ahora nos turnamos para que no esté vacío.', 'Asegura que el secreto era no levantarse, y no hemos encontrado argumentos en contra.', 'Ha declarado que dirigir consiste en no estorbar, y se ha echado la siesta para dar ejemplo.'],
  chilly: ['En su cuarto han aparecido once mantas. Seis eran nuestras, y las hemos dejado donde estaban.', 'Aquella noche se quitó la manta, y por eso supimos que había pasado algo fuera de lo normal.', 'Ha mandado poner tres braseros en la torre, y desde entonces sus cartas llegan calientes.'],
  charmer: ['Subieron de la aldea más personas de las que cabían, y cada una aseguraba ser la única que venía por verdadera amistad.', 'Se ha corrido la voz y hay cola en la puerta para dar la enhorabuena, con flores en dos casos.', 'El recaudador ha venido a presentar sus respetos y se ha marchado sin acordarse, otra vez, de a qué venía.'],
  loner: ['Había pedido que fuera poca gente. Fuimos todos, pero nos pusimos lejos unos de otros.', 'Tardamos dos días en enterarnos, porque no le había parecido asunto nuestro.', 'Ha colgado en la puerta un horario de visitas, y de momento está en blanco.'],
  chatterbox: ['Nos quedó una historia a medias. Circulan tres versiones del final y ninguna convence a nadie.', 'Estuvo una hora entera sin hablar, y varias personas corrieron a buscar a un sanador.', 'El discurso empezó a la hora de comer, y cuando terminó estábamos ya cenando.'],
  goodFellow: ['Al vaciar su cuarto hicimos una lista de lo que tenía prestado media escuela, y cada cual ha preferido quedarse con lo suyo de recuerdo.', 'Nos pidió que no hiciéramos ninguna fiesta y que repartiéramos su cena entre los demás.', 'Ha empezado por preguntar a cada cual cómo está, y más de uno no sabía qué contestar.'],
};
/** Lo que deja alguien según lo que mejor hacía. */
const LEFT: Record<string, string> = { vigor: 'La mitad de la leña que queda en el cobertizo la partió con sus manos, y este invierno nos calentará a todos.', dexterity: 'Quedan sus arreglos por toda la casa, y de momento no se ha soltado ninguno.', talent: 'Tenía un don para la magia, aunque procuraba que no se notara mucho.', erudition: 'Dejó anotaciones en los márgenes de casi todos los libros, y algunas son insultos al autor.', presence: 'Cuando entraba en una sala la gente bajaba la voz, y todavía hoy la bajamos sin querer.', scripts: 'Sabía despedirse en más lenguas que nadie en la escuela, y al final no le dio tiempo a usar ninguna.' };
/** El relato de una escena, en dos o tres párrafos breves. */
export function sceneText(x: Scene, name: string): string[] {
  const short = name.split(' de ')[0]!, [missed, lit, order] = MOMENT[x.trait]!, book = x.book && `${SPELL[x.book.split(':')[0]!]} ${ROMAN[Number(x.book.split(':')[1])]}`;
  const time = x.founder ? 'estaba aquí desde el primer día' : x.years < 1 ? 'llevaba menos de un año con nosotros' : `llevaba ${x.years === 1 ? 'un año' : `${x.years} años`} en la escuela`;
  if (x.kind === 'death') return [`${short} ${time}${x.rank === 'archmage' ? ' y dirigía la escuela' : ''}. ${missed}`, book ? (x.books === 1 ? `Nos deja un grimorio copiado de su mano, ${book}, que seguiremos usando.` : `Nos deja ${x.books} grimorios copiados de su mano, y el último que terminó fue ${book}.`) : LEFT[x.skill]!, ...(x.enlightened ? ['Había alcanzado la iluminación, y ese mérito se queda para siempre en los puntos de la escuela.'] : [])];
  if (x.kind === 'light') return [`${short} ${time}. ${x.task ? `Ese día le tocaba ${TRADE[x.task.kind]?.doing ?? low(taskName(x.task))}, y aun así lo dejó terminado.` : 'Ese día no tenía ninguna tarea, lo digo por si alguien quiere probar el método.'}`, lit, x.lit === 1 ? 'Es la primera persona iluminada de la casa, y desde ahora toda la escuela medita mejor en su compañía.' : `Con esta ya van ${x.lit} iluminaciones en la historia de la escuela, y cada una hace que los demás mediten mejor.`];
  return [`${short} ${time}. ${x.before ? `Ocupa el sitio de ${x.before}, cuyo nombre sigue en la puerta porque nadie se ha decidido a quitarlo.` : 'En la puerta sigue el nombre anterior, porque nadie se ha decidido a quitarlo.'}`, order, x.people === 1 ? 'De momento no queda nadie más en la escuela, así que tendrá que obedecerse.' : `Desde hoy tiene ${x.people - 1} ${x.people === 2 ? 'persona' : 'personas'} a su cargo y un sombrero que no es de su talla.`];
}
/** Fechas señaladas: nombre, de qué va y maneras de celebrarla (nombre, qué se gana y qué queda en la crónica). */
export const FEAST: Record<string, { title: string; text: string; options: Record<string, [string, string, string]> }> = {
  carnival: { title: 'Carnaval', text: 'Al día siguiente empieza la Cuaresma y se acaba la carne, así que hoy se come lo que quede. En la aldea ya andan ensayando cómo pintarse la cara.', options: {
    meal: ['Comilona', 'Todos recuperan 8 de maná, y la carne no se echa a perder.', 'En Carnaval se acaba la carne que quedaba. A medianoche solo hay un hueso en la fuente y dos personas que creen tener derecho a él.'],
    masks: ['Baile de máscaras', 'Vienen las escuelas de la región, y todas nos miran algo mejor (5 de aprecio).', 'Al baile de máscaras vienen todas las escuelas vecinas. Resulta que con la cara tapada nos llevamos bastante bien.'] } },
  easter: { title: 'Pascua', text: 'Con ella se acaba la Cuaresma y vuelve la carne a la mesa. En la cocina hay quien lleva la cuenta de los días desde el primero.', options: {
    meal: ['Desayuno de huevos', 'Un buen desayuno que da 15 de salud y 4 de maná a cada uno.', 'Por Pascua se desayunan huevos hasta que no queda ninguno. Durante un buen rato nadie dice nada, y no es por devoción.'],
    doors: ['Enseñar la escuela a la aldea', 'Siempre hay alguien que se queda: entra un aprendiz nuevo, si tenemos una cama libre.', 'La aldea sube a ver la escuela. Cuando ya se han ido todos aparece {name}, que dice que prefiere quedarse a aprender.'] } },
  midsummer: { title: 'Noche de San Juan', text: 'Es la noche más corta del año. Se dice que las hierbas cogidas antes del amanecer valen más, y a la gente le da por saltar hogueras, cosa que el resto del año no hace.', options: {
    fire: ['Encender la hoguera', 'Todos recuperan 10 de maná, aunque siempre hay alguien que se chamusca y pierde 5 de salud.', 'Arde la hoguera de San Juan y se salta por turnos. {name} ha saltado un poco tarde y todavía huele a pelo quemado.'],
    herbs: ['Salir a por hierbas', 'Cada uno trae 3 hierbas, y entre todos alguna mandrágora o flor de luna. Pasar la noche fuera cuesta 6 de maná.', 'Volvemos al amanecer sin haber dormido, con {herbs} de hierbas y {qty} de {product} para el almacén.'] } },
  stars: { title: 'Lágrimas de San Lorenzo', text: 'Durante estas noches caen estrellas por todo el cielo. Todavía no se ha encontrado ninguna en el suelo, y eso que se ha buscado.', options: {
    watch: ['Subir todos al tejado', 'Mirando el cielo se aprende: 1 de Erudición para cada uno, o 2 si hay observatorio. Trasnochar cuesta 3 de maná.', 'Pasamos la noche en el tejado apuntando estrellas. Las cuentas de unos y otros no coinciden, pero algo se aprende al discutirlas.'],
    wish: ['Pedir calma', 'Durante 28 días es como si todos meditaran un poco más (0,25 meditaciones al día).', 'Quemamos cristal en el patio y pedimos un mes tranquilo. La cocinera pregunta si se puede pedir también que dejen de caer goteras.'] } },
  vintage: { title: 'Vendimia', text: 'En las viñas de la aldea faltan manos y pagan por jornal. También dejan comer uva, siempre que no se note demasiado en los cestos.', options: {
    pick: ['Ir todos a vendimiar', 'Cada uno gana 40 de oro, 6 de fruta y 1 de Vigor, a cambio de 5 de maná.', 'Volvemos de vendimiar con {gold} de oro, {fruit} de fruta y la espalda doblada. Mañana nadie querrá agacharse.'],
    oxen: ['Prestar los bueyes', 'La aldea paga 60 de oro por cada buey de piedra adulto, hasta ocho. Hay que tener al menos uno.', 'Nuestros bueyes de piedra han tirado de los carros de uva toda la semana y nos han traído {gold} de oro.'] } },
  fair: { title: 'Feria de San Miguel', text: 'La ciudad pasa una semana de feria y viene gente de todas partes a comprar. Este año se busca sobre todo {product}, que se pagará un 50 % más.', options: {
    stall: ['Poner un puesto', 'Vendiendo sin intermediarios sacaremos un 15 % más por todo durante la semana de feria.', 'Abrimos un puesto en la feria. Nos ha tocado al lado de un hombre que vende campanas y que las prueba todas.'],
    contest: ['Presentar una criatura', 'Llevamos a la mejor cuidada. El primer premio son 5 de prestigio y 500 de oro, y al jurado le gustan mucho las rarezas.', ''] } },
  souls: { title: 'Día de Difuntos', text: 'Esta noche se llevan velas al cementerio. La costumbre es saludar a los que están allí, y la prudencia aconseja no esperar respuesta.', options: {
    vigil: ['Velar en el cementerio', 'Recordar a los nuestros reconforta: da de 4 a 12 de maná a cada uno, más cuantas más tumbas haya.', ''],
    ask: ['Preguntarles algo', 'Los difuntos saben mucho y tienen tiempo: 2 de Erudición para cada uno, por 6 de maná. Hacen falta un nigromante y alguna tumba.', '{name} contesta con paciencia a todo lo que le preguntamos desde su tumba. A cambio solo quería saber quién se quedó con su habitación.'] } },
  christmas: { title: 'Navidad', text: 'Fuera nieva y dentro huele a asado desde hace días. Alguien ha colgado muérdago en lo alto de la torre y nadie se explica cómo ha llegado hasta allí.', options: {
    dinner: ['Cena de Navidad', 'Todos recuperan 10 de maná y 10 de salud.', 'Celebramos la cena de Navidad y se canta en cuatro idiomas a la vez. Al terminar descubrimos que ni siquiera era la misma canción.'],
    village: ['Repartir grano en la aldea', 'La aldea nos lo agradece y paga el doble de tributo durante 28 días.', 'Repartimos 150 de cereal en la aldea. Al día siguiente nos devuelven los sacos, lavados y con un queso dentro de uno de ellos.'] } },
};
/** Ventaja pasajera que deja una fiesta. */
export const FAVOR: Record<string, string> = { calm: 'Gracias al deseo de San Lorenzo, la escuela suma 0,25 meditaciones al día', tithe: 'La aldea está agradecida y paga el doble de tributo', sell: 'Con el puesto de la feria, todo se vende un 15 % más caro' };
const CONTEST = ['Nuestra criatura ({kind}) gana el primer premio de la feria: {prestige} de prestigio y {gold} de oro. También había una cinta, pero se la ha comido.', 'Nuestra criatura ({kind}) queda segunda en la feria y se lleva {prestige} de prestigio y {gold} de oro. Luego supimos que el jurado había desayunado con el dueño de la primera.', 'Nuestra criatura ({kind}) no gana nada en la feria. Ha pasado un buen día fuera del criadero y no parece que le importe.'];
export const ERROR: Record<string, string> = { hiring: 'Antes hay que completar la escuela con los magos que faltan.', 'no-feast': 'Ahora mismo no hay ninguna fiesta cerca.', 'feast-chosen': 'Ya habías decidido cómo celebrar esta fiesta.', 'feast-needs': 'Para celebrarlo así falta algo que la escuela todavía no tiene.', 'no-steward': 'La escuela no tiene mayordomo. Puedes nombrar a alguien en Magos.', 'too-many-hands': 'No puede llevar a tantos magos. Con más Presencia podrá con más.', 'steward-only': 'Repartir tareas así solo puede hacerlo quien lleva la mayordomía.', 'cannot-afford': 'No hay oro o materiales suficientes para esto.', 'no-room': 'No cabe más en el almacén. Vende algo o amplía el edificio donde se guarda.', 'needs-architecture-1': 'Para esto hace falta copiar antes el grimorio Arquitectura arcana I.', 'needs-architecture-2': 'Para esto hace falta copiar antes el grimorio Arquitectura arcana II.', 'max-level': 'Este edificio ya no se puede ampliar más.', 'already-building': 'Aquí ya hay una obra en marcha. Espera a que termine.', 'missing-building': 'Todavía falta construir el edificio donde se hace esto.', 'needs-specialist': 'Ahí solo puede trabajar alguien con la especialidad adecuada.', 'already-specialist': 'Ya tiene una especialidad, y es para siempre.', 'low-skill': 'Todavía no tiene habilidad suficiente. Mejorará si practica o si va al aula.', 'not-for-apprentices': 'Los aprendices aún no pueden hacer esto. Tendrán que terminar antes su aprendizaje.', 'archmage-only': 'Dirigir la escuela es cosa del Archimago y de nadie más.', 'archmage-cannot-copy': 'Quien lleva el sombrero de Archimago no tiene tiempo de copiar.', 'not-enough': 'No queda suficiente en el almacén.', 'no-pen-room': 'En el criadero no cabe ninguna más.', 'needs-site': 'Antes hay que elegir una parcela en el plano.', 'site-taken': 'Esa parcela ya está ocupada. Elige otra que esté libre.', away: 'Ahora está de viaje. Tendrás que esperar a que vuelva.', 'only-mages-travel': 'Los caminos no son para aprendices ni para el Archimago: solo viajan los magos.', ill: 'Está en cama y no puede salir de viaje hasta que se recupere.', 'no-griffin': 'No hay ningún grifo libre en este momento.', 'no-permit': 'Primero hay que pedir por carta el permiso de esa escuela.', 'needs-friends': 'Un nivel IV solo lo prestan a los amigos. Hay que llegar a 70 de amistad.', 'have-book': 'Ese grimorio ya está en nuestra biblioteca.', 'already-copying': 'Ya hay alguien copiando ese grimorio.', 'needs-previous': 'Hay que tener antes el nivel anterior de ese grimorio.', 'letter-pending': 'Ya hay una carta de camino. Espera a que contesten.', 'have-permit': 'El permiso que nos dieron sigue en vigor.', 'no-election': 'Ahora no hay elecciones, o no hemos presentado candidatura.', 'not-candidate': 'Solo pueden presentarse las escuelas con más puntos de la región.', 'not-magister': 'Eso solo puede hacerlo la escuela que tiene el cargo de Magíster.', 'empty-treasury': 'En las arcas de la región no hay bastante oro para eso.', 'plot-busy': 'En ese bancal ya hay algo creciendo.', 'have-upgrade': 'Esa mejora ya está puesta.', 'low-prestige': 'Hace falta más prestigio, que se gana cumpliendo metas.', 'swap-later': 'Esa meta la cambiaste hace poco. Deja pasar unos días antes de pedir otra.', 'bad-argument': 'Eso no se puede hacer ahora mismo.' };

/** Pasado de cada mago: lo que cuenta al llegar. */
export const ORIGIN: Record<string, string> = {
  mill: 'Se crió en un molino y todavía habla a gritos.',
  quarry: 'Picaba piedra para una catedral que sigue sin tejado.',
  smithy: 'Tiraba del fuelle en una herrería, y no le asusta ni el calor ni el ruido.',
  ferry: 'Pasaba gente en barca de una orilla a otra, a fuerza de remo.',
  charcoal: 'Viene de una familia de carboneros, y todavía lava aparte los cuellos de las camisas.',
  porter: 'Cargaba sacos en un mercado y aún calcula a ojo lo que pesa la gente.',
  plough: 'Araba tierras de otro con un buey que también era de otro.',
  digger: 'Cavaba pozos, hasta que uno le salió seco a cuarenta varas y decidió que ya había bajado bastante.',
  salt: 'Rompía sal en una salina y no se ha vuelto a quejar de la comida sosa.',
  walls: 'Pasó cuatro años guardando un castillo que nadie quiso atacar.',
  whale: 'Pasó siete años en un ballenero. Solo vio dos ballenas, y una de ellas venía a por el barco.',
  butcher: 'Despiezaba reses en la plaza los días de mercado, y nadie le regateaba dos veces.',
  shepherd: 'Guardaba cabras en la montaña. Perdió una en nueve años y aún pregunta por ella.',
  juggler: 'Hacía juegos de manos en las ferias, hasta que alguien contó las monedas.',
  bakery: 'Trabajó en una panadería, de la que conserva las quemaduras y la costumbre de madrugar.',
  ribbon: 'Tejía cintas en el telar de su abuela, que deshacía por la noche las que no le gustaban.',
  nets: 'Remendaba redes en la playa y aprendió a hacer nudos antes que a leer.',
  bees: 'Cuidaba las colmenas de su tía y sabe moverse despacio.',
  glass: 'Soplaba vidrio en un taller hasta que se vino abajo el horno.',
  saddler: 'Cosía sillas de montar para gente que tardaba en pagar.',
  candles: 'Hacía velas de sebo para la gente corriente, porque las de cera eran para la iglesia.',
  snares: 'Ponía lazos para conejos en el monte de un señor que no lo sabía.',
  lutes: 'Construía laúdes muy buenos que casi nadie podía pagar, y el último lo cambió por unas botas.',
  mint: 'Acuñaba moneda en una ceca. Al salir, cada tarde, le miraban hasta los zapatos.',
  well: 'En su pueblo el pozo se heló en agosto. Hubo una reunión y le pidieron que se marchara.',
  belfry: 'Dormía en un campanario donde la campana sonaba sola.',
  witch: 'Pasó tres inviernos aprendiendo con una bruja, y desde entonces no se escriben.',
  eclipse: 'Nació durante un eclipse, y la comadrona cobró el doble por trabajar a oscuras.',
  siblings: 'Tiene seis hermanos mayores, y ninguno quería dormir en su cuarto.',
  dreams: 'Hablaba en sueños y acertaba el tiempo del día siguiente.',
  rain: 'Cobraba por traer la lluvia. Dos pueblos quisieron que devolviera el dinero y otro, que parase.',
  dowser: 'Encontraba agua con una vara de avellano, y los pueblos secos todavía le mandan cartas.',
  ruins: 'Creció junto a unas ruinas donde las ovejas no querían pastar.',
  amulets: 'Vendía amuletos por los caminos. Tardó en darse cuenta de que algunos funcionaban.',
  hermit: 'Le subía la comida a un ermitaño, que un día bajó a darle su libro.',
  mirror: 'Rompió un espejo con solo mirarlo, y como había tres testigos no pudo quedarse en el pueblo.',
  ledger: 'Llevaba las cuentas de un mercader de lana, que no siempre quería que cuadrasen.',
  convent: 'Entró en un convento y salió a los dos meses, por la ventana.',
  barber: 'Ayudaba a un barbero que también sacaba muelas, y sabe calmar a quien está a punto de gritar.',
  letters: 'Escribía cartas para quien no sabía escribir. Casi todas eran de amor o de deudas.',
  hospital: 'Fregaba suelos en un hospital y se quedaba a escuchar a los médicos.',
  binder: 'Cosía libros en un taller y los leía antes de entregarlos.',
  herbs: 'Molía hierbas para un boticario y aprendió cuáles no hay que probar.',
  stars: 'Apuntaba eclipses para un astrónomo casi ciego.',
  toledo: 'Barría en Toledo la sala donde traducían libros del árabe, cada día más despacio.',
  law: 'Estudiaba leyes en Bolonia hasta que se acabó el dinero de su padre.',
  keys: 'Guardaba la llave de una biblioteca con once libros.',
  tutor: 'Enseñaba a leer a los nueve hijos de un mercader, todos a la vez y en la misma mesa.',
  crier: 'Pregonaba el pescado en el puerto, y cuando habla en voz baja aún se le oye desde la cocina.',
  noble: 'Viene de familia noble, pero de la rama que heredó el apellido y nada más.',
  inn: 'Servía mesas en una posada y sabe mandar callar a un borracho.',
  steward: 'Llevaba una casa con más deudas que habitaciones.',
  preacher: 'Predicó en las plazas hasta que llovió tres domingos seguidos.',
  midwife: 'Ayudaba a la partera del pueblo, y allí mandaba la partera.',
  stage: 'Hacía de rey en una compañía de cómicos, y a veces se le olvida que ya no lo es.',
  horses: 'Vendía caballos en las ferias. Algunos tenían los años que decía.',
  captain: 'Mandó una compañía de doce soldados y volvió con los doce, que es de lo que más orgullo le da.',
  boundary: 'En su aldea le llevaban las disputas por las lindes.',
  eldest: 'Crió a cinco hermanos pequeños, y se cenaba a la hora.',
  toll: 'Cobraba el peaje de un puente. Una vez hizo pagar a un obispo.',
  turns: 'Repartía el agua de las acequias, un oficio en el que nadie está nunca contento con su turno.',
  pilgrim: 'Ha hecho dos veces el camino de Santiago, la segunda por no preguntar.',
  ship: 'Pasó seis años en un barco genovés, donde cada marinero maldecía en una lengua distinta.',
  contracts: 'Traducía contratos entre mercaderes que no se fiaban el uno del otro.',
  port: 'Creció en un puerto y aprendió a contar en cuatro lenguas antes que a nadar.',
  envoy: 'Hizo de intérprete en una embajada, y asegura que la guerra empezó igual aunque tradujo todo bien.',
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
  vigor: ['Subió un baúl enorme a su cuarto sin pedir ayuda, y solo al abrirlo vio que era de otra persona.', 'Abre las puertas atrancadas sin notar que lo estaban.', 'Partió un poco de leña para entrar en calor y dejó hecha la del mes.', 'Cambió de sitio la mesa del comedor porque le daba el sol.', 'Trajo dos cubos de agua del río y no derramó nada.', 'Se quedó con el pomo de una puerta en la mano, y es el segundo desde que ha llegado.', 'Llegó a pie desde tres pueblos más allá y preguntó dónde dejaba el saco.', 'Sacó un carro del barro a empujones, mientras los bueyes miraban.', 'Aprieta tanto los tapones que hay que pedirle que los abra.', 'Levantó el arcón de la entrada para barrer debajo.', 'Parte las nueces con los dedos y las reparte.', 'Bajó una estantería por la escalera con los libros puestos.'],
  dexterity: ['Contaba las ovejas de su vecino sin fallar una, y el vecino acabó mudándose.', 'Pela nueces con una mano mientras pasa las páginas con la otra.', 'La primera noche arregló la cerradura de su cuarto. Nadie había dicho que estuviera rota.', 'Ató el fardo del burro con un nudo que nadie sabe deshacer.', 'Cazó una mosca al vuelo y la soltó fuera.', 'Se cosió la manga mientras le enseñaban el dormitorio.', 'Talla cucharas con los restos de la leña.', 'Sirvió la sopa a toda la mesa sin manchar el mantel.', 'Sacó un anillo del pozo con un hilo y un anzuelo.', 'Afiló los cuchillos de la cocina tan bien que esa semana hubo dos cortes.', 'Hace pájaros doblando recortes de pergamino.', 'Cruzó el patio con seis huevos en las manos y llegaron los seis.'],
  talent: ['Las velas de su mesa duran más que las otras.', 'Los gatos se le quedan mirando un poco por encima de la cabeza.', 'Bajó a cenar con guantes la víspera de la nevada.', 'La lumbre de su cuarto prende a la primera, aunque la leña esté mojada.', 'Dice quién llama a la puerta antes de que llamen.', 'Si te fijas bien, su sombra llega siempre un poco tarde.', 'Se le enfría la sopa más despacio que a los demás.', 'Encontró el dedal de la cocinera sin levantarse de la silla.', 'Cuando estornuda se apagan dos candiles.', 'Los cuervos del tejado cambian de ventana cuando cambia de cuarto.', 'Soñó con la gotera del desván dos noches antes de que la hubiera.', 'La tinta se le seca antes de soplar.'],
  erudition: ['Ha corregido una fecha en el cartel de la entrada.', 'Pregunta de dónde sale cada cosa y apunta quién se lo dijo.', 'En su pueblo solo había cuatro libros, y ya ha encontrado motivos para discutir con todos.', 'Ha ordenado los tarros de la despensa por fecha.', 'Corrigió la suma de un mercader, a favor del mercader.', 'Lleva un cuaderno para las preguntas y otro para las respuestas. El segundo está casi en blanco.', 'Se sabe el nombre de todas las hierbas del camino.', 'Se leyó las normas de la escuela y encontró dos que se contradicen.', 'Mide la sombra del patio todas las mañanas.', 'En su equipaje había tres libros y una sola camisa.', 'Calculó cuántos escalones tiene la torre sin subirla.', 'Pide que le repitan las recetas con las cantidades.'],
  presence: ['Cuando se levanta de la mesa, se levantan los demás.', 'Vino en carro desde muy lejos y el carretero no quiso cobrar.', 'Se sentó por error en la silla del Archimago y nadie dijo nada.', 'Preguntó quién mandaba aquí y se hizo un silencio incómodo.', 'Puso paz entre dos vecinos que llevaban un año sin hablarse.', 'Cuando cuenta algo, la cocinera deja de remover.', 'Regateó en la posada hasta que le pagaron el desayuno.', 'Los perros se sientan cuando pasa.', 'Pidió silencio en el comedor y lo consiguió.', 'El correo le entrega a su nombre las cartas de toda la escuela.', 'El día que llegó ya le habían pedido consejo tres personas.', 'Repartió los sitios de la mesa sin que nadie se lo pidiera.'],
  scripts: ['Habla con cada mercader en la lengua del mercader.', 'Canta en un idioma y no sabe decir cuál es.', 'Lee los sellos de las cartas ajenas, y cuando se le mira mal dice que es por practicar.', 'Lee de derecha a izquierda cuando tiene prisa.', 'Habla en sueños, y por la noche se le oye discutir en dos idiomas.', 'Apunta las palabras nuevas en la manga.', 'Sabe de qué pueblo es cada uno por cómo pide el pan.', 'Tradujo la inscripción de la fuente, que todos creíamos una bendición y resultó ser una receta.', 'Imita el acento de cualquiera, y a más de uno no le ha hecho gracia reconocerse.', 'Corrige la gramática de las cartas que llegan.', 'Escribe su nombre en cuatro alfabetos.', 'Entendió al buhonero, que llevaba años sin que nadie le entendiera.'],
  founder: ['Dirigió otra escuela hasta que discutió con todos los maestros la misma tarde.', 'Trae dos baúles de libros y lo que queda de una herencia, que cabe en el tercero.', 'Preguntó por qué la peña había salido tan barata, y es la primera persona a la que se le ocurre.', 'Estuvo a punto de dirigir la mejor escuela de la región, y todavía cuenta por qué no pudo ser.'],
};
/** Rasgos: nombre en masculino y femenino, y qué hacen. */
export const TRAIT: Record<string, [string, string, string]> = {
  earlyBird: ['Madrugador', 'Madrugadora', 'Las mañanas se le dan bien: rinde un 15 % más al Alba, pero en la Vigilia se le cierran los ojos y rinde un 10 % menos.'], nightOwl: ['Trasnochador', 'Trasnochadora', 'Trabaja mejor de noche: rinde un 20 % más en la Vigilia y un 15 % menos al Alba.'],
  glutton: ['Glotón', 'Glotona', 'Come el doble que los demás, aunque lo devuelve en los trabajos de Vigor, donde rinde un 15 % más.'], ironStomach: ['Estómago de hierro', 'Estómago de hierro', 'Puede comer cualquier cosa. Ni la comida equivocada ni las setas malas le hacen daño.'],
  quiet: ['Amigo del silencio', 'Amiga del silencio', 'Como no se distrae con nada, sus meditaciones valen un 25 % más. En el aula habla poco, y sus alumnos llegan a 10 puntos menos.'], clumsy: ['Torpe con las bestias', 'Torpe con las bestias', 'Cuida a las criaturas un 40 % peor, y ellas lo saben.'],
  beastFriend: ['Buena mano con las bestias', 'Buena mano con las bestias', 'Cuida a las criaturas un 35 % mejor, así que viven más y enferman menos.'], wanderer: ['Andariego', 'Andariega', 'Conoce los atajos y hace los viajes en tres cuartas partes del tiempo. A cambio, no le gusta sentarse y sus meditaciones valen un 10 % menos.'],
  gloomy: ['Melancólico', 'Melancólica', 'Las malas rachas le afectan más, y cuando le baja el maná pierde un punto extra. La tristeza le va bien a la caligrafía: copia un 15 % más.'], curious: ['Curioso', 'Curiosa', 'Aprende un 35 % más deprisa porque lo toca todo, y por lo mismo se accidenta el doble en el bosque.'],
  steadyHand: ['Pulso firme', 'Pulso firme', 'No le tiembla la mano, y se nota al copiar y en el taller, donde rinde un 12 % más.'], hardy: ['Robusto', 'Robusta', 'Aguanta más que nadie: tiene 10 puntos más de salud.'],
  sickly: ['Enfermizo', 'Enfermiza', 'Tiene 10 puntos menos de salud. Como ha pasado media vida en la cama con un libro, aprende un 15 % más deprisa.'], greenThumb: ['Buena mano con las plantas', 'Buena mano con las plantas', 'Todo lo que planta sale adelante, y en el huerto rinde un 25 % más.'],
  lazy: ['Comodón', 'Comodona', 'En los trabajos de Vigor rinde un 15 % menos. Sentarse sin hacer nada se le da muy bien, y sus meditaciones valen un 15 % más.'], chilly: ['Friolero', 'Friolera', 'En invierno se pasa el día buscando la chimenea y rinde un 12 % menos.'],
  charmer: ['Encantador', 'Encantadora', 'Cae bien allá donde va: sus visitas dan un 60 % más de amistad y tiene un 8 % más de probabilidad de aprobar los exámenes.'], loner: ['Solitario', 'Solitaria', 'Rinde un 12 % más cuando nadie hace lo mismo en esa parte del día, y un 10 % menos si tiene compañía.'],
  chatterbox: ['Parlanchín', 'Parlanchina', 'Distrae a quien trabaja a su lado, que rinde un 7 % menos. En las visitas, en cambio, hace un 40 % más de amistad.'], goodFellow: ['Buena compañía', 'Buena compañía', 'Da gusto trabajar a su lado, y quien lo hace rinde un 7 % más.'],
};
/** Cómo se le descubre cada rasgo y costumbres suyas. */
export const HABIT: Record<string, [string[], string[]]> = {
  earlyBird: [['{name} lleva semanas levantándose antes que el gallo, y al gallo se le empieza a notar molesto.', '{name} propone reunirse al Alba y luego pregunta por qué no va nadie.'],
    ['{name} ha barrido el patio antes del Alba y ha despertado a todo el dormitorio.', 'Cuando sonó la campana, {name} ya volvía del río.', '{name} nos ha dado las buenas noches cuando todavía era de día.']],
  nightOwl: [['Ya sabemos quién gasta las velas de la biblioteca: {name} no se acuesta nunca.', 'Los ruidos de madrugada no eran de la lechuza de la torre, sino de {name}, que trabaja mejor de noche.'],
    ['{name} ha bajado a desayunar cuando los demás estábamos comiendo.', '{name} ha llegado a la clase del Alba con la capa del revés.', 'A medianoche había luz en un solo cuarto, el de {name}.']],
  glutton: [['Faltaban raciones en la cocina y nadie decía nada, hasta que {name} ha confesado con la boca llena.', 'La cocinera ha empezado a contar los panes por la mañana, así que {name} ha empezado a comérselos de noche.'],
    ['{name} ha preguntado si sobraba guiso. Quedaba para seis, y ya no queda.', '{name} se ha ofrecido a ayudar en la cocina y ha ayudado, sobre todo, a terminar el guiso.', 'Han puesto a {name} en la punta de la mesa, lejos de la olla.']],
  ironStomach: [['{name} se ha comido el viernes las gachas del martes y está perfectamente.', 'Toda la mesa pasó mala noche por culpa de las setas, menos {name}, que había repetido.'],
    ['{name} se ha terminado un queso que íbamos a enterrar.', '{name} ha desayunado unas sobras que había en un cubo. El cubo era el del cerdo, que se ha quedado sin nada.', 'La leche se había cortado, pero {name} se la ha bebido y dice que así está mejor.']],
  quiet: [['{name} lleva tres días sin decir una palabra y asegura, por escrito, que está muy bien.', 'Hemos tardado un buen rato en darnos cuenta de que {name} estaba en la sala, y llevaba allí toda la tarde.'],
    ['{name} se ha cambiado de mesa porque alguien masticaba.', '{name} ha contestado hoy a una pregunta que le hicimos el jueves.', '{name} ha engrasado la bisagra del comedor sin que nadie se lo pidiera.']],
  clumsy: [['Una gallina ha perseguido a {name} por todo el patio, y por lo visto no es la primera vez.', '{name} entró a dar de comer a los gansos y salió por la ventana.'],
    ['{name} ha intentado acariciar a la cabra, que no estaba de acuerdo y se lo ha hecho saber.', 'Un ganso guarda el camino del huerto y solo deja pasar a los que no son {name}.', '{name} se acordó por fin de cerrar la puerta del criadero, pero se había quedado dentro.']],
  beastFriend: [['Las criaturas siguen a {name} hasta la puerta del comedor.', 'El ganso que muerde a todo el mundo se ha dormido en las rodillas de {name}.'],
    ['{name} ha dejado su manta en el criadero y ha dormido con la capa.', '{name} habla con las cabras y espera a que terminen.', 'Hemos encontrado una gallina en el cuarto de {name}, que asegura que solo ha entrado un momento. Tiene ya su cojín.']],
  wanderer: [['{name} dijo que salía a estirar las piernas y volvió del pueblo de al lado.', 'Mandamos a {name} a la aldea y preguntó si se podía ir por el camino largo.'],
    ['{name} se ha comprado otras botas porque ya ha gastado dos pares en lo que va de año.', '{name} ha dibujado un mapa del valle con todas las fuentes.', '{name} ha cenado de pie junto a la ventana, mirando al camino.']],
  gloomy: [['{name} pasa las tardes mirando llover y escribiendo, y de momento nadie se ha atrevido a pedirle que lo lea.', 'Le contamos un chiste a {name}. Dijo que a su tío le pasó algo parecido y que lo enterraron en marzo.'],
    ['{name} ha mirado al cielo, que estaba despejado, y ha dicho que mañana hará peor día.', '{name} ha regado las flores del cementerio y ha vuelto de mejor humor.', 'Hacía un sol estupendo hasta que {name} ha comentado que no duraría.']],
  curious: [['{name} ha metido la mano en un hueco del muro para ver qué había, y lo que había era un tejón.', '{name} ha preguntado qué hay detrás de la puerta cerrada, y después qué había.'],
    ['{name} ha desmontado el reloj de sol para ver cómo funciona, y ahora no sabemos qué hora es.', '{name} ha probado la tinta de todos los frascos y nos avisa de que la negra es la peor.', '{name} se ha subido al tejado para averiguar de dónde salía el humo, y ha confirmado que de la chimenea.']],
  steadyHand: [['{name} ha trazado sin regla una línea tan recta que la estamos enseñando a las visitas.', '{name} ha partido una vela en doce trozos iguales, y lo sabemos porque los hemos medido.'],
    ['{name} ha enhebrado una aguja a la primera, a oscuras.', '{name} ha servido trece copas al ras y no ha caído una gota.', '{name} ha dibujado un círculo perfecto a mano, y ahora nadie sabe para qué compramos el compás.']],
  hardy: [['A {name} le ha caído una viga en el pie, y lo que hemos tenido que cambiar es la viga.', 'Mientras caía granizo y todos corríamos a cubierto, {name} ha terminado de tender la ropa.'],
    ['{name} se ha bañado en el río como todas las mañanas, sin preguntar en qué mes estamos.', '{name} se ha quitado una astilla con los dientes y ha seguido hablando.', '{name} ha dormido en el patio porque dentro hacía calor, y al despertar tenía escarcha en las cejas.']],
  sickly: [['{name} ha pasado por la enfermería tantas veces que ya tiene taza propia.', '{name} nota el cambio de tiempo en una rodilla y el de estación en las dos.'],
    ['{name} ha estornudado al abrir un libro y se ha llevado el libro a la cama.', '{name} ha vuelto de la enfermería con un jarabe y otro para después del jarabe.', '{name} ha leído un tratado de medicina y cree tener los cuatro primeros capítulos.']],
  greenThumb: [['{name} plantó un hueso de cereza en una bota y ha salido un cerezo.', 'Hace tiempo tiramos una maceta seca que {name} recogió sin decir nada, y ahora nos sentamos a su sombra.'],
    ['{name} ha pedido un rincón del patio para sus calabazas.', '{name} ha estado media tarde quitando caracoles y dejándolos en el huerto del vecino.', 'Han brotado los mangos de las azadas que usa {name}.']],
  lazy: [['{name} ha pasado la tarde buscando la postura para empezar a trabajar.', '{name} conoce todos los bancos de la escuela y cuál tiene sol a cada hora.'],
    ['Han encontrado a {name} en la leñera, durmiendo sobre la leña sin partir.', '{name} ha inventado una forma de barrer sentándose.', '{name} salió ayer a buscar la escoba y todavía no ha vuelto.']],
  chilly: [['{name} lleva tres túnicas puestas, una encima de otra, y dos eran nuestras.', 'Llevábamos toda la mañana buscando al gato de la cocina y estaba debajo de la manta de {name}, dando calor.'],
    ['{name} ha ido acercando su cama a la cocina un palmo cada noche, y ya casi estorba.', '{name} ha asistido a la clase con una manta y un ladrillo caliente.', '{name} nos ha preguntado cuánto falta para el verano y, al oír la respuesta, se ha vuelto a la cama.']],
  charmer: [['{name} bajó a la aldea por sal y volvió con sal, dos quesos y una invitación de boda.', 'El recaudador vino a cobrar, se quedó a cenar con {name} y se marchó tan contento que se olvidó del dinero.'],
    ['La molinera ha vuelto a preguntar por {name}, y esta semana ya van tres veces.', 'Ha llegado una carta perfumada para {name}, y por la tarde otra igual de perfumada pero con distinta letra.', '{name} ha conseguido que el herrero sonría, y ha subido gente de la aldea a comprobarlo.']],
  loner: [['{name} cena en la escalera porque dice que en el comedor hay eco, y con eco se refiere a nosotros.', '{name} ha pedido el cuarto del fondo, el que no tiene ventana ni vecinos.'],
    ['{name} ha esperado a que se vaciara el patio para cruzarlo.', '{name} ha felicitado las fiestas a todos con una nota debajo de la puerta.', '{name} ha salido a buscar setas en cuanto ha visto llegar visita.']],
  chatterbox: [['{name} ha contado la misma historia a tres personas, y las tres estaban en la misma mesa.', '{name} acompañó a un mercader hasta la puerta, que está a treinta pasos, y tardaron dos horas en llegar.'],
    ['La tarde de copia ha cundido poco, porque {name} había recibido noticias de su prima y eran largas.', '{name} le ha contado su infancia al pregonero, que ha pedido un vaso de agua.', '{name} ha guardado un secreto desde el desayuno hasta la comida.']],
  goodFellow: [['Desde que llegó {name} hay menos discusiones en la mesa del fondo.', 'Había dos que no se hablaban, hasta que {name} los sentó juntos a pelar habas, y al tercer cesto ya estaban hablando.'],
    ['{name} ha hecho la guardia de otro y no lo ha dicho.', '{name} ha remendado la capa de un compañero mientras dormía.', '{name} ha repartido su postre diciendo que no le gustaba, y sabemos perfectamente que le gusta.']],
};
const APT: Record<string, string> = { vigor: 'el trabajo de fuerza', dexterity: 'todo lo que se hace con las manos', talent: 'la magia', erudition: 'el estudio', presence: 'mandar', scripts: 'aprender idiomas' };

export const LINES: Record<string, string[]> = {
  'school.founded': ['{school} vuelve a abrir sus puertas. A la ceremonia asisten los cinco magos de la casa y una cabra que pasaba por allí y se quedó hasta el final.'],
  'school.up': ['La escuela alcanza el nivel {level}. Ahora nos conoce más gente, y mantener la casa también cuesta más.'], 'school.down': ['La escuela baja al nivel {level}. En la cena todos lo sabíamos y nadie ha sacado el tema.'],
  'mage.settled': ['{name} ya ha encontrado su sitio y estrena ropa de trabajo.', '{name} ha dejado de esperar en la puerta, porque por fin tiene un oficio.', 'A {name} le hemos dado una tarea fija y una percha con su nombre.'],
  'album.opened': ['Empezamos el libro de la escuela. Entre los papeles viejos y lo que recuerda cada uno, ya salen {qty} apuntes.'],
  'album.deed': ['Esto va al libro de la escuela: {deed}. {told} Da {prestige} de prestigio.'],
  'album.half': ['En el libro de la escuela ya tenemos la mitad de «{series}». Da {prestige} de prestigio.'],
  'album.done': ['Hemos completado una serie del libro de la escuela: {series}. {boon} Da {prestige} de prestigio.'],
  'album.rare': ['Ha aparecido una rareza en el criadero: {rare}. Hemos ido todos a verla, y con la emoción nadie ha cerrado la valla.'],
  'feast.open': ['Se acerca una fecha señalada: {feast}. Quedan {days} días para decidir cómo la celebramos.'], 'feast.passed': ['{feast} pasa como un día cualquiera, porque al final no preparamos nada.'],
  'steward.named': ['{name} se encarga desde hoy de repartir las tareas. Ha pedido una mesa para trabajar y ha vuelto con la del comedor.', '{name} lleva desde hoy el reparto de tareas y un manojo de llaves del que sobran tres.'],
  'steward.gone': ['La escuela se ha quedado sin mayordomo. Cada cual seguirá con lo último que le mandaron hasta que se nombre a otra persona.'],
  'steward.guard': ['Como hace días que no aparece nadie con autoridad, {name} se ha puesto a organizar también al resto.', '{name} lleva tiempo sin noticias de la dirección y ha empezado a decidir por todos.'],
  'steward.calm': ['{mage} ya no podía con su alma, y {name} le ha mandado a meditar en vez de a trabajar.', '{name} ha visto a {mage} con mala cara y le ha puesto a meditar hasta que se reponga.'],
  'steward.heal': ['Había enfermos sin atender y {name} ha mandado a {mage} a cuidarlos.'],
  'steward.tend': ['El criadero estaba sin nadie, así que {name} ha mandado allí a {mage}.'],
  'steward.potion': ['{name} ha bajado a la bodega a por una poción para {mage}, que la necesitaba.'],
  'steward.sold': ['No quedaba oro para la cena, y {name} ha vendido {product} ({qty}) para poder comprarla.'],
  'steward.bill': ['{name} ha gastado {gold} de oro en compras para la casa y nos trae la cuenta ya hecha.', 'Las compras de {name} suman {gold} de oro. Hay recibo de todo menos del queso.'],
  'mage.arrived': ['{name} ha oído hablar de la escuela y pide plaza.', 'Ha llegado {name} con una bolsa pequeña y los pies mojados, y le hemos hecho sitio junto al fuego.', '{name} se presenta en la puerta, echa un vistazo y decide quedarse.'],
  'mage.promoted': ['{name} termina el aprendizaje. Ya puede copiar grimorios y quejarse en las reuniones.'],
  'mage.left': ['{name} se ha marchado de noche, sin despedirse. En la cama había una nota que decía que así no se puede vivir. Convendría subir el maná de los demás.'], 'mage.expelled': ['{name} ya no pertenece a la escuela. Esta noche se ha cenado en silencio.'],
  'mage.enlightened': ['{name} ha alcanzado la iluminación durante la Vigilia y nos ruega que no hagamos ruido.', '{name} ha alcanzado la iluminación. Por la mañana ha bajado a desayunar gachas, como siempre.', 'Esta noche había luz en el cuarto de {name} y no era de ninguna vela: ha alcanzado la iluminación.', '{name} ha alcanzado la iluminación y pregunta si hoy hay que trabajar igual. Le hemos dicho que sí.'],
  'mage.starving': ['{name} se ha acostado sin cenar porque en la despensa no quedaba nada.', 'Hoy no hubo cena para {name}, y así se pierde la salud muy deprisa.'], 'mage.poisoned': ['Las setas que comió {name} se parecían mucho a las buenas, pero eran de las otras.'],
  'mage.ill.mild': ['{name} tose desde ayer y trabaja más despacio.', '{name} no se encuentra bien. Con un sanador se recuperaría antes.'], 'mage.ill.severe': ['{name} guarda cama con fiebre alta y necesita que alguien le cuide.'], 'mage.ill.critical': ['{name} está muy grave. Si no recibe ayuda pronto, no saldrá adelante.'], 'mage.cured': ['{name} se ha recuperado y mañana vuelve a su tarea.', '{name} ya está bien, y lo sabemos porque ha vuelto a protestar por la sopa.'],
  'mage.death.illness': ['Ha muerto {name}, a los {age} años, después de una enfermedad. Esta noche hemos dejado su sitio puesto en la mesa.'], 'mage.death.age': ['{name} ha muerto mientras dormía, a los {age} años. Había dejado los libros en orden, como si lo supiera.'],
  'mage.gift': ['Después de medio año de trabajo ya no hay duda: a {name} se le da bien {skill}.'],
  'archmage.new': ['{name} dirige ahora la escuela. El sombrero le baila un poco, pero dicen que eso se arregla con los años.'], 'heal.harm': ['{name} ha atendido a {patient} con la mejor intención, pero ha salido peor de lo que entró.'],
  'study.necromancer': ['{name} se hace nigromante. Nadie tiene nada en contra, aunque le hemos puesto la mesa aparte.'], 'study.astrologer': ['{name} estudia los astros y, de tanto mirar hacia arriba, ya ha tropezado dos veces con el mismo cubo.'], 'study.summoner': ['{name} ha aprendido a invocar criaturas. La lección de cómo devolverlas es el año que viene.'], 'study.runesmith': ['{name} ya sabe grabar runas, y ha terminado los estudios con los diez dedos.'],
  'summon.done': ['{name} ha dibujado bien el círculo y ha acudido justo lo que llamaba: {kind}.'], 'summon.odd': ['A {name} le ha salido del círculo algo que no era lo que llamaba. Por suerte se ha ido por su cuenta, dando un portazo.'],
  'gather.rare': ['{name} vuelve del bosque con una sonrisa enorme, porque ha encontrado {product}.'], 'gather.accident': ['{name} se ha caído en el bosque y vuelve cojeando.', 'A {name} le ha dado una rama en la cara por ir mirando al suelo en busca de setas.', '{name} ha encontrado el barranco del que hablaban los aldeanos, y ha sido con el pie.'],
  'garden.ready': ['En el huerto ya se puede cosechar: {product}.'], 'garden.harvest': ['Hemos recogido la cosecha: {qty} de {product}.'],
  'creature.born': ['Han nacido crías en el criadero ({qty}): {kind}.'], 'creature.starved': ['En el criadero han muerto criaturas de hambre ({qty}): {kind}. Nadie les llevó de comer a tiempo.'], 'creature.ill': ['Han enfermado criaturas en el criadero ({qty}): {kind}.'], 'creature.cured': ['{name} ha pasado el día en el criadero y ha curado a una criatura: {kind}.'], 'creature.death.illness': ['En el criadero han muerto criaturas por enfermedad ({qty}): {kind}.'], 'creature.death.age': ['En el criadero han muerto criaturas de puro viejas ({qty}): {kind}. Tuvieron una buena vida.'],
  'book.done': ['{name} termina de copiar {spell} {level} y dice que mañana escribirá con la izquierda.', '{name} pone la última línea de {spell} {level} y se queda un rato mirándola.', 'Ya está copiado {spell} {level}. {name} ha pedido el día libre, y con razón.'], 'book.lost': ['{spell} {level} se ha deshecho en el estante, porque llevaba años sin que nadie lo restaurase.'],
  'building.improved': ['Ha terminado la obra en {building}, que ahora tiene una mejora: {upgrade}.'], 'building.adorned': ['Hemos puesto un adorno nuevo en {building}: {ornament}.'],
  'building.done': ['Los albañiles terminan la obra y recogen: {building}, nivel {level}.'], 'building.lost': ['{building} baja al nivel {level}, porque llevaba demasiado tiempo sin pagarse el mantenimiento.'], 'upkeep.unpaid': ['Este mes no hubo oro para el mantenimiento ({gold}), y los edificios empiezan a notarlo.'],
  'apprentice.arrived': ['{name} entra de aprendiz. Su familia se despidió desde el carro, sin llegar a pararlo.', '{name} empieza de aprendiz con muchas ganas, y ya ha roto una jarra.', 'Han dejado a {name} en la puerta con una carta de recomendación escrita por su madre.'],
  'trip.out.visit': ['{name} sale de visita a {rival} y lleva un queso para quedar bien.'], 'trip.out.copy': ['{name} parte hacia {rival} con pergamino para varias semanas.'], 'trip.visit': ['{name} visita {rival}. Han sido muy amables y le han enseñado los establos dos veces.', '{name} ha comido en {rival} y cuenta, sin mala intención, que allí el pan es mejor.'], 'trip.back': ['{name} ha vuelto del viaje y ya está en casa.', '{name} ha vuelto del viaje con muchas anécdotas y pocas prisas por empezar a trabajar.'],
  'trip.exam.yes': ['{name} aprueba el examen de {rival} y ya puede empezar a copiar {spell} {level}.'], 'trip.exam.no': ['{name} suspende el examen de {rival} y se vuelve sin {spell} {level}. Según cuenta, le preguntaron cosas que no entraban.'], 'trip.partial': ['{name} vuelve con {pages} páginas de {spell} {level}. Las demás se perdieron por el camino, y nadie quiere contar cómo.'], 'trip.bandits': ['Unos bandidos han parado a {name} y se han llevado el pergamino, aunque ninguno sabía leer.', 'A {name} le han robado en el camino. Al menos le dejaron las botas, porque no eran del número de nadie.'],
  'letter.permit.yes': ['{rival} nos da permiso para copiar en su biblioteca durante medio año.'], 'letter.permit.no': ['{rival} nos niega el permiso de copia, con mucha educación y muy buena letra. Con más amistad quizá cambien de idea.'], 'letter.vote.yes': ['{rival} nos promete su voto por escrito.'], 'letter.vote.no': ['{rival} no votará por nosotros, aunque nos desea suerte.'], 'letter.gift.yes': ['{rival} agradece el regalo, y pregunta con cierta cautela qué queremos a cambio.'],
  'world.closed': ['Cierra {rival}. En la puerta han colgado un cartel que dice que vuelven enseguida.'], 'world.founded': ['Abre una escuela nueva: {rival}. Habrá que mandar recuerdos.'], 'world.fair': ['Hay feria en la ciudad y durante unos días se paga más por {product}.'],
  'office.vacant': ['El cargo de Magíster ha quedado vacante, y varias escuelas ya han encargado los carteles.'], 'office.elected': ['La región ya tiene nuevo Magíster: {rival}, con {votes} de {total} votos.'], 'office.won': ['Hemos ganado las elecciones, con {votes} de {total} votos. Quien dirige la escuela es ahora Magíster de la región, y desde hoy come por dos.'], 'office.orphan': ['Sin Archimago no podemos conservar el cargo de Magíster, que queda vacante.'], 'office.deposed': ['Nos han retirado el cargo de Magíster porque la región estaba descontenta. Vinieron seis a traer el aviso, por si acaso.'], 'office.resigned': ['Hemos renunciado al cargo de Magíster. La carta habla de motivos de espalda.'], 'office.visit': ['El Magíster, de {rival}, se aloja aquí unos días. Su visita sube el maná de todos, y también se nota en la despensa.'], 'office.grant': ['Con las arcas de la región pagamos una obra en {rival}. Agradecidos, le pondrán nuestro nombre a una puerta.'],
  'guards.left': ['Los centinelas se marchan porque no han cobrado. Sin ellos es más fácil que aparezcan bandidos.'], 'store.full': ['No cabía más en el almacén y hemos perdido {qty} de {product}.'], 'store.spoiled': ['Nadie se lo comió a tiempo y se ha echado a perder: {qty} de {product}.'],
};
/** Cómo acabó cada suceso. */
const DECIDED: Record<string, string> = {
  'villageGrain.give': 'Les llenamos los sacos con 100 de cereal, y se marchan prometiendo que se acordarán.', 'villageGrain.refuse': 'Les decimos que no podemos. Se van sin discutir, pero este mes no pagarán tributo.',
  'plague.pay': 'Por 200 de oro, un hombre con un cubo acaba con el pulgón. No quiso contar qué llevaba el cubo.', 'plague.lose': 'Dejamos que pase, y se pierde parte de la cosecha.', 'plague.tonic': 'El tónico salva los bancales y, de paso, una mala hierba que ahora mide dos varas.',
  'fever.isolate': '{name} pasará cinco días a solas, con la comida en la puerta, hasta que deje de contagiar.', 'fever.risk': 'Decidimos no hacer nada, y a los dos días hay más gente tosiendo.',
  'escaped.search': 'La encontramos de madrugada, subida a un tejado y muy tranquila.', 'escaped.abandon': 'No salimos a buscarla y no la volvemos a ver.',
  'scholar.host': 'Se queda una noche. Alguien de la escuela ha aprendido palabras nuevas, aunque no todas se pueden repetir en la mesa.', 'scholar.refuse': 'Le decimos que no hay cama y sigue su camino, sin dejar de hablar.',
  'bandits.pay': 'Cobran 150 de oro, dan las gracias y nos desean buenas noches.', 'bandits.resist': 'Cerramos la puerta y esperamos a que se cansen de dar golpes.',
  'lord.potions': 'Le mandamos cinco pociones de salud, y contesta con una carta muy amable.', 'lord.pay': 'Pagamos 400 de oro para una guerra que, según nos cuentan, empezó por una vaca.', 'lord.refuse': 'Le decimos que no. Se lo ha tomado mal, y pasaremos dos meses sin tributo.',
  'bookseller.buy': 'Compramos el original por 1500 de oro, con la manta incluida.', 'bookseller.refuse': 'Le damos las gracias y se marcha con la manta y el libro.', 'chest.leave': 'Volvemos a poner la lápida en su sitio y procuramos no hablar del tema.',
};
const ROMAN = ['', 'I', 'II', 'III', 'IV'];
const low = (t: string) => t.charAt(0).toLowerCase() + t.slice(1);
/** Nombre y qué hace. */
export const UPGRADE: Record<string, [string, string]> = {
  doubleDesks: ['Atriles dobles', 'Cabe un copista más por nivel y todos copian un 10 % más rápido. Compensa si tienes a gente esperando sitio.'], newGlass: ['Vidrieras nuevas', 'Con más luz se copia un 20 % más rápido. Es la mejor opción si los sitios que hay ya te bastan.'],
  bunks: ['Literas', 'Añaden una cama por nivel, así que cabe más gente en la escuela. La de arriba se sortea.'], woolBeds: ['Colchones de lana', 'Quien duerme bien trabaja mejor: todos rinden un 5 % más en cualquier tarea y recuperan 1 punto más de salud al día.'],
  bigOven: ['Horno grande', 'Al caber más hogazas de una vez, se cocina un 30 % más.'], coldLarder: ['Despensa fría', 'La comida dura la mitad más de tiempo y, como se tira menos, también se gasta un 12 % menos.'],
  twinStill: ['Segundo alambique', 'Puede trabajar un destilador más por nivel. Solo merece la pena si tienes a quien ponerlo.'], silkFilter: ['Filtro de seda', 'Las pociones quedan más limpias, y seis de cada diez salen con una estrella más, hasta un máximo de cinco.'],
  ditch: ['Acequia', 'El agua llega sola a los bancales y cada cosecha da un 25 % más.'], greenhouse: ['Invernadero', 'Permite sembrar todo el año, también en invierno. Lo que se planta fuera de su estación da la mitad.'],
  cleanStraw: ['Paja limpia a diario', 'Con la cama limpia, las criaturas dan un 15 % más y enferman la mitad.'], loft: ['Altillo', 'Deja sitio para cuatro criaturas más por nivel, siempre que no les importe la escalera.'],
  secondHealer: ['Segunda camilla', 'Pueden sanar dos magos a la vez, que viene muy bien en los inviernos malos.'], pharmacy: ['Botica', 'Con remedios a mano, los enfermos pierden la mitad de salud cada día, y a veces se curan solos aunque no haya sanador.'],
  longBench: ['Banco largo', 'Cabe un artesano más por nivel y se fabrica un 10 % más.'], goodTools: ['Herramientas de Milán', 'Con buenas herramientas se fabrica un 20 % más. Están contadas, y el herrero de la aldea lo sabe.'],
  cushions: ['Cojines', 'Cuando no duelen las rodillas se medita mejor, y cada meditación cuenta como 1,25. Va bien a quien ya medita varias veces al día.'], hourglass: ['Reloj de cristal', 'Marca un ritmo tranquilo que se contagia a toda la casa: todos suman 0,25 meditaciones más al día, incluso quien no medita.'],
  twoPots: ['Dos calderos', 'Habiendo dos guisos cada cual come lo que le conviene, y deja de importar qué comida pide cada tarea.'], readings: ['Lecturas en la cena', 'Alguien lee en voz alta mientras los demás cenan, y cada noche todos mejoran un poco en la habilidad de su oficio.'],
  secondStone: ['Segunda muela', 'Puede trabajar un molinero más por nivel y se muele un 10 % más.'], sieve: ['Cedazo fino', 'Se aprovecha mejor el grano y sale un 25 % más de cada molienda.'],
  shelves: ['Estanterías', 'Apilando con orden caben un 25 % más de materiales.'], scales: ['Balanza buena', 'Al pesar bien se vende un 4 % más caro. Algunos mercaderes han pedido ver la balanza de cerca.'],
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
  if (d.goal) { const { prize, qty } = e.data; d.goal = low(goalText(e.data as { target: number })).replace(/\.$/, ''); return `Hemos cumplido una meta: ${d.goal}. ${gain(Number(e.data.prestige))}${prize ? ` y ${prizeText(String(prize), Number(qty))}` : ''}.`; }
  const fill = (t: string) => t.replace(/\{(\w+)\}/g, (_, k: string) => String(d[k] ?? 'Alguien'));
  if (head === 'feast' && option) {
    if (kind === 'fair' && option === 'contest') return e.data.none ? 'No teníamos ninguna criatura en condiciones para la feria, así que nos devuelven la inscripción.' : fill(CONTEST[Number(e.data.place) - 1]!);
    if (kind === 'souls' && option === 'vigil') return Number(e.data.n) ? 'Pasamos la noche de Difuntos en el cementerio, con velas, y cada cual cuenta algo de los que están allí.' : 'Llevamos velas al cementerio. Todavía no hay nadie enterrado, y volvemos a casa bastante agradecidos.';
    return e.data.full ? 'La aldea sube a ver la escuela. Una persona quería quedarse a aprender, pero no había cama para ella, así que recuperamos el dinero apartado.' : fill(FEAST[kind]!.options[option]![2]);
  }
  if (head === 'event') {
    const ev = EVENT[kind]!;
    if (!option) return `${ev.title}. ${fill(ev.text)}`;
    if (kind === 'chest' && option === 'open') return fill(failed ? '{name} abre el baúl. Dentro solo había una trampa muy antigua que, por desgracia, todavía funcionaba.' : '{name} abre el baúl con mucho cuidado y saca un original de {spell} III, algo comido por una esquina. Ya se puede copiar en casa.');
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
const ALERTS: Record<string, string> = { 'mage.death.illness': '{name} está muy grave y morirá si nadie le ayuda.', 'mage.ill.critical': '{name} está empeorando y pronto estará muy grave.', 'mage.starving': 'Queda poca comida, y pronto no habrá cena para todos.', 'creature.starved': 'En el criadero hay hambre y, si nadie les da de comer, habrá muertes: {kind}.', 'creature.death.illness': 'Una criatura enferma va a morir si no se la cura: {kind}.', 'upkeep.unpaid': 'Con el oro que queda no se podrá pagar el mantenimiento de este mes.' };
export const alertText = (e: ChronicleEntry): string => {
  const t = ALERTS[e.key];
  return t ? t.replace('{name}', String(e.data.name)).replace('{kind}', (CREATURE[e.data.kind!] ?? '').toLowerCase()) : line(e);
};
/** Pregunta que acompaña a cada oficio y cómo se dice dentro de una frase. */
export const TRADE: Record<string, { ask: string; doing: string }> = {
  materials: { ask: 'Materiales que traer', doing: 'traer materiales' }, kitchen: { ask: 'En la cocina', doing: 'trabajar en la cocina' }, workshop: { ask: 'En el taller', doing: 'trabajar en el taller' }, laboratory: { ask: 'En el laboratorio', doing: 'destilar' },
  library: { ask: 'En la biblioteca', doing: 'trabajar en la biblioteca' }, class: { ask: 'En el aula', doing: 'ir al aula' }, ritual: { ask: 'Qué invocar', doing: 'invocar' }, garden: { ask: 'En el huerto', doing: 'trabajar en el huerto' } };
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
