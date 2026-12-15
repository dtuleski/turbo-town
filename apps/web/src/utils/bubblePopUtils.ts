/**
 * Bubble Pop Spelling Game Utilities
 */

export type BubbleDifficulty = 'easy' | 'medium' | 'hard'

export interface WordChallenge {
  word: string
  hint: string
  emoji: string
}

export interface Bubble {
  id: number
  letter: string
  x: number  // percentage position
  y: number  // percentage position
  popped: boolean
  isCorrect: boolean // is this letter part of the word
  delay: number // animation delay
  color: string // radial gradient CSS for the bubble
}

const EASY_WORDS: WordChallenge[] = [
  { word: 'CAT', hint: 'A furry pet that purrs', emoji: '🐱' },
  { word: 'DOG', hint: 'A loyal pet that barks', emoji: '🐶' },
  { word: 'SUN', hint: 'It shines in the sky', emoji: '☀️' },
  { word: 'FISH', hint: 'It swims in water', emoji: '🐟' },
  { word: 'BALL', hint: 'You throw and catch it', emoji: '⚽' },
  { word: 'TREE', hint: 'It has leaves and branches', emoji: '🌳' },
  { word: 'BIRD', hint: 'It flies in the sky', emoji: '🐦' },
  { word: 'CAKE', hint: 'A sweet birthday treat', emoji: '🎂' },
  { word: 'STAR', hint: 'It twinkles at night', emoji: '⭐' },
  { word: 'FROG', hint: 'A green animal that jumps', emoji: '🐸' },
  { word: 'MOON', hint: 'You see it at night', emoji: '🌙' },
  { word: 'RAIN', hint: 'Water falling from clouds', emoji: '🌧️' },
  { word: 'BOAT', hint: 'It floats on water', emoji: '⛵' },
  { word: 'BEAR', hint: 'A big furry animal', emoji: '🐻' },
  { word: 'DUCK', hint: 'It says quack', emoji: '🦆' },
  { word: 'LAMP', hint: 'It gives you light', emoji: '💡' },
  { word: 'BOOK', hint: 'You read stories in it', emoji: '📖' },
  { word: 'BELL', hint: 'It makes a ringing sound', emoji: '🔔' },
  { word: 'KITE', hint: 'It flies with the wind', emoji: '🪁' },
  { word: 'DRUM', hint: 'You hit it to make music', emoji: '🥁' },
  { word: 'COW', hint: 'A farm animal that gives milk', emoji: '🐮' },
  { word: 'PIG', hint: 'A pink farm animal that oinks', emoji: '🐷' },
  { word: 'HEN', hint: 'A farm bird that lays eggs', emoji: '🐔' },
  { word: 'BEE', hint: 'It buzzes and makes honey', emoji: '🐝' },
  { word: 'ANT', hint: 'A tiny insect that lives in a colony', emoji: '🐜' },
  { word: 'OWL', hint: 'A bird that hoots at night', emoji: '🦉' },
  { word: 'FOX', hint: 'A clever animal with a bushy tail', emoji: '🦊' },
  { word: 'BAT', hint: 'It flies at night and hangs upside down', emoji: '🦇' },
  { word: 'BUS', hint: 'A big vehicle that carries many riders', emoji: '🚌' },
  { word: 'CAR', hint: 'It has four wheels and drives on roads', emoji: '🚗' },
  { word: 'VAN', hint: 'A small truck for people or boxes', emoji: '🚐' },
  { word: 'BIKE', hint: 'It has two wheels and pedals', emoji: '🚲' },
  { word: 'HAT', hint: 'You wear it on your head', emoji: '🎩' },
  { word: 'KEY', hint: 'It opens a lock', emoji: '🔑' },
  { word: 'EGG', hint: 'A chick hatches from it', emoji: '🥚' },
  { word: 'CUP', hint: 'You drink from it', emoji: '☕' },
  { word: 'BED', hint: 'You sleep in it', emoji: '🛏️' },
  { word: 'MAP', hint: 'It shows you the way', emoji: '🗺️' },
  { word: 'SOCK', hint: 'It keeps your foot warm', emoji: '🧦' },
  { word: 'SHOE', hint: 'You tie its laces', emoji: '👟' },
  { word: 'MILK', hint: 'A white drink from cows', emoji: '🥛' },
  { word: 'CORN', hint: 'A yellow vegetable on a cob', emoji: '🌽' },
  { word: 'LION', hint: 'A big cat with a mane', emoji: '🦁' },
  { word: 'TENT', hint: 'You sleep in it when camping', emoji: '⛺' },
  { word: 'GIFT', hint: 'A present wrapped in paper', emoji: '🎁' },
  { word: 'LEAF', hint: 'It grows on a tree branch', emoji: '🍃' },
  { word: 'ROSE', hint: 'A red flower with thorns', emoji: '🌹' },
  { word: 'CRAB', hint: 'It walks sideways on the beach', emoji: '🦀' },
  { word: 'PEAR', hint: 'A fruit shaped like a bell', emoji: '🍐' },
  { word: 'DICE', hint: 'You roll them in board games', emoji: '🎲' },
  { word: 'SNOW', hint: 'Cold white flakes in winter', emoji: '☃️' },
  { word: 'RING', hint: 'Jewelry you wear on a finger', emoji: '💍' },
]

const MEDIUM_WORDS: WordChallenge[] = [
  { word: 'GUITAR', hint: 'A stringed instrument', emoji: '🎸' },
  { word: 'PLANET', hint: 'Earth is one of these', emoji: '🪐' },
  { word: 'BRIDGE', hint: 'It crosses over water', emoji: '🌉' },
  { word: 'CASTLE', hint: 'Where kings and queens live', emoji: '🏰' },
  { word: 'ROCKET', hint: 'It flies to space', emoji: '🚀' },
  { word: 'PIRATE', hint: 'A sailor who seeks treasure', emoji: '🏴‍☠️' },
  { word: 'DRAGON', hint: 'A mythical fire-breathing creature', emoji: '🐉' },
  { word: 'JUNGLE', hint: 'A thick tropical forest', emoji: '🌴' },
  { word: 'RABBIT', hint: 'A fluffy animal with long ears', emoji: '🐰' },
  { word: 'PENCIL', hint: 'You write with it', emoji: '✏️' },
  { word: 'FLOWER', hint: 'It blooms in a garden', emoji: '🌺' },
  { word: 'TURTLE', hint: 'A slow animal with a shell', emoji: '🐢' },
  { word: 'CANDLE', hint: 'It has a flame on top', emoji: '🕯️' },
  { word: 'TROPHY', hint: 'You win it in a competition', emoji: '🏆' },
  { word: 'CAMERA', hint: 'You take photos with it', emoji: '📷' },
  { word: 'ISLAND', hint: 'Land surrounded by water', emoji: '🏝️' },
  { word: 'PARROT', hint: 'A colorful talking bird', emoji: '🦜' },
  { word: 'HAMMER', hint: 'A tool for hitting nails', emoji: '🔨' },
  { word: 'COOKIE', hint: 'A sweet baked snack', emoji: '🍪' },
  { word: 'WIZARD', hint: 'A magical person with a wand', emoji: '🧙' },
  { word: 'MONKEY', hint: 'A playful animal that swings from trees', emoji: '🐒' },
  { word: 'TOMATO', hint: 'A red fruit used in salads', emoji: '🍅' },
  { word: 'CARROT', hint: 'An orange vegetable that rabbits love', emoji: '🥕' },
  { word: 'BANANA', hint: 'A long yellow fruit you peel', emoji: '🍌' },
  { word: 'CHERRY', hint: 'A small red fruit with a pit', emoji: '🍒' },
  { word: 'ORANGE', hint: 'A round citrus fruit and a color', emoji: '🍊' },
  { word: 'POTATO', hint: 'You can mash, bake or fry it', emoji: '🥔' },
  { word: 'PEANUT', hint: 'A nut that grows underground', emoji: '🥜' },
  { word: 'CHEESE', hint: 'A food made from milk that mice love', emoji: '🧀' },
  { word: 'BURGER', hint: 'A patty in a round bun', emoji: '🍔' },
  { word: 'NOODLE', hint: 'Long thin pasta, often in soup', emoji: '🍜' },
  { word: 'PEPPER', hint: 'A vegetable that can be sweet or spicy', emoji: '🌶️' },
  { word: 'TURKEY', hint: 'A big bird with a fan of tail feathers', emoji: '🦃' },
  { word: 'LIZARD', hint: 'A small reptile that loves the sun', emoji: '🦎' },
  { word: 'SHRIMP', hint: 'A small pink sea creature', emoji: '🦐' },
  { word: 'ANCHOR', hint: 'It keeps a ship from drifting away', emoji: '⚓' },
  { word: 'MAGNET', hint: 'It pulls metal toward it', emoji: '🧲' },
  { word: 'RIBBON', hint: 'A pretty band tied in a bow', emoji: '🎀' },
  { word: 'VIOLIN', hint: 'A string instrument played with a bow', emoji: '🎻' },
  { word: 'SCHOOL', hint: 'Where you go to learn', emoji: '🏫' },
  { word: 'FOREST', hint: 'Many trees growing together', emoji: '🌲' },
  { word: 'DESERT', hint: 'A hot, dry and sandy place', emoji: '🏜️' },
  { word: 'WINTER', hint: 'The coldest season of the year', emoji: '⛄' },
  { word: 'AUTUMN', hint: 'The season when leaves fall', emoji: '🍂' },
  { word: 'TICKET', hint: 'You need one to enter a show', emoji: '🎟️' },
  { word: 'CRAYON', hint: 'A wax stick for coloring', emoji: '🖍️' },
  { word: 'GLOVES', hint: 'They keep your hands warm', emoji: '🧤' },
  { word: 'TENNIS', hint: 'A sport played with rackets and a net', emoji: '🎾' },
  { word: 'CIRCUS', hint: 'A show with clowns and acrobats', emoji: '🎪' },
  { word: 'PUZZLE', hint: 'You fit the pieces together', emoji: '🧩' },
  { word: 'LAPTOP', hint: 'A computer you can carry', emoji: '💻' },
  { word: 'SUNSET', hint: 'When the sun goes down in the evening', emoji: '🌅' },
]

const HARD_WORDS: WordChallenge[] = [
  { word: 'ELEPHANT', hint: 'The largest land animal', emoji: '🐘' },
  { word: 'BUTTERFLY', hint: 'A colorful insect with wings', emoji: '🦋' },
  { word: 'TELESCOPE', hint: 'You look at stars through it', emoji: '🔭' },
  { word: 'SUBMARINE', hint: 'A vessel that goes underwater', emoji: '🚢' },
  { word: 'PINEAPPLE', hint: 'A tropical spiky fruit', emoji: '🍍' },
  { word: 'CROCODILE', hint: 'A large reptile with big jaws', emoji: '🐊' },
  { word: 'FIREWORKS', hint: 'Colorful explosions in the sky', emoji: '🎆' },
  { word: 'SNOWFLAKE', hint: 'A tiny ice crystal from the sky', emoji: '❄️' },
  { word: 'TREASURE', hint: 'Hidden gold and jewels', emoji: '💎' },
  { word: 'DINOSAUR', hint: 'An extinct giant reptile', emoji: '🦕' },
  { word: 'UMBRELLA', hint: 'It keeps you dry in rain', emoji: '☂️' },
  { word: 'SANDWICH', hint: 'Bread with filling inside', emoji: '🥪' },
  { word: 'KANGAROO', hint: 'An Australian jumping animal', emoji: '🦘' },
  { word: 'MUSHROOM', hint: 'It grows on the forest floor', emoji: '🍄' },
  { word: 'SCORPION', hint: 'An arachnid with a stinger tail', emoji: '🦂' },
  { word: 'MOUNTAIN', hint: 'A very tall natural formation', emoji: '🏔️' },
  { word: 'SKELETON', hint: 'The bones inside your body', emoji: '💀' },
  { word: 'AVOCADO', hint: 'A green creamy fruit', emoji: '🥑' },
  { word: 'DOLPHIN', hint: 'A smart ocean mammal', emoji: '🐬' },
  { word: 'VOLCANO', hint: 'A mountain that erupts lava', emoji: '🌋' },
  { word: 'PENGUIN', hint: 'A bird that swims but cannot fly', emoji: '🐧' },
  { word: 'GIRAFFE', hint: 'The tallest animal, with a long neck', emoji: '🦒' },
  { word: 'OCTOPUS', hint: 'A sea animal with eight arms', emoji: '🐙' },
  { word: 'HAMSTER', hint: 'A small pet that runs on a wheel', emoji: '🐹' },
  { word: 'SQUIRREL', hint: 'A bushy-tailed animal that gathers nuts', emoji: '🐿️' },
  { word: 'FLAMINGO', hint: 'A pink bird that stands on one leg', emoji: '🦩' },
  { word: 'PEACOCK', hint: 'A bird with a colorful fan of feathers', emoji: '🦚' },
  { word: 'HEDGEHOG', hint: 'A small animal covered in spines', emoji: '🦔' },
  { word: 'LADYBUG', hint: 'A red beetle with black spots', emoji: '🐞' },
  { word: 'UNICORN', hint: 'A magical horse with one horn', emoji: '🦄' },
  { word: 'RACCOON', hint: 'A masked animal with a striped tail', emoji: '🦝' },
  { word: 'GORILLA', hint: 'The largest ape', emoji: '🦍' },
  { word: 'RAINBOW', hint: 'Colors in the sky after the rain', emoji: '🌈' },
  { word: 'LIGHTNING', hint: 'A bright flash in a storm', emoji: '⚡' },
  { word: 'SNOWMAN', hint: 'A figure built from snow', emoji: '⛄' },
  { word: 'BALLOON', hint: 'It floats when filled with helium', emoji: '🎈' },
  { word: 'POPCORN', hint: 'A snack you eat at the movies', emoji: '🍿' },
  { word: 'PRETZEL', hint: 'A twisted, salty snack', emoji: '🥨' },
  { word: 'PANCAKE', hint: 'A flat breakfast food with syrup', emoji: '🥞' },
  { word: 'CUPCAKE', hint: 'A small cake with frosting', emoji: '🧁' },
  { word: 'COCONUT', hint: 'A hard brown fruit with milk inside', emoji: '🥥' },
  { word: 'BROCCOLI', hint: 'A green vegetable like a tiny tree', emoji: '🥦' },
  { word: 'CUCUMBER', hint: 'A long green vegetable for salads', emoji: '🥒' },
  { word: 'TRUMPET', hint: 'A brass instrument you blow into', emoji: '🎺' },
  { word: 'SAXOPHONE', hint: 'A curved instrument often used in jazz', emoji: '🎷' },
  { word: 'TRACTOR', hint: 'A farm vehicle that pulls a plow', emoji: '🚜' },
  { word: 'AIRPLANE', hint: 'It carries people across the sky', emoji: '✈️' },
  { word: 'SATELLITE', hint: 'It circles Earth and sends signals', emoji: '🛰️' },
  { word: 'KEYBOARD', hint: 'You type on it', emoji: '⌨️' },
  { word: 'BACKPACK', hint: 'A bag you carry on your back', emoji: '🎒' },
  { word: 'SCISSORS', hint: 'A tool for cutting paper', emoji: '✂️' },
  { word: 'COMPASS', hint: 'It shows which way is north', emoji: '🧭' },
]

// ── Spanish ──────────────────────────────────────────────────────────────────
// Words use only A-Z (no accents or Ñ), because the bubbles and decoys are A-Z.

const EASY_WORDS_ES: WordChallenge[] = [
  { word: 'SOL', hint: 'Brilla en el cielo de día', emoji: '☀️' },
  { word: 'MAR', hint: 'Mucha agua salada con olas', emoji: '🌊' },
  { word: 'PAN', hint: 'Se hornea con harina', emoji: '🍞' },
  { word: 'OSO', hint: 'Un animal grande y peludo', emoji: '🐻' },
  { word: 'PEZ', hint: 'Nada en el agua', emoji: '🐟' },
  { word: 'AVE', hint: 'Tiene plumas y alas', emoji: '🐦' },
  { word: 'REY', hint: 'Lleva corona y vive en un castillo', emoji: '🤴' },
  { word: 'OJO', hint: 'Con él puedes ver', emoji: '👁️' },
  { word: 'LUZ', hint: 'Nos deja ver en la oscuridad', emoji: '💡' },
  { word: 'UVA', hint: 'Fruta pequeña que crece en racimos', emoji: '🍇' },
  { word: 'AJO', hint: 'Tiene un olor muy fuerte', emoji: '🧄' },
  { word: 'SAL', hint: 'Le da sabor a la comida', emoji: '🧂' },
  { word: 'ORO', hint: 'Metal dorado y muy valioso', emoji: '🥇' },
  { word: 'PIE', hint: 'Caminas sobre él', emoji: '🦶' },
  { word: 'BUS', hint: 'Lleva a muchos pasajeros por la ciudad', emoji: '🚌' },
  { word: 'GATO', hint: 'Una mascota que maúlla', emoji: '🐱' },
  { word: 'PATO', hint: 'Un ave que hace cuac', emoji: '🦆' },
  { word: 'LOBO', hint: 'Aúlla a la luna', emoji: '🐺' },
  { word: 'RANA', hint: 'Salta y croa', emoji: '🐸' },
  { word: 'VACA', hint: 'Nos da leche', emoji: '🐮' },
  { word: 'MONO', hint: 'Le encanta trepar a los árboles', emoji: '🐒' },
  { word: 'TORO', hint: 'Un animal fuerte con cuernos', emoji: '🐂' },
  { word: 'LORO', hint: 'Un pájaro que repite palabras', emoji: '🦜' },
  { word: 'PAVO', hint: 'Un ave grande de granja', emoji: '🦃' },
  { word: 'ROSA', hint: 'Una flor con espinas', emoji: '🌹' },
  { word: 'FLOR', hint: 'Crece en el jardín', emoji: '🌸' },
  { word: 'HOJA', hint: 'Crece en las ramas de los árboles', emoji: '🍃' },
  { word: 'PINO', hint: 'Un árbol siempre verde con agujas', emoji: '🌲' },
  { word: 'LUNA', hint: 'La ves en el cielo de noche', emoji: '🌙' },
  { word: 'NUBE', hint: 'Blanca y esponjosa en el cielo', emoji: '☁️' },
  { word: 'AGUA', hint: 'La bebes cuando tienes sed', emoji: '💧' },
  { word: 'ISLA', hint: 'Tierra rodeada de agua', emoji: '🏝️' },
  { word: 'LAGO', hint: 'Agua tranquila rodeada de tierra', emoji: '🏞️' },
  { word: 'CAMA', hint: 'Duermes en ella', emoji: '🛏️' },
  { word: 'TAZA', hint: 'Bebes chocolate caliente en ella', emoji: '☕' },
  { word: 'VASO', hint: 'Bebes agua o leche en él', emoji: '🥛' },
  { word: 'PERA', hint: 'Una fruta con forma de campana', emoji: '🍐' },
  { word: 'KIWI', hint: 'Fruta peluda por fuera y verde por dentro', emoji: '🥝' },
  { word: 'COCO', hint: 'Fruta dura con agua dentro', emoji: '🥥' },
  { word: 'SOPA', hint: 'Comida caliente que se toma con cuchara', emoji: '🍲' },
  { word: 'TACO', hint: 'Comida mexicana en una tortilla', emoji: '🌮' },
  { word: 'MIEL', hint: 'Las abejas la hacen', emoji: '🍯' },
  { word: 'JUGO', hint: 'Bebida hecha de frutas', emoji: '🧃' },
  { word: 'TREN', hint: 'Viaja sobre rieles', emoji: '🚆' },
  { word: 'AUTO', hint: 'Tiene cuatro ruedas y un volante', emoji: '🚗' },
  { word: 'MOTO', hint: 'Tiene dos ruedas y un motor', emoji: '🏍️' },
  { word: 'DADO', hint: 'Lo lanzas en los juegos de mesa', emoji: '🎲' },
  { word: 'MAPA', hint: 'Te muestra el camino', emoji: '🗺️' },
  { word: 'CASA', hint: 'El lugar donde vives', emoji: '🏠' },
  { word: 'MANO', hint: 'Tiene cinco dedos', emoji: '✋' },
  { word: 'HADA', hint: 'Un ser mágico con alas', emoji: '🧚' },
  { word: 'CAJA', hint: 'Guardas cosas dentro de ella', emoji: '📦' },
]

const MEDIUM_WORDS_ES: WordChallenge[] = [
  { word: 'CONEJO', hint: 'Animal de orejas largas que salta', emoji: '🐰' },
  { word: 'JIRAFA', hint: 'El animal más alto, con cuello largo', emoji: '🦒' },
  { word: 'GORILA', hint: 'El simio más grande', emoji: '🦍' },
  { word: 'GUSANO', hint: 'Un bichito blando que se arrastra', emoji: '🐛' },
  { word: 'PALOMA', hint: 'Ave blanca, símbolo de la paz', emoji: '🕊️' },
  { word: 'GATITO', hint: 'Un gato bebé', emoji: '🐈' },
  { word: 'CIERVO', hint: 'Animal del bosque con astas', emoji: '🦌' },
  { word: 'NUTRIA', hint: 'Nada y flota de espaldas en el agua', emoji: '🦦' },
  { word: 'IGUANA', hint: 'Reptil verde que toma el sol', emoji: '🦎' },
  { word: 'GRILLO', hint: 'Insecto que canta de noche', emoji: '🦗' },
  { word: 'BANANA', hint: 'Fruta larga y amarilla', emoji: '🍌' },
  { word: 'CEREZA', hint: 'Fruta pequeña y roja con hueso', emoji: '🍒' },
  { word: 'PEPINO', hint: 'Verdura larga y verde para ensaladas', emoji: '🥒' },
  { word: 'TOMATE', hint: 'Fruto rojo de las ensaladas', emoji: '🍅' },
  { word: 'HELADO', hint: 'Postre frío y dulce', emoji: '🍦' },
  { word: 'PASTEL', hint: 'Lo comes en tu cumpleaños', emoji: '🎂' },
  { word: 'FIDEOS', hint: 'Pasta larga y fina para la sopa', emoji: '🍜' },
  { word: 'POSTRE', hint: 'Lo comes al final de la comida', emoji: '🍮' },
  { word: 'CEREAL', hint: 'Lo desayunas con leche', emoji: '🥣' },
  { word: 'BATIDO', hint: 'Bebida fría de leche y fruta', emoji: '🥤' },
  { word: 'PELOTA', hint: 'Es redonda y rebota', emoji: '⚽' },
  { word: 'COHETE', hint: 'Viaja al espacio', emoji: '🚀' },
  { word: 'VELERO', hint: 'Barco que avanza con el viento', emoji: '⛵' },
  { word: 'TRINEO', hint: 'Se desliza sobre la nieve', emoji: '🛷' },
  { word: 'CORONA', hint: 'La lleva un rey en la cabeza', emoji: '👑' },
  { word: 'TIJERA', hint: 'Sirve para cortar papel', emoji: '✂️' },
  { word: 'REGALO', hint: 'Te lo dan en tu cumpleaños', emoji: '🎁' },
  { word: 'TAMBOR', hint: 'Instrumento que tocas con palillos', emoji: '🥁' },
  { word: 'ESCOBA', hint: 'Barres el suelo con ella', emoji: '🧹' },
  { word: 'PUERTA', hint: 'La abres para entrar', emoji: '🚪' },
  { word: 'MALETA', hint: 'La llevas cuando viajas', emoji: '🧳' },
  { word: 'ANILLO', hint: 'Joya que llevas en el dedo', emoji: '💍' },
  { word: 'ZAPATO', hint: 'Lo usas en el pie', emoji: '👞' },
  { word: 'CAMISA', hint: 'Prenda con botones y cuello', emoji: '👔' },
  { word: 'GUANTE', hint: 'Abriga tu mano en invierno', emoji: '🧤' },
  { word: 'COMETA', hint: 'Bola de hielo con una cola brillante', emoji: '☄️' },
  { word: 'BOSQUE', hint: 'Muchos árboles juntos', emoji: '🌳' },
  { word: 'CACTUS', hint: 'Planta con espinas del desierto', emoji: '🌵' },
  { word: 'TRUENO', hint: 'Ruido fuerte en una tormenta', emoji: '⛈️' },
  { word: 'LLUVIA', hint: 'Agua que cae de las nubes', emoji: '🌧️' },
  { word: 'VERANO', hint: 'La estación más calurosa', emoji: '🏖️' },
  { word: 'PECERA', hint: 'Allí viven los peces de colores', emoji: '🐠' },
  { word: 'PIRATA', hint: 'Navega en busca de tesoros', emoji: '🏴‍☠️' },
  { word: 'DOCTOR', hint: 'Cura a las personas enfermas', emoji: '🩺' },
  { word: 'CIUDAD', hint: 'Lugar con muchos edificios y calles', emoji: '🏙️' },
  { word: 'PUENTE', hint: 'Cruza por encima de un río', emoji: '🌉' },
  { word: 'TIENDA', hint: 'Lugar donde compras cosas', emoji: '🏪' },
  { word: 'GRANJA', hint: 'Allí viven vacas y gallinas', emoji: '🚜' },
  { word: 'TROFEO', hint: 'Lo ganas en una competencia', emoji: '🏆' },
  { word: 'CUENTO', hint: 'Una historia para leer antes de dormir', emoji: '📖' },
  { word: 'DIBUJO', hint: 'Lo haces con lápices de colores', emoji: '🖍️' },
  { word: 'CORREO', hint: 'Así llegan las cartas a tu casa', emoji: '📬' },
]

const HARD_WORDS_ES: WordChallenge[] = [
  { word: 'ELEFANTE', hint: 'El animal terrestre más grande', emoji: '🐘' },
  { word: 'MARIPOSA', hint: 'Insecto con alas de colores', emoji: '🦋' },
  { word: 'TORTUGA', hint: 'Animal lento con caparazón', emoji: '🐢' },
  { word: 'CABALLO', hint: 'Animal que puedes montar', emoji: '🐴' },
  { word: 'BALLENA', hint: 'El animal más grande del mar', emoji: '🐋' },
  { word: 'CAMELLO', hint: 'Animal del desierto con jorobas', emoji: '🐫' },
  { word: 'ARDILLA', hint: 'Guarda nueces para el invierno', emoji: '🐿️' },
  { word: 'CANGREJO', hint: 'Camina de lado en la playa', emoji: '🦀' },
  { word: 'GALLINA', hint: 'Ave de granja que pone huevos', emoji: '🐔' },
  { word: 'COCODRILO', hint: 'Reptil grande con mandíbulas fuertes', emoji: '🐊' },
  { word: 'CANGURO', hint: 'Animal australiano que salta', emoji: '🦘' },
  { word: 'MAPACHE', hint: 'Animal con antifaz y cola rayada', emoji: '🦝' },
  { word: 'FLAMENCO', hint: 'Ave rosada que se para en una pata', emoji: '🦩' },
  { word: 'CARACOL', hint: 'Lleva su casa en la espalda', emoji: '🐌' },
  { word: 'HORMIGA', hint: 'Insecto pequeño y muy trabajador', emoji: '🐜' },
  { word: 'MARIQUITA', hint: 'Insecto rojo con puntos negros', emoji: '🐞' },
  { word: 'UNICORNIO', hint: 'Caballo mágico con un cuerno', emoji: '🦄' },
  { word: 'LEOPARDO', hint: 'Felino de pelaje con manchas', emoji: '🐆' },
  { word: 'LECHUZA', hint: 'Ave nocturna de ojos grandes', emoji: '🦉' },
  { word: 'LANGOSTA', hint: 'Animal marino con pinzas grandes', emoji: '🦞' },
  { word: 'MANZANA', hint: 'Fruta roja o verde que cruje', emoji: '🍎' },
  { word: 'NARANJA', hint: 'Fruta cítrica y redonda', emoji: '🍊' },
  { word: 'AGUACATE', hint: 'Fruta verde y cremosa', emoji: '🥑' },
  { word: 'ZANAHORIA', hint: 'Verdura naranja que les encanta a los conejos', emoji: '🥕' },
  { word: 'LECHUGA', hint: 'Hoja verde de las ensaladas', emoji: '🥬' },
  { word: 'PALOMITAS', hint: 'Las comes en el cine', emoji: '🍿' },
  { word: 'GALLETA', hint: 'Dulce horneado y crujiente', emoji: '🍪' },
  { word: 'CHOCOLATE', hint: 'Dulce hecho de cacao', emoji: '🍫' },
  { word: 'CARAMELO', hint: 'Dulce pequeño envuelto en papel', emoji: '🍬' },
  { word: 'CALABAZA', hint: 'Hortaliza grande y naranja', emoji: '🎃' },
  { word: 'GUITARRA', hint: 'Instrumento de seis cuerdas', emoji: '🎸' },
  { word: 'TROMPETA', hint: 'Instrumento de metal que se sopla', emoji: '🎺' },
  { word: 'CASTILLO', hint: 'Allí viven reyes y reinas', emoji: '🏰' },
  { word: 'ESCUELA', hint: 'Allí vas a aprender', emoji: '🏫' },
  { word: 'HOSPITAL', hint: 'Allí curan a los enfermos', emoji: '🏥' },
  { word: 'PLANETA', hint: 'La Tierra es uno de ellos', emoji: '🪐' },
  { word: 'ESTRELLA', hint: 'Brilla en el cielo de noche', emoji: '⭐' },
  { word: 'DESIERTO', hint: 'Lugar seco y lleno de arena', emoji: '🏜️' },
  { word: 'BICICLETA', hint: 'Tiene dos ruedas y pedales', emoji: '🚲' },
  { word: 'PARAGUAS', hint: 'Te protege de la lluvia', emoji: '☂️' },
  { word: 'MOCHILA', hint: 'Bolsa que llevas en la espalda', emoji: '🎒' },
  { word: 'CUADERNO', hint: 'Hojas para escribir en la escuela', emoji: '📓' },
  { word: 'CUCHARA', hint: 'La usas para tomar sopa', emoji: '🥄' },
  { word: 'MARTILLO', hint: 'Herramienta para clavar clavos', emoji: '🔨' },
  { word: 'BUFANDA', hint: 'Abriga tu cuello en invierno', emoji: '🧣' },
  { word: 'SOMBRERO', hint: 'Te protege la cabeza del sol', emoji: '👒' },
  { word: 'MEDALLA', hint: 'Premio que te cuelgan del cuello', emoji: '🏅' },
  { word: 'GIRASOL', hint: 'Flor amarilla que mira al sol', emoji: '🌻' },
  { word: 'PALMERA', hint: 'Árbol de playa con hojas grandes', emoji: '🌴' },
  { word: 'AJEDREZ', hint: 'Juego de mesa con reyes y peones', emoji: '♟️' },
  { word: 'LINTERNA', hint: 'Da luz cuando está oscuro', emoji: '🔦' },
  { word: 'PRINCESA', hint: 'Hija de un rey y una reina', emoji: '👸' },
]

// ── Portuguese ───────────────────────────────────────────────────────────────
// Words use only A-Z (no accents or Ç), because the bubbles and decoys are A-Z.

const EASY_WORDS_PT: WordChallenge[] = [
  { word: 'SOL', hint: 'Brilha no céu durante o dia', emoji: '☀️' },
  { word: 'MAR', hint: 'Muita água salgada com ondas', emoji: '🌊' },
  { word: 'LUA', hint: 'Brilha no céu à noite', emoji: '🌙' },
  { word: 'MEL', hint: 'As abelhas fazem', emoji: '🍯' },
  { word: 'SAL', hint: 'Dá sabor à comida', emoji: '🧂' },
  { word: 'UVA', hint: 'Fruta pequena que cresce em cachos', emoji: '🍇' },
  { word: 'REI', hint: 'Usa coroa e mora num castelo', emoji: '🤴' },
  { word: 'OVO', hint: 'A galinha bota', emoji: '🥚' },
  { word: 'RIO', hint: 'Água doce que corre até o mar', emoji: '🏞️' },
  { word: 'AVE', hint: 'Tem penas e asas', emoji: '🐦' },
  { word: 'GATO', hint: 'Animal de estimação que mia', emoji: '🐱' },
  { word: 'PATO', hint: 'Ave que faz quá-quá', emoji: '🦆' },
  { word: 'LOBO', hint: 'Uiva para a lua', emoji: '🐺' },
  { word: 'SAPO', hint: 'Pula e coaxa', emoji: '🐸' },
  { word: 'VACA', hint: 'Dá leite', emoji: '🐮' },
  { word: 'URSO', hint: 'Animal grande e peludo', emoji: '🐻' },
  { word: 'RATO', hint: 'Bicho pequeno que adora queijo', emoji: '🐭' },
  { word: 'GALO', hint: 'Canta bem cedo de manhã', emoji: '🐓' },
  { word: 'ROSA', hint: 'Flor com espinhos', emoji: '🌹' },
  { word: 'FLOR', hint: 'Cresce no jardim', emoji: '🌸' },
  { word: 'NEVE', hint: 'Cai branquinha do céu no inverno', emoji: '❄️' },
  { word: 'GELO', hint: 'Água congelada', emoji: '🧊' },
  { word: 'FOGO', hint: 'É quente e brilhante', emoji: '🔥' },
  { word: 'ILHA', hint: 'Terra cercada de água', emoji: '🏝️' },
  { word: 'CAMA', hint: 'Você dorme nela', emoji: '🛏️' },
  { word: 'COPO', hint: 'Você bebe água nele', emoji: '🥛' },
  { word: 'PERA', hint: 'Fruta com forma de sino', emoji: '🍐' },
  { word: 'KIWI', hint: 'Fruta peluda por fora e verde por dentro', emoji: '🥝' },
  { word: 'SOPA', hint: 'Comida quente que se toma de colher', emoji: '🍲' },
  { word: 'ALHO', hint: 'Tem um cheiro bem forte', emoji: '🧄' },
  { word: 'BOLO', hint: 'Doce de aniversário', emoji: '🎂' },
  { word: 'SUCO', hint: 'Bebida feita de frutas', emoji: '🧃' },
  { word: 'TREM', hint: 'Anda sobre trilhos', emoji: '🚆' },
  { word: 'MOTO', hint: 'Tem duas rodas e um motor', emoji: '🏍️' },
  { word: 'BOLA', hint: 'É redonda e quica', emoji: '⚽' },
  { word: 'DADO', hint: 'Você joga em jogos de tabuleiro', emoji: '🎲' },
  { word: 'MAPA', hint: 'Mostra o caminho', emoji: '🗺️' },
  { word: 'CASA', hint: 'O lugar onde você mora', emoji: '🏠' },
  { word: 'OLHO', hint: 'Você enxerga com ele', emoji: '👁️' },
  { word: 'BOTA', hint: 'Calçado de cano alto', emoji: '👢' },
  { word: 'MEIA', hint: 'Você usa no pé, dentro do sapato', emoji: '🧦' },
  { word: 'FADA', hint: 'Ser mágico com asas', emoji: '🧚' },
  { word: 'VELA', hint: 'Dá luz com a sua chama', emoji: '🕯️' },
  { word: 'NAVE', hint: 'Viaja pelo espaço', emoji: '🚀' },
  { word: 'PIPA', hint: 'Voa com o vento, presa numa linha', emoji: '🪁' },
  { word: 'ANEL', hint: 'Joia que você usa no dedo', emoji: '💍' },
  { word: 'SINO', hint: 'Toca quando você balança', emoji: '🔔' },
  { word: 'FITA', hint: 'Laço bonito de tecido', emoji: '🎀' },
  { word: 'MALA', hint: 'Você leva quando viaja', emoji: '🧳' },
  { word: 'LUVA', hint: 'Esquenta a sua mão', emoji: '🧤' },
  { word: 'FOTO', hint: 'Imagem tirada com uma câmera', emoji: '📷' },
  { word: 'OSSO', hint: 'O cachorro adora roer', emoji: '🦴' },
]

const MEDIUM_WORDS_PT: WordChallenge[] = [
  { word: 'COELHO', hint: 'Animal de orelhas compridas que pula', emoji: '🐰' },
  { word: 'GIRAFA', hint: 'O animal mais alto, de pescoço comprido', emoji: '🦒' },
  { word: 'GORILA', hint: 'O maior de todos os macacos', emoji: '🦍' },
  { word: 'MACACO', hint: 'Adora subir em árvores', emoji: '🐒' },
  { word: 'CAVALO', hint: 'Animal que você pode montar', emoji: '🐴' },
  { word: 'BALEIA', hint: 'O maior animal do mar', emoji: '🐋' },
  { word: 'CAMELO', hint: 'Animal do deserto com corcovas', emoji: '🐫' },
  { word: 'OVELHA', hint: 'Dá lã para fazer roupas', emoji: '🐑' },
  { word: 'CORUJA', hint: 'Ave da noite de olhos grandes', emoji: '🦉' },
  { word: 'ABELHA', hint: 'Faz mel e zumbe', emoji: '🐝' },
  { word: 'LONTRA', hint: 'Nada e boia de barriga para cima', emoji: '🦦' },
  { word: 'IGUANA', hint: 'Réptil verde que adora tomar sol', emoji: '🦎' },
  { word: 'RAPOSA', hint: 'Animal esperto de cauda peluda', emoji: '🦊' },
  { word: 'PARDAL', hint: 'Passarinho marrom comum nas cidades', emoji: '🐦' },
  { word: 'BANANA', hint: 'Fruta comprida e amarela', emoji: '🍌' },
  { word: 'CEREJA', hint: 'Fruta pequena e vermelha com caroço', emoji: '🍒' },
  { word: 'TOMATE', hint: 'Fruto vermelho da salada', emoji: '🍅' },
  { word: 'PEPINO', hint: 'Legume verde e comprido', emoji: '🥒' },
  { word: 'BATATA', hint: 'Pode ser frita, cozida ou assada', emoji: '🥔' },
  { word: 'CEBOLA', hint: 'Faz a gente chorar quando é cortada', emoji: '🧅' },
  { word: 'ALFACE', hint: 'Folha verde da salada', emoji: '🥬' },
  { word: 'PIPOCA', hint: 'Você come no cinema', emoji: '🍿' },
  { word: 'QUEIJO', hint: 'Feito de leite; o rato adora', emoji: '🧀' },
  { word: 'CEREAL', hint: 'Você come com leite no café da manhã', emoji: '🥣' },
  { word: 'SALADA', hint: 'Prato de folhas e legumes', emoji: '🥗' },
  { word: 'BOMBOM', hint: 'Docinho de chocolate', emoji: '🍬' },
  { word: 'CANETA', hint: 'Você escreve com ela', emoji: '🖊️' },
  { word: 'PINCEL', hint: 'Você pinta quadros com ele', emoji: '🖌️' },
  { word: 'TAMBOR', hint: 'Instrumento que se toca com baquetas', emoji: '🥁' },
  { word: 'TRATOR', hint: 'Veículo que trabalha na fazenda', emoji: '🚜' },
  { word: 'PATINS', hint: 'Calçados para deslizar no gelo', emoji: '⛸️' },
  { word: 'SAPATO', hint: 'Você calça nos pés', emoji: '👞' },
  { word: 'CAMISA', hint: 'Roupa com botões e gola', emoji: '👔' },
  { word: 'CASACO', hint: 'Agasalho para os dias frios', emoji: '🧥' },
  { word: 'PACOTE', hint: 'Caixa embrulhada para entrega', emoji: '📦' },
  { word: 'CANECA', hint: 'Xícara grande com alça', emoji: '☕' },
  { word: 'COLHER', hint: 'Você toma sopa com ela', emoji: '🥄' },
  { word: 'PETECA', hint: 'Brinquedo com penas que se joga com a mão', emoji: '🏸' },
  { word: 'XADREZ', hint: 'Jogo de tabuleiro com reis e peões', emoji: '♟️' },
  { word: 'COMETA', hint: 'Bola de gelo com uma cauda brilhante', emoji: '☄️' },
  { word: 'CONCHA', hint: 'Você encontra na areia da praia', emoji: '🐚' },
  { word: 'OUTONO', hint: 'Estação em que as folhas caem', emoji: '🍂' },
  { word: 'PLANTA', hint: 'Ser vivo verde que cresce na terra', emoji: '🌱' },
  { word: 'PIRATA', hint: 'Navega em busca de tesouros', emoji: '🏴‍☠️' },
  { word: 'ATLETA', hint: 'Pessoa que pratica esportes', emoji: '🏃' },
  { word: 'PILOTO', hint: 'Pessoa que comanda o avião', emoji: '✈️' },
  { word: 'CANTOR', hint: 'Pessoa que canta', emoji: '🎤' },
  { word: 'CIDADE', hint: 'Lugar com muitos prédios e ruas', emoji: '🏙️' },
  { word: 'ESCOLA', hint: 'Lugar onde você aprende', emoji: '🏫' },
  { word: 'CINEMA', hint: 'Lugar onde você assiste a filmes', emoji: '🎬' },
  { word: 'TEATRO', hint: 'Lugar onde os atores se apresentam', emoji: '🎭' },
  { word: 'PARQUE', hint: 'Lugar para brincar ao ar livre', emoji: '🎡' },
]

const HARD_WORDS_PT: WordChallenge[] = [
  { word: 'ELEFANTE', hint: 'O maior animal terrestre', emoji: '🐘' },
  { word: 'BORBOLETA', hint: 'Inseto de asas coloridas', emoji: '🦋' },
  { word: 'TARTARUGA', hint: 'Anda devagar e tem casco', emoji: '🐢' },
  { word: 'GOLFINHO', hint: 'Mamífero esperto que vive no mar', emoji: '🐬' },
  { word: 'CROCODILO', hint: 'Réptil grande de boca enorme', emoji: '🐊' },
  { word: 'CANGURU', hint: 'Animal australiano que pula', emoji: '🦘' },
  { word: 'PINGUIM', hint: 'Ave que nada, mas não voa', emoji: '🐧' },
  { word: 'ESQUILO', hint: 'Guarda nozes para o inverno', emoji: '🐿️' },
  { word: 'PAPAGAIO', hint: 'Ave colorida que imita a nossa fala', emoji: '🦜' },
  { word: 'FLAMINGO', hint: 'Ave cor-de-rosa que fica numa perna só', emoji: '🦩' },
  { word: 'JOANINHA', hint: 'Inseto vermelho com bolinhas pretas', emoji: '🐞' },
  { word: 'FORMIGA', hint: 'Inseto pequeno e trabalhador', emoji: '🐜' },
  { word: 'CARACOL', hint: 'Leva a casa nas costas', emoji: '🐌' },
  { word: 'LAGOSTA', hint: 'Bicho do mar com garras grandes', emoji: '🦞' },
  { word: 'LEOPARDO', hint: 'Felino de pelo com manchas', emoji: '🐆' },
  { word: 'GUAXINIM', hint: 'Tem cara de máscara e cauda listrada', emoji: '🦝' },
  { word: 'ABACAXI', hint: 'Fruta tropical com coroa de folhas', emoji: '🍍' },
  { word: 'MELANCIA', hint: 'Fruta grande, verde por fora e vermelha por dentro', emoji: '🍉' },
  { word: 'MORANGO', hint: 'Fruta vermelha com sementinhas por fora', emoji: '🍓' },
  { word: 'LARANJA', hint: 'Fruta cítrica e redonda', emoji: '🍊' },
  { word: 'ABACATE', hint: 'Fruta verde e cremosa', emoji: '🥑' },
  { word: 'CENOURA', hint: 'Legume laranja que o coelho adora', emoji: '🥕' },
  { word: 'BISCOITO', hint: 'Docinho crocante assado no forno', emoji: '🍪' },
  { word: 'SORVETE', hint: 'Sobremesa gelada e doce', emoji: '🍦' },
  { word: 'CHOCOLATE', hint: 'Doce feito de cacau', emoji: '🍫' },
  { word: 'PIRULITO', hint: 'Doce duro preso num palito', emoji: '🍭' },
  { word: 'GUITARRA', hint: 'Instrumento elétrico de cordas', emoji: '🎸' },
  { word: 'VIOLINO', hint: 'Instrumento de cordas tocado com arco', emoji: '🎻' },
  { word: 'CASTELO', hint: 'Onde moram reis e rainhas', emoji: '🏰' },
  { word: 'FOGUETE', hint: 'Viaja para o espaço', emoji: '🚀' },
  { word: 'PLANETA', hint: 'A Terra é um deles', emoji: '🪐' },
  { word: 'ESTRELA', hint: 'Pisca no céu à noite', emoji: '⭐' },
  { word: 'DESERTO', hint: 'Lugar seco e cheio de areia', emoji: '🏜️' },
  { word: 'FLORESTA', hint: 'Lugar com muitas árvores', emoji: '🌳' },
  { word: 'MONTANHA', hint: 'Terra muito, muito alta', emoji: '🏔️' },
  { word: 'BICICLETA', hint: 'Tem duas rodas e pedais', emoji: '🚲' },
  { word: 'MOCHILA', hint: 'Bolsa que você leva nas costas', emoji: '🎒' },
  { word: 'CADERNO', hint: 'Folhas para escrever na escola', emoji: '📓' },
  { word: 'TESOURA', hint: 'Serve para cortar papel', emoji: '✂️' },
  { word: 'TECLADO', hint: 'Você digita nele', emoji: '⌨️' },
  { word: 'MARTELO', hint: 'Ferramenta para bater pregos', emoji: '🔨' },
  { word: 'VASSOURA', hint: 'Você varre o chão com ela', emoji: '🧹' },
  { word: 'CACHECOL', hint: 'Esquenta o pescoço no inverno', emoji: '🧣' },
  { word: 'MEDALHA', hint: 'Prêmio pendurado no pescoço', emoji: '🏅' },
  { word: 'PRINCESA', hint: 'Filha de um rei e de uma rainha', emoji: '👸' },
  { word: 'GIRASSOL', hint: 'Flor amarela que segue o sol', emoji: '🌻' },
  { word: 'MARGARIDA', hint: 'Flor branca de miolo amarelo', emoji: '🌼' },
  { word: 'PALMEIRA', hint: 'Árvore de praia com folhas grandes', emoji: '🌴' },
  { word: 'COGUMELO', hint: 'Cresce no chão úmido da floresta', emoji: '🍄' },
  { word: 'PISCINA', hint: 'Lugar com água para nadar', emoji: '🏊' },
  { word: 'FUTEBOL', hint: 'Esporte em que se chuta a bola no gol', emoji: '⚽' },
  { word: 'BASQUETE', hint: 'Esporte em que se joga a bola na cesta', emoji: '🏀' },
]

/** Word pools per language (`en`, `es`, `pt`) and difficulty. */
export const BUBBLE_WORDS_BY_LANGUAGE: Record<string, Record<BubbleDifficulty, WordChallenge[]>> = {
  en: { easy: EASY_WORDS, medium: MEDIUM_WORDS, hard: HARD_WORDS },
  es: { easy: EASY_WORDS_ES, medium: MEDIUM_WORDS_ES, hard: HARD_WORDS_ES },
  pt: { easy: EASY_WORDS_PT, medium: MEDIUM_WORDS_PT, hard: HARD_WORDS_PT },
}

/** The pools for an i18n language tag (`pt-BR` becomes `pt`); other languages get English. */
function wordPoolsFor(lang?: string): Record<BubbleDifficulty, WordChallenge[]> {
  const base = (lang || 'en').substring(0, 2)
  return BUBBLE_WORDS_BY_LANGUAGE[base] || BUBBLE_WORDS_BY_LANGUAGE.en
}

export const ROUNDS_PER_GAME = 5
export const MAX_LIVES = 3

/** Pick N random unique words for a game session, in the player's language */
export function pickWords(
  difficulty: BubbleDifficulty,
  count: number = ROUNDS_PER_GAME,
  lang?: string
): WordChallenge[] {
  const pool = [...wordPoolsFor(lang)[difficulty]]
  const picked: WordChallenge[] = []
  for (let i = 0; i < count && pool.length > 0; i++) {
    const idx = Math.floor(Math.random() * pool.length)
    picked.push(pool.splice(idx, 1)[0])
  }
  return picked
}

const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'

// Color palettes for bubble variety
const BUBBLE_COLORS = [
  'radial-gradient(circle at 30% 30%, #60a5fa, #3b82f6, #2563eb)', // blue
  'radial-gradient(circle at 30% 30%, #f472b6, #ec4899, #db2777)', // pink
  'radial-gradient(circle at 30% 30%, #4ade80, #22c55e, #16a34a)', // green
  'radial-gradient(circle at 30% 30%, #facc15, #eab308, #ca8a04)', // yellow
  'radial-gradient(circle at 30% 30%, #c084fc, #a855f7, #9333ea)', // purple
  'radial-gradient(circle at 30% 30%, #fb923c, #f97316, #ea580c)', // orange
  'radial-gradient(circle at 30% 30%, #2dd4bf, #14b8a6, #0d9488)', // teal
  'radial-gradient(circle at 30% 30%, #f87171, #ef4444, #dc2626)', // red
]

/** Generate bubbles for a word: includes all correct letters + decoy letters */
export function generateBubbles(word: string, difficulty: BubbleDifficulty = 'easy'): Bubble[] {
  const letters = word.split('')
  // Add decoy letters (roughly same count as word length, min 4)
  const decoyCount = Math.max(4, Math.floor(word.length * 0.8))
  const decoys: string[] = []
  for (let i = 0; i < decoyCount; i++) {
    let letter: string
    do {
      letter = ALPHABET[Math.floor(Math.random() * 26)]
    } while (letters.includes(letter) && Math.random() > 0.3) // sometimes allow duplicates of correct letters
    decoys.push(letter)
  }

  const allLetters = [...letters.map(l => ({ letter: l, isCorrect: true })), ...decoys.map(l => ({ letter: l, isCorrect: false }))]

  // Shuffle
  for (let i = allLetters.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [allLetters[i], allLetters[j]] = [allLetters[j], allLetters[i]]
  }

  // Determine color count based on difficulty
  const colorCount = difficulty === 'easy' ? 2 : difficulty === 'medium' ? 4 : 8

  // Position bubbles randomly, avoiding overlap
  const bubbles: Bubble[] = []
  const positions: { x: number; y: number }[] = []

  for (let i = 0; i < allLetters.length; i++) {
    let x: number, y: number
    let attempts = 0
    do {
      x = 5 + Math.random() * 80 // 5-85% to keep within bounds
      y = 5 + Math.random() * 75 // 5-80%
      attempts++
    } while (
      attempts < 50 &&
      positions.some(p => Math.abs(p.x - x) < 12 && Math.abs(p.y - y) < 14)
    )
    positions.push({ x, y })

    // Assign color
    let color: string
    if (difficulty === 'easy') {
      // Easy: 2 colors, randomly assigned (no visual hint)
      color = BUBBLE_COLORS[Math.floor(Math.random() * 2)]
    } else {
      // Medium: 4 colors, Hard: 8 colors — all random, no visual hint
      color = BUBBLE_COLORS[Math.floor(Math.random() * colorCount)]
    }

    bubbles.push({
      id: i,
      letter: allLetters[i].letter,
      x,
      y,
      popped: false,
      isCorrect: allLetters[i].isCorrect,
      delay: Math.random() * 0.5,
      color,
    })
  }

  return bubbles
}
