# Word lists for owner approval: Hangman, Bubble Pop, Word Puzzle

Every word each game can show, per level and language. Rows marked **NEW** were added in this change; the others were already in the game. Nothing ships until the owner approves these lists.

How to review: read the NEW rows. To drop or change a word, list it in the PR (game, language, level, word); every level keeps at least 50 playable words after small removals, because most levels have 52.

## Rules the new words follow

- Ages 8 to 16. No offensive, violent, scary, adult, brand, trademark or real-person words, and no words that are slang for something rude in a major Spanish- or Portuguese-speaking country (for example CONCHA in Spanish, PINTO or VEADO in Portuguese were avoided).
- Letters A to Z only. All three games show and accept only A-Z: the Hangman keyboard has 26 keys, the Word Puzzle grid fills with A-Z, and Bubble Pop decoys are A-Z. New Spanish and Portuguese words were chosen so they need **no** accent, tilde, cedilla or Ñ (for example GATITO, CONEJO, PIPOCA), so nothing is misspelled by dropping a mark. Existing words that were stored without their marks (CAMPEAO, MONTANA, ARCOIRIS) are unchanged.
- Hints of new Spanish and Portuguese words are written with correct accents (for example "Animal lento con caparazón"). Existing hints were written without accents and are unchanged. Categories of new Hangman words reuse the existing labels exactly (for example `Musica`, `Tecnologia`, `Acoes`), so a category is not split into two spellings.
- Level lengths:
  - Hangman: Easy 3 to 5 letters, Medium 6 to 10, Hard 11 to 13 (the setup page says "up to 5", "6-10", "11+"; 13 is the longest word the game already had).
  - Word Puzzle: Easy 3 to 5, Medium 4 to 7, Hard 6 to 12 (the ranges each level already had; grids are 10, 12 and 15 cells wide).
  - Bubble Pop: Easy 3 to 4, Medium exactly 6, Hard 7 to 9 (the mobile setup page says "3-4", "6-letter", "7-9"; the web page says "3-4", "5-6", "7-10").
- No word appears twice in a level, and no word appears in two levels of the same game and language. The same word may appear in two different games.

## Counts before and after

Playable = words that fit the level rules above. "Before" is origin/main. Bubble Pop had no Spanish or Portuguese lists before: players in those languages got the English words.

| Game | Language | Easy before → after | Medium before → after | Hard before → after |
|---|---|---|---|---|
| Hangman | English | 40 → 52 | 40 → 52 | 40 → 60 (52 playable) |
| Hangman | Spanish | 21 → 52 | 20 → 52 | 20 → 56 (52 playable) |
| Hangman | Portuguese | 20 → 53 (52 playable) | 20 → 52 | 20 → 60 (52 playable) |
| Bubble Pop | English | 20 → 52 | 20 → 52 | 20 → 52 |
| Bubble Pop | Spanish | 0 (English list) → 52 | 0 (English list) → 52 | 0 (English list) → 52 |
| Bubble Pop | Portuguese | 0 (English list) → 52 | 0 (English list) → 52 | 0 (English list) → 52 |
| Word Puzzle | English | 48 → 52 | 48 → 52 | 36 → 52 |
| Word Puzzle | Spanish | 48 → 53 | 48 (47 distinct) → 52 | 36 (35 distinct) → 52 |
| Word Puzzle | Portuguese | 48 → 56 | 48 → 52 | 36 → 53 |

## Entries removed

Only exact repeats were removed; every removed word is still in the game once.

| Game | Language | Level | Word | Why |
|---|---|---|---|---|
| Word Puzzle | Spanish | Medium | GLOBO | It was listed twice in Medium; one copy stays. |
| Word Puzzle | Spanish | Hard | UNIVERSO | It was listed twice in Hard; one copy stays. |
| Word Puzzle | Portuguese | Medium | NEVE | It was in both Easy and Medium; it stays in Easy. |

## Existing entries the owner may want to change (not changed here)

These were already in the game. The brief says to keep existing words, so they are untouched; each level still has 50+ playable words without them.

| Game | Language | Level | Word | Note |
|---|---|---|---|---|
| Hangman | English | Hard | JELLYFISH, SKATEBOARD, XYLOPHONE, BLACKSMITH, DRAGONFLY, TRAMPOLINE, WOODPECKER, THUMBTACK | 9 or 10 letters; the setup page says Hard is 11+. Not counted as playable. |
| Hangman | Spanish | Hard | FOTOGRAFIA, TERMOMETRO, VECINDARIO, TRAMPOLIN | 9 or 10 letters; Hard is 11+. Not counted as playable. |
| Hangman | Portuguese | Easy | QUEIJO | 6 letters; Easy is up to 5. Not counted as playable. |
| Hangman | Portuguese | Hard | FOTOGRAFIA, IMAGINACAO, TERMOMETRO, GAFANHOTO, VIZINHANCA, TRAMPOLIM, COMPUTADOR, MATEMATICA | 9 or 10 letters; Hard is 11+. Not counted as playable. |
| Hangman | English | Hard | FRANKENSTEIN | A monster story; may count as scary for younger players. |
| Word Puzzle | Portuguese | Easy | PEZ | Spanish word (Portuguese is PEIXE). |
| Word Puzzle | Portuguese | Easy | NOZE | Not a Portuguese word (NOZ or NOZES). |
| Word Puzzle | Portuguese | Easy | DOI | Only a verb form (dói, "it hurts"). |
| Word Puzzle | Portuguese | Easy | VINHO | Wine (alcohol). |
| Word Puzzle | Spanish | Easy | VINO | Wine (alcohol). |
| Word Puzzle | Portuguese | Hard | PARAGUAS | Spanish word (Portuguese is GUARDA-CHUVA). |

## Hangman

### Hangman, English, Easy (52 words, 12 new)

| # | Word | Hint | Category | |
|---|---|---|---|---|
| 1 | APPLE | A red fruit | Food |  |
| 2 | BEACH | Sandy place by the ocean | Places |  |
| 3 | CLOUD | White fluffy thing in the sky | Nature |  |
| 4 | DANCE | Move your body to music | Actions |  |
| 5 | EAGLE | A large bird of prey | Animals |  |
| 6 | FLAME | Part of a fire | Nature |  |
| 7 | GRAPE | Small purple fruit | Food |  |
| 8 | HEART | It pumps blood | Body |  |
| 9 | JUICE | A drink from fruit | Food |  |
| 10 | KITE | Flies in the wind on a string | Toys |  |
| 11 | LEMON | Sour yellow fruit | Food |  |
| 12 | MOUSE | Small rodent | Animals |  |
| 13 | NIGHT | When the sun goes down | Time |  |
| 14 | OCEAN | Huge body of salt water | Nature |  |
| 15 | PIANO | Musical instrument with keys | Music |  |
| 16 | QUEEN | Female ruler | People |  |
| 17 | RIVER | Flowing body of water | Nature |  |
| 18 | SNAKE | Reptile with no legs | Animals |  |
| 19 | TIGER | Striped big cat | Animals |  |
| 20 | UMBRA | Shadow region | Science |  |
| 21 | VIOLA | String instrument | Music |  |
| 22 | WHALE | Largest ocean mammal | Animals |  |
| 23 | ZEBRA | Black and white striped animal | Animals |  |
| 24 | BREAD | Baked food from flour | Food |  |
| 25 | CHAIR | You sit on it | Objects |  |
| 26 | DREAM | Happens when you sleep | Actions |  |
| 27 | EARTH | Our planet | Science |  |
| 28 | FROST | Ice crystals on surfaces | Nature |  |
| 29 | GLOBE | Model of the Earth | Objects |  |
| 30 | HONEY | Sweet food made by bees | Food |  |
| 31 | IGLOO | Ice house | Places |  |
| 32 | JEWEL | Precious stone | Objects |  |
| 33 | KOALA | Australian tree animal | Animals |  |
| 34 | LIGHT | Opposite of dark | Nature |  |
| 35 | MAGIC | Tricks and illusions | Actions |  |
| 36 | NINJA | Japanese warrior | People |  |
| 37 | OLIVE | Small green or black fruit | Food |  |
| 38 | PEARL | Gem from an oyster | Objects |  |
| 39 | RADAR | Detects objects with radio waves | Science |  |
| 40 | STORM | Bad weather with wind and rain | Nature |  |
| 41 | PANDA | Black and white bear that eats bamboo | Animals | **NEW** |
| 42 | HORSE | Animal you can ride | Animals | **NEW** |
| 43 | SHEEP | Farm animal with soft wool | Animals | **NEW** |
| 44 | CAMEL | Desert animal with humps | Animals | **NEW** |
| 45 | ROBOT | Machine that can move and work | Technology | **NEW** |
| 46 | CANDY | Small sweet treat | Food | **NEW** |
| 47 | PIZZA | Round food with cheese and tomato | Food | **NEW** |
| 48 | CLOCK | It tells the time | Objects | **NEW** |
| 49 | TRAIN | It runs on tracks | Transport | **NEW** |
| 50 | PLANT | Green living thing that grows in soil | Nature | **NEW** |
| 51 | SMILE | What your face does when you are happy | Body | **NEW** |
| 52 | SWING | Playground seat that goes back and forth | Toys | **NEW** |

### Hangman, English, Medium (52 words, 12 new)

| # | Word | Hint | Category | |
|---|---|---|---|---|
| 1 | AIRPLANE | Flying vehicle | Transport |  |
| 2 | BIRTHDAY | Annual celebration of birth | Events |  |
| 3 | CAMPFIRE | Outdoor fire for warmth | Nature |  |
| 4 | DINOSAUR | Extinct giant reptile | Animals |  |
| 5 | ELEPHANT | Largest land animal | Animals |  |
| 6 | FOOTBALL | Popular team sport | Sports |  |
| 7 | GIRAFFE | Tallest animal | Animals |  |
| 8 | HOSPITAL | Where sick people go | Places |  |
| 9 | INTERNET | Global computer network | Technology |  |
| 10 | KANGAROO | Australian jumping animal | Animals |  |
| 11 | LANGUAGE | System of communication | Culture |  |
| 12 | MOUNTAIN | Very tall landform | Nature |  |
| 13 | NOTEBOOK | Paper for writing | Objects |  |
| 14 | PAINTING | Art on canvas | Art |  |
| 15 | QUESTION | Something you ask | Language |  |
| 16 | SANDWICH | Food between two slices of bread | Food |  |
| 17 | TREASURE | Hidden valuable things | Objects |  |
| 18 | UMBRELLA | Protects from rain | Objects |  |
| 19 | VACATION | Time off from work | Events |  |
| 20 | WATERFALL | Water falling from a cliff | Nature |  |
| 21 | ALPHABET | A, B, C, D... | Language |  |
| 22 | BACKPACK | Bag carried on shoulders | Objects |  |
| 23 | CALENDAR | Shows days and months | Objects |  |
| 24 | DARKNESS | Absence of light | Nature |  |
| 25 | EXERCISE | Physical activity for health | Actions |  |
| 26 | FIREWORK | Exploding lights in the sky | Events |  |
| 27 | GOLDFISH | Small orange pet fish | Animals |  |
| 28 | HOMEWORK | School assignments done at home | School |  |
| 29 | ICECREAM | Frozen sweet dessert | Food |  |
| 30 | KEYBOARD | Input device with keys | Technology |  |
| 31 | LEMONADE | Sweet lemon drink | Food |  |
| 32 | MUSHROOM | Fungus that grows in forests | Nature |  |
| 33 | NECKLACE | Jewelry worn around the neck | Objects |  |
| 34 | PANCAKE | Flat breakfast food | Food |  |
| 35 | RAINBOW | Colorful arc in the sky | Nature |  |
| 36 | SKELETON | Bones of the body | Body |  |
| 37 | TOMATO | Red fruit used in salads | Food |  |
| 38 | UNIVERSE | Everything that exists | Science |  |
| 39 | VOLCANO | Mountain that erupts lava | Nature |  |
| 40 | WINDMILL | Uses wind to generate power | Objects |  |
| 41 | PENGUIN | Bird that swims but cannot fly | Animals | **NEW** |
| 42 | OCTOPUS | Sea animal with eight arms | Animals | **NEW** |
| 43 | SQUIRREL | Bushy-tailed animal that stores nuts | Animals | **NEW** |
| 44 | BUTTERFLY | Insect with colorful wings | Animals | **NEW** |
| 45 | CHOCOLATE | Sweet treat made from cocoa | Food | **NEW** |
| 46 | STRAWBERRY | Red fruit with seeds on the outside | Food | **NEW** |
| 47 | BICYCLE | Two wheels and two pedals | Transport | **NEW** |
| 48 | TELESCOPE | Tool for looking at the stars | Science | **NEW** |
| 49 | LIBRARY | Place where you borrow books | Places | **NEW** |
| 50 | PLAYGROUND | Place with swings and slides | Places | **NEW** |
| 51 | ASTRONAUT | Person who travels to space | People | **NEW** |
| 52 | TEACHER | Person who helps you learn at school | People | **NEW** |

### Hangman, English, Hard (60 words, 20 new)

| # | Word | Hint | Category | |
|---|---|---|---|---|
| 1 | AGRICULTURE | Farming and growing crops | Science |  |
| 2 | BUTTERSCOTCH | Sweet caramel-like candy | Food |  |
| 3 | CATERPILLAR | Becomes a butterfly | Animals |  |
| 4 | DOCUMENTARY | Non-fiction film | Entertainment |  |
| 5 | ELECTRICITY | Powers your home | Science |  |
| 6 | FIREFIGHTER | Person who puts out fires | People |  |
| 7 | GRASSHOPPER | Jumping green insect | Animals |  |
| 8 | HANDWRITING | Writing by hand | Actions |  |
| 9 | IMAGINATION | Creating pictures in your mind | Actions |  |
| 10 | JELLYFISH | Transparent sea creature | Animals |  |
| 11 | KINDERGARTEN | First year of school | School |  |
| 12 | LOUDSPEAKER | Device that amplifies sound | Technology |  |
| 13 | MARSHMALLOW | Soft white candy | Food |  |
| 14 | NIGHTINGALE | Bird known for its song | Animals |  |
| 15 | OBSERVATORY | Place to watch stars | Places |  |
| 16 | PHOTOGRAPHY | Art of taking pictures | Art |  |
| 17 | QUARTERBACK | Football position that throws | Sports |  |
| 18 | ROLLERCOASTER | Amusement park ride | Entertainment |  |
| 19 | SKATEBOARD | Board with wheels for tricks | Sports |  |
| 20 | THERMOMETER | Measures temperature | Science |  |
| 21 | UNDERGROUND | Below the surface | Places |  |
| 22 | VETERINARIAN | Animal doctor | People |  |
| 23 | WHEELBARROW | Garden cart with one wheel | Objects |  |
| 24 | XYLOPHONE | Musical instrument with bars | Music |  |
| 25 | YELLOWSTONE | Famous US national park | Places |  |
| 26 | ARCHIPELAGO | Group of islands | Nature |  |
| 27 | BLACKSMITH | Person who forges metal | People |  |
| 28 | COUNTRYSIDE | Rural area outside cities | Places |  |
| 29 | DRAGONFLY | Insect with large wings | Animals |  |
| 30 | ENCYCLOPEDIA | Book of knowledge | Objects |  |
| 31 | FRANKENSTEIN | Famous monster story | Entertainment |  |
| 32 | HUMMINGBIRD | Tiny bird that hovers | Animals |  |
| 33 | INSTRUMENTS | Tools for making music | Music |  |
| 34 | MARKETPLACE | Place to buy and sell | Places |  |
| 35 | NEIGHBORHOOD | Area where you live | Places |  |
| 36 | OUTSTANDING | Exceptionally good | Language |  |
| 37 | POMEGRANATE | Red fruit with many seeds | Food |  |
| 38 | TRAMPOLINE | Bouncy surface for jumping | Sports |  |
| 39 | WOODPECKER | Bird that pecks trees | Animals |  |
| 40 | THUMBTACK | Small pin for bulletin boards | Objects |  |
| 41 | CONSTELLATION | Group of stars that forms a picture | Science | **NEW** |
| 42 | HIPPOPOTAMUS | Huge animal that loves rivers | Animals | **NEW** |
| 43 | CAULIFLOWER | White vegetable that looks like broccoli | Food | **NEW** |
| 44 | GINGERBREAD | Spiced cookie often shaped like a person | Food | **NEW** |
| 45 | THUNDERSTORM | Rain with thunder and lightning | Nature | **NEW** |
| 46 | TEMPERATURE | How hot or cold something is | Science | **NEW** |
| 47 | REFRIGERATOR | Kitchen machine that keeps food cold | Objects | **NEW** |
| 48 | CHAMPIONSHIP | Contest to find the best team | Sports | **NEW** |
| 49 | ARCHITECTURE | The art of designing buildings | Art | **NEW** |
| 50 | MATHEMATICS | The study of numbers and shapes | School | **NEW** |
| 51 | PUNCTUATION | Commas, periods and question marks | Language | **NEW** |
| 52 | ELECTRICIAN | Person who fixes wires and lights | People | **NEW** |
| 53 | CELEBRATION | A party for a special event | Events | **NEW** |
| 54 | SNOWBOARDING | Sliding down snow on one board | Sports | **NEW** |
| 55 | MOUNTAINEER | Person who climbs mountains | People | **NEW** |
| 56 | STORYTELLER | Person who tells tales | People | **NEW** |
| 57 | POLLINATION | How bees help flowers make seeds | Science | **NEW** |
| 58 | EVAPORATION | When water turns into vapor | Science | **NEW** |
| 59 | SUPERMARKET | Big store that sells food | Places | **NEW** |
| 60 | PLANETARIUM | Theater that shows the night sky | Places | **NEW** |

### Hangman, Spanish, Easy (52 words, 31 new)

| # | Word | Hint | Category | |
|---|---|---|---|---|
| 1 | GATO | Animal que maulla | Animales |  |
| 2 | LUNA | Brilla en la noche | Naturaleza |  |
| 3 | MESA | Mueble para comer | Objetos |  |
| 4 | AGUA | Liquido para beber | Naturaleza |  |
| 5 | FLOR | Crece en el jardin | Naturaleza |  |
| 6 | PERRO | Mejor amigo del hombre | Animales |  |
| 7 | ARBOL | Planta grande con hojas | Naturaleza |  |
| 8 | CIELO | Lo ves al mirar arriba | Naturaleza |  |
| 9 | PLAYA | Arena junto al mar | Lugares |  |
| 10 | LIBRO | Tiene paginas para leer | Objetos |  |
| 11 | FUEGO | Produce calor y luz | Naturaleza |  |
| 12 | NIEVE | Cae blanca del cielo en invierno | Naturaleza |  |
| 13 | RELOJ | Muestra la hora | Objetos |  |
| 14 | TIGRE | Felino con rayas | Animales |  |
| 15 | MUNDO | Nuestro planeta | Ciencia |  |
| 16 | NOCHE | Cuando el sol se va | Tiempo |  |
| 17 | LECHE | Bebida blanca de la vaca | Comida |  |
| 18 | QUESO | Se hace con leche | Comida |  |
| 19 | BARCO | Navega en el agua | Transporte |  |
| 20 | SILLA | Te sientas en ella | Objetos |  |
| 21 | HONGO | Crece en lugares humedos | Naturaleza |  |
| 22 | CASA | El lugar donde vives | Lugares | **NEW** |
| 23 | PATO | Ave que nada y hace cuac | Animales | **NEW** |
| 24 | VACA | Animal que nos da leche | Animales | **NEW** |
| 25 | LOBO | Aúlla a la luna | Animales | **NEW** |
| 26 | RANA | Salta y croa | Animales | **NEW** |
| 27 | OVEJA | Animal de granja con lana | Animales | **NEW** |
| 28 | CABRA | Animal con cuernos que trepa montañas | Animales | **NEW** |
| 29 | ZORRO | Animal astuto de cola peluda | Animales | **NEW** |
| 30 | CEBRA | Animal con rayas blancas y negras | Animales | **NEW** |
| 31 | PANDA | Oso blanco y negro que come bambú | Animales | **NEW** |
| 32 | KOALA | Animal australiano que vive en los árboles | Animales | **NEW** |
| 33 | ABEJA | Insecto que hace miel | Animales | **NEW** |
| 34 | PERA | Fruta con forma de campana | Comida | **NEW** |
| 35 | MANGO | Fruta tropical dulce y amarilla | Comida | **NEW** |
| 36 | FRESA | Fruta roja y pequeña | Comida | **NEW** |
| 37 | PIZZA | Comida redonda con queso y tomate | Comida | **NEW** |
| 38 | SOPA | Comida caliente que se toma con cuchara | Comida | **NEW** |
| 39 | MIEL | La hacen las abejas | Comida | **NEW** |
| 40 | ARROZ | Granos blancos que se cocinan | Comida | **NEW** |
| 41 | TREN | Viaja sobre rieles | Transporte | **NEW** |
| 42 | MOTO | Vehículo de dos ruedas con motor | Transporte | **NEW** |
| 43 | CANOA | Bote pequeño que se mueve con remos | Transporte | **NEW** |
| 44 | GLOBO | Se infla con aire | Objetos | **NEW** |
| 45 | LLAVE | Abre una puerta | Objetos | **NEW** |
| 46 | CAJA | Guardas cosas dentro de ella | Objetos | **NEW** |
| 47 | PLATO | Pones la comida en él | Objetos | **NEW** |
| 48 | PIANO | Instrumento con teclas blancas y negras | Musica | **NEW** |
| 49 | ROBOT | Máquina que se mueve sola | Tecnologia | **NEW** |
| 50 | NARIZ | Con ella hueles | Cuerpo | **NEW** |
| 51 | OREJA | Con ella oyes | Cuerpo | **NEW** |
| 52 | ISLA | Tierra rodeada de agua | Naturaleza | **NEW** |

### Hangman, Spanish, Medium (52 words, 32 new)

| # | Word | Hint | Category | |
|---|---|---|---|---|
| 1 | MARIPOSA | Insecto con alas coloridas | Animales |  |
| 2 | ELEFANTE | Animal terrestre mas grande | Animales |  |
| 3 | MONTANA | Formacion de tierra muy alta | Naturaleza |  |
| 4 | ESTRELLA | Brilla en el cielo nocturno | Naturaleza |  |
| 5 | CHOCOLATE | Dulce hecho de cacao | Comida |  |
| 6 | DINOSAURIO | Reptil gigante extinto | Animales |  |
| 7 | UNIVERSO | Todo lo que existe | Ciencia |  |
| 8 | CASCADA | Agua que cae de un acantilado | Naturaleza |  |
| 9 | GUITARRA | Instrumento musical con cuerdas | Musica |  |
| 10 | PARAGUAS | Te protege de la lluvia | Objetos |  |
| 11 | SANDWICH | Comida entre dos panes | Comida |  |
| 12 | TECLADO | Dispositivo para escribir en la computadora | Tecnologia |  |
| 13 | LIMONADA | Bebida dulce de limon | Comida |  |
| 14 | ARCOIRIS | Arco de colores en el cielo | Naturaleza |  |
| 15 | ESQUELETO | Huesos del cuerpo | Cuerpo |  |
| 16 | VOLCAN | Montana que lanza lava | Naturaleza |  |
| 17 | PANQUEQUE | Comida plana para el desayuno | Comida |  |
| 18 | TOMATE | Fruta roja para ensaladas | Comida |  |
| 19 | ZANAHORIA | Vegetal naranja largo | Comida |  |
| 20 | CARPINTERO | Persona que trabaja con madera | Personas |  |
| 21 | TORTUGA | Animal lento con caparazón | Animales | **NEW** |
| 22 | CABALLO | Animal que puedes montar | Animales | **NEW** |
| 23 | BALLENA | El animal más grande del mar | Animales | **NEW** |
| 24 | CONEJO | Animal de orejas largas que salta | Animales | **NEW** |
| 25 | JIRAFA | El animal más alto, con cuello largo | Animales | **NEW** |
| 26 | CANGURO | Animal australiano que salta | Animales | **NEW** |
| 27 | COCODRILO | Reptil grande con mandíbulas fuertes | Animales | **NEW** |
| 28 | ARDILLA | Guarda nueces para el invierno | Animales | **NEW** |
| 29 | MANZANA | Fruta roja o verde que cruje | Comida | **NEW** |
| 30 | NARANJA | Fruta cítrica y redonda | Comida | **NEW** |
| 31 | AGUACATE | Fruta verde y cremosa | Comida | **NEW** |
| 32 | PALOMITAS | Las comes en el cine | Comida | **NEW** |
| 33 | GALLETA | Dulce horneado y crujiente | Comida | **NEW** |
| 34 | HELADO | Postre frío y dulce | Comida | **NEW** |
| 35 | ESCUELA | Lugar donde aprendes | Lugares | **NEW** |
| 36 | CASTILLO | Allí viven reyes y reinas | Lugares | **NEW** |
| 37 | BIBLIOTECA | Lugar lleno de libros para leer | Lugares | **NEW** |
| 38 | AEROPUERTO | De allí despegan los aviones | Lugares | **NEW** |
| 39 | BICICLETA | Tiene dos ruedas y pedales | Transporte | **NEW** |
| 40 | SUBMARINO | Barco que viaja bajo el agua | Transporte | **NEW** |
| 41 | TELESCOPIO | Sirve para mirar las estrellas | Ciencia | **NEW** |
| 42 | PLANETA | La Tierra es uno de ellos | Ciencia | **NEW** |
| 43 | MOCHILA | Bolsa que llevas en la espalda | Objetos | **NEW** |
| 44 | CUADERNO | Hojas para escribir en la escuela | Objetos | **NEW** |
| 45 | LINTERNA | Da luz en la oscuridad | Objetos | **NEW** |
| 46 | TROMPETA | Instrumento de metal que se sopla | Musica | **NEW** |
| 47 | MAESTRO | Persona que enseña en la escuela | Personas | **NEW** |
| 48 | ABECEDARIO | Todas las letras en orden | Lenguaje | **NEW** |
| 49 | AJEDREZ | Juego de mesa con reyes y peones | Juegos | **NEW** |
| 50 | PRIMAVERA | La estación de las flores | Tiempo | **NEW** |
| 51 | TORMENTA | Lluvia con truenos y rayos | Naturaleza | **NEW** |
| 52 | DESIERTO | Lugar seco con mucha arena | Naturaleza | **NEW** |

### Hangman, Spanish, Hard (56 words, 36 new)

| # | Word | Hint | Category | |
|---|---|---|---|---|
| 1 | AGRICULTURA | Cultivo de la tierra | Ciencia |  |
| 2 | ELECTRICIDAD | Energia que alimenta tu casa | Ciencia |  |
| 3 | FOTOGRAFIA | Arte de tomar fotos | Arte |  |
| 4 | IMAGINACION | Crear imagenes en tu mente | Acciones |  |
| 5 | VETERINARIO | Doctor de animales | Personas |  |
| 6 | TERMOMETRO | Mide la temperatura | Ciencia |  |
| 7 | ENCICLOPEDIA | Libro con todo el conocimiento | Objetos |  |
| 8 | SALTAMONTES | Insecto verde que salta | Animales |  |
| 9 | OBSERVATORIO | Lugar para ver las estrellas | Lugares |  |
| 10 | VECINDARIO | Zona donde vives | Lugares |  |
| 11 | SOBRESALIENTE | Excepcionalmente bueno | Lenguaje |  |
| 12 | TRAMPOLIN | Superficie para saltar | Deportes |  |
| 13 | COMPUTADORA | Maquina para trabajar y jugar | Tecnologia |  |
| 14 | RESTAURANTE | Lugar donde comes fuera de casa | Lugares |  |
| 15 | HELICOPTERO | Vehiculo volador con helices | Transporte |  |
| 16 | SUPERMERCADO | Tienda grande para comprar comida | Lugares |  |
| 17 | COMUNICACION | Intercambio de informacion | Lenguaje |  |
| 18 | MATEMATICAS | Ciencia de los numeros | Ciencia |  |
| 19 | TEMPERATURA | Medida de calor o frio | Ciencia |  |
| 20 | ROMPECABEZAS | Juego de piezas que encajan | Juegos |  |
| 21 | BIBLIOTECARIO | Persona que cuida los libros de la biblioteca | Personas | **NEW** |
| 22 | INVESTIGADOR | Persona que busca pistas y respuestas | Personas | **NEW** |
| 23 | PARACAIDISTA | Salta de un avión con paracaídas | Deportes | **NEW** |
| 24 | REFRIGERADOR | Mantiene fría la comida | Objetos | **NEW** |
| 25 | CALCULADORA | Hace las cuentas por ti | Tecnologia | **NEW** |
| 26 | ENTRENAMIENTO | Práctica para mejorar en un deporte | Deportes | **NEW** |
| 27 | CONOCIMIENTO | Todo lo que sabes y aprendes | Ciencia | **NEW** |
| 28 | PENSAMIENTO | Una idea que tienes en la mente | Acciones | **NEW** |
| 29 | MANTEQUILLA | Se unta en el pan tostado | Comida | **NEW** |
| 30 | ARQUITECTURA | El arte de diseñar edificios | Arte | **NEW** |
| 31 | MICROSCOPIO | Hace ver enormes las cosas diminutas | Ciencia | **NEW** |
| 32 | RINOCERONTE | Animal grande con un cuerno en la nariz | Animales | **NEW** |
| 33 | ORNITORRINCO | Animal con pico de pato que pone huevos | Animales | **NEW** |
| 34 | GUARDABOSQUES | Persona que cuida el bosque | Personas | **NEW** |
| 35 | RASCACIELOS | Edificio altísimo de la ciudad | Lugares | **NEW** |
| 36 | MOTOCICLETA | Vehículo de dos ruedas con motor | Transporte | **NEW** |
| 37 | FERROCARRIL | Camino de rieles por donde pasan los trenes | Transporte | **NEW** |
| 38 | UNIVERSIDAD | Donde se estudia después del colegio | Lugares | **NEW** |
| 39 | LABORATORIO | Lugar donde se hacen experimentos | Lugares | **NEW** |
| 40 | INSTRUMENTO | Objeto para hacer música | Musica | **NEW** |
| 41 | HAMBURGUESA | Carne dentro de un pan redondo | Comida | **NEW** |
| 42 | AURICULARES | Te los pones para escuchar música | Tecnologia | **NEW** |
| 43 | TRABALENGUAS | Frase difícil de decir rápido | Lenguaje | **NEW** |
| 44 | DICCIONARIO | Libro que explica las palabras | Objetos | **NEW** |
| 45 | VOCABULARIO | Las palabras que conoces | Lenguaje | **NEW** |
| 46 | EXPERIMENTO | Prueba que hace un científico | Ciencia | **NEW** |
| 47 | INVERNADERO | Casa de vidrio para las plantas | Lugares | **NEW** |
| 48 | MALABARISTA | Artista que lanza y atrapa pelotas | Personas | **NEW** |
| 49 | EQUILIBRISTA | Artista que camina sobre una cuerda | Personas | **NEW** |
| 50 | ANIVERSARIO | Se celebra cada año en una fecha especial | Tiempo | **NEW** |
| 51 | GENEROSIDAD | Compartir lo que tienes | Acciones | **NEW** |
| 52 | CREATIVIDAD | Capacidad de inventar cosas nuevas | Acciones | **NEW** |
| 53 | SOLIDARIDAD | Ayudar a quien lo necesita | Acciones | **NEW** |
| 54 | ELECTRICISTA | Persona que arregla cables y luces | Personas | **NEW** |
| 55 | PROGRAMADOR | Persona que escribe código | Tecnologia | **NEW** |
| 56 | EXPLORADORA | Persona que descubre lugares nuevos | Personas | **NEW** |

### Hangman, Portuguese, Easy (53 words, 33 new)

| # | Word | Hint | Category | |
|---|---|---|---|---|
| 1 | GATO | Animal que mia | Animais |  |
| 2 | LUA | Brilha a noite | Natureza |  |
| 3 | MESA | Movel para comer | Objetos |  |
| 4 | AGUA | Liquido para beber | Natureza |  |
| 5 | FLOR | Cresce no jardim | Natureza |  |
| 6 | PEIXE | Vive na agua | Animais |  |
| 7 | LIVRO | Tem paginas para ler | Objetos |  |
| 8 | FOGO | Produz calor e luz | Natureza |  |
| 9 | NEVE | Cai branca do ceu no inverno | Natureza |  |
| 10 | TIGRE | Felino com listras | Animais |  |
| 11 | MUNDO | Nosso planeta | Ciencia |  |
| 12 | NOITE | Quando o sol se vai | Tempo |  |
| 13 | LEITE | Bebida branca da vaca | Comida |  |
| 14 | QUEIJO | Feito com leite | Comida |  |
| 15 | BARCO | Navega na agua | Transporte |  |
| 16 | PRAIA | Areia junto ao mar | Lugares |  |
| 17 | PORTA | Abre e fecha a entrada | Objetos |  |
| 18 | PEDRA | Encontrada no chao, dura | Natureza |  |
| 19 | NUVEM | Branca e fofa no ceu | Natureza |  |
| 20 | CHUVA | Agua que cai do ceu | Natureza |  |
| 21 | CASA | O lugar onde você mora | Lugares | **NEW** |
| 22 | PATO | Ave que nada e faz quá-quá | Animais | **NEW** |
| 23 | VACA | Animal que dá leite | Animais | **NEW** |
| 24 | LOBO | Uiva para a lua | Animais | **NEW** |
| 25 | SAPO | Pula e coaxa | Animais | **NEW** |
| 26 | URSO | Animal grande e peludo | Animais | **NEW** |
| 27 | ZEBRA | Animal com listras pretas e brancas | Animais | **NEW** |
| 28 | PANDA | Urso preto e branco que come bambu | Animais | **NEW** |
| 29 | COALA | Animal australiano que vive nas árvores | Animais | **NEW** |
| 30 | CABRA | Animal com chifres que sobe morros | Animais | **NEW** |
| 31 | POLVO | Animal do mar com oito braços | Animais | **NEW** |
| 32 | PERA | Fruta com forma de sino | Comida | **NEW** |
| 33 | UVA | Fruta pequena que cresce em cachos | Comida | **NEW** |
| 34 | MANGA | Fruta tropical amarela e doce | Comida | **NEW** |
| 35 | PIZZA | Comida redonda com queijo e tomate | Comida | **NEW** |
| 36 | SOPA | Comida quente que se toma de colher | Comida | **NEW** |
| 37 | BOLO | Doce de aniversário | Comida | **NEW** |
| 38 | ARROZ | Grãos brancos do almoço | Comida | **NEW** |
| 39 | MILHO | Grão amarelo da espiga | Comida | **NEW** |
| 40 | TREM | Anda sobre trilhos | Transporte | **NEW** |
| 41 | CARRO | Veículo de quatro rodas | Transporte | **NEW** |
| 42 | CANOA | Barquinho que anda com remos | Transporte | **NEW** |
| 43 | BOLA | É redonda e quica | Objetos | **NEW** |
| 44 | CAMA | Você dorme nela | Objetos | **NEW** |
| 45 | CAIXA | Você guarda coisas dentro dela | Objetos | **NEW** |
| 46 | CHAVE | Abre a porta | Objetos | **NEW** |
| 47 | PIANO | Instrumento com teclas pretas e brancas | Musica | **NEW** |
| 48 | NARIZ | Você sente cheiros com ele | Corpo | **NEW** |
| 49 | OLHO | Você enxerga com ele | Corpo | **NEW** |
| 50 | ILHA | Terra cercada de água | Natureza | **NEW** |
| 51 | FOLHA | Cresce nos galhos das árvores | Natureza | **NEW** |
| 52 | GELO | Água congelada | Natureza | **NEW** |
| 53 | DADO | Cubo com números para jogar | Jogos | **NEW** |

### Hangman, Portuguese, Medium (52 words, 32 new)

| # | Word | Hint | Category | |
|---|---|---|---|---|
| 1 | BORBOLETA | Inseto com asas coloridas | Animais |  |
| 2 | ELEFANTE | Maior animal terrestre | Animais |  |
| 3 | MONTANHA | Formacao de terra muito alta | Natureza |  |
| 4 | ESTRELA | Brilha no ceu a noite | Natureza |  |
| 5 | CHOCOLATE | Doce feito de cacau | Comida |  |
| 6 | UNIVERSO | Tudo que existe | Ciencia |  |
| 7 | CASCATA | Agua caindo de um penhasco | Natureza |  |
| 8 | GUITARRA | Instrumento musical com cordas | Musica |  |
| 9 | TECLADO | Dispositivo para digitar | Tecnologia |  |
| 10 | LIMONADA | Bebida doce de limao | Comida |  |
| 11 | ARCOIRIS | Arco de cores no ceu | Natureza |  |
| 12 | ESQUELETO | Ossos do corpo | Corpo |  |
| 13 | VULCAO | Montanha que lanca lava | Natureza |  |
| 14 | PANQUECA | Comida plana para o cafe | Comida |  |
| 15 | TOMATE | Fruta vermelha para saladas | Comida |  |
| 16 | CENOURA | Vegetal laranja comprido | Comida |  |
| 17 | TARTARUGA | Animal lento com casco | Animais |  |
| 18 | COGUMELO | Fungo que cresce na floresta | Natureza |  |
| 19 | CANGURU | Animal australiano que pula | Animais |  |
| 20 | GIRAFA | Animal mais alto do mundo | Animais |  |
| 21 | CAVALO | Animal que você pode montar | Animais | **NEW** |
| 22 | BALEIA | O maior animal do mar | Animais | **NEW** |
| 23 | COELHO | Animal de orelhas compridas que pula | Animais | **NEW** |
| 24 | MACACO | Adora subir em árvores | Animais | **NEW** |
| 25 | GOLFINHO | Mamífero esperto que vive no mar | Animais | **NEW** |
| 26 | PINGUIM | Ave que nada, mas não voa | Animais | **NEW** |
| 27 | CROCODILO | Réptil grande de boca enorme | Animais | **NEW** |
| 28 | JOANINHA | Inseto vermelho com bolinhas pretas | Animais | **NEW** |
| 29 | CORUJA | Ave da noite de olhos grandes | Animais | **NEW** |
| 30 | ABACAXI | Fruta tropical com coroa de folhas | Comida | **NEW** |
| 31 | MELANCIA | Fruta grande, verde por fora e vermelha por dentro | Comida | **NEW** |
| 32 | MORANGO | Fruta vermelha com sementinhas | Comida | **NEW** |
| 33 | LARANJA | Fruta cítrica e redonda | Comida | **NEW** |
| 34 | SORVETE | Sobremesa gelada e doce | Comida | **NEW** |
| 35 | BISCOITO | Docinho crocante assado no forno | Comida | **NEW** |
| 36 | ESCOLA | Lugar onde você aprende | Lugares | **NEW** |
| 37 | CASTELO | Onde moram reis e rainhas | Lugares | **NEW** |
| 38 | BIBLIOTECA | Lugar cheio de livros | Lugares | **NEW** |
| 39 | AEROPORTO | Lugar de onde os aviões decolam | Lugares | **NEW** |
| 40 | BICICLETA | Tem duas rodas e pedais | Transporte | **NEW** |
| 41 | SUBMARINO | Barco que viaja debaixo da água | Transporte | **NEW** |
| 42 | FOGUETE | Viaja para o espaço | Transporte | **NEW** |
| 43 | PLANETA | A Terra é um deles | Ciencia | **NEW** |
| 44 | MOCHILA | Bolsa que você leva nas costas | Objetos | **NEW** |
| 45 | CADERNO | Folhas para escrever na escola | Objetos | **NEW** |
| 46 | VIOLINO | Instrumento de cordas tocado com arco | Musica | **NEW** |
| 47 | PROFESSOR | Pessoa que ensina na escola | Pessoas | **NEW** |
| 48 | ALFABETO | Todas as letras em ordem | Linguagem | **NEW** |
| 49 | XADREZ | Jogo de tabuleiro com reis e peões | Jogos | **NEW** |
| 50 | PRIMAVERA | A estação das flores | Tempo | **NEW** |
| 51 | TEMPESTADE | Chuva forte com trovões e raios | Natureza | **NEW** |
| 52 | FLORESTA | Lugar com muitas árvores | Natureza | **NEW** |

### Hangman, Portuguese, Hard (60 words, 40 new)

| # | Word | Hint | Category | |
|---|---|---|---|---|
| 1 | AGRICULTURA | Cultivo da terra | Ciencia |  |
| 2 | ELETRICIDADE | Energia que alimenta sua casa | Ciencia |  |
| 3 | FOTOGRAFIA | Arte de tirar fotos | Arte |  |
| 4 | IMAGINACAO | Criar imagens na mente | Acoes |  |
| 5 | VETERINARIO | Medico de animais | Pessoas |  |
| 6 | TERMOMETRO | Mede a temperatura | Ciencia |  |
| 7 | ENCICLOPEDIA | Livro com todo o conhecimento | Objetos |  |
| 8 | GAFANHOTO | Inseto verde que pula | Animais |  |
| 9 | OBSERVATORIO | Lugar para ver as estrelas | Lugares |  |
| 10 | VIZINHANCA | Area onde voce mora | Lugares |  |
| 11 | EXCEPCIONAL | Excepcionalmente bom | Linguagem |  |
| 12 | TRAMPOLIM | Superficie para pular | Esportes |  |
| 13 | COMPUTADOR | Maquina para trabalhar e jogar | Tecnologia |  |
| 14 | RESTAURANTE | Lugar onde come fora de casa | Lugares |  |
| 15 | HELICOPTERO | Veiculo voador com helices | Transporte |  |
| 16 | SUPERMERCADO | Loja grande para comprar comida | Lugares |  |
| 17 | COMUNICACAO | Troca de informacao | Linguagem |  |
| 18 | MATEMATICA | Ciencia dos numeros | Ciencia |  |
| 19 | TEMPERATURA | Medida de calor ou frio | Ciencia |  |
| 20 | QUEBRACABECA | Jogo de pecas que encaixam | Jogos |  |
| 21 | CALCULADORA | Faz as contas para você | Tecnologia | **NEW** |
| 22 | PROGRAMADOR | Pessoa que escreve código | Tecnologia | **NEW** |
| 23 | DESCOBRIMENTO | Quando se encontra algo novo | Ciencia | **NEW** |
| 24 | CONHECIMENTO | Tudo o que você sabe e aprende | Ciencia | **NEW** |
| 25 | TREINAMENTO | Prática para melhorar num esporte | Esportes | **NEW** |
| 26 | ACAMPAMENTO | Lugar com barracas no meio da natureza | Lugares | **NEW** |
| 27 | RINOCERONTE | Animal grande com chifre no nariz | Animais | **NEW** |
| 28 | ORNITORRINCO | Animal com bico de pato que bota ovos | Animais | **NEW** |
| 29 | MOTOCICLETA | Veículo de duas rodas com motor | Transporte | **NEW** |
| 30 | UNIVERSIDADE | Onde se estuda depois da escola | Lugares | **NEW** |
| 31 | INSTRUMENTO | Objeto para fazer música | Musica | **NEW** |
| 32 | EXPERIMENTO | Teste feito por um cientista | Ciencia | **NEW** |
| 33 | MALABARISTA | Artista que joga e pega bolinhas | Pessoas | **NEW** |
| 34 | EQUILIBRISTA | Artista que anda sobre uma corda | Pessoas | **NEW** |
| 35 | GENEROSIDADE | Dividir o que você tem | Acoes | **NEW** |
| 36 | CRIATIVIDADE | Capacidade de inventar coisas novas | Acoes | **NEW** |
| 37 | SOLIDARIEDADE | Ajudar quem precisa | Acoes | **NEW** |
| 38 | CURIOSIDADE | Vontade de saber mais | Acoes | **NEW** |
| 39 | AGRADECIMENTO | Quando você diz obrigado | Linguagem | **NEW** |
| 40 | ELETRICISTA | Pessoa que conserta fios e luzes | Pessoas | **NEW** |
| 41 | EXPLORADORA | Pessoa que descobre lugares novos | Pessoas | **NEW** |
| 42 | INVESTIGADOR | Pessoa que procura pistas e respostas | Pessoas | **NEW** |
| 43 | PARAQUEDISTA | Salta de avião com paraquedas | Esportes | **NEW** |
| 44 | ESCORREGADOR | Brinquedo do parque para escorregar | Jogos | **NEW** |
| 45 | BASQUETEBOL | Esporte de jogar a bola na cesta | Esportes | **NEW** |
| 46 | ARQUIBANCADA | Onde a torcida senta no estádio | Lugares | **NEW** |
| 47 | APARTAMENTO | Casa dentro de um prédio | Lugares | **NEW** |
| 48 | CARPINTEIRO | Pessoa que trabalha com madeira | Pessoas | **NEW** |
| 49 | ESCARAVELHO | Besouro de casca dura e brilhante | Animais | **NEW** |
| 50 | ORANGOTANGO | Macaco grande de pelo laranja | Animais | **NEW** |
| 51 | REFRIGERADOR | Mantém a comida gelada | Objetos | **NEW** |
| 52 | DESPERTADOR | Relógio que toca para você acordar | Objetos | **NEW** |
| 53 | AVENTUREIRO | Pessoa que adora aventuras | Pessoas | **NEW** |
| 54 | ARQUITETURA | A arte de projetar prédios | Arte | **NEW** |
| 55 | CABELEIREIRO | Pessoa que corta cabelo | Pessoas | **NEW** |
| 56 | ILUSIONISTA | Mágico que faz truques incríveis | Pessoas | **NEW** |
| 57 | BRINCADEIRA | Algo divertido para fazer com os amigos | Jogos | **NEW** |
| 58 | DIVERTIMENTO | Diversão e alegria | Jogos | **NEW** |
| 59 | CACHORRINHO | Um cachorro filhote | Animais | **NEW** |
| 60 | ECOSSISTEMA | Os seres vivos e o lugar onde vivem | Natureza | **NEW** |

## Bubble Pop

### Bubble Pop, English, Easy (52 words, 32 new)

| # | Word | Hint | Emoji | |
|---|---|---|---|---|
| 1 | CAT | A furry pet that purrs | 🐱 |  |
| 2 | DOG | A loyal pet that barks | 🐶 |  |
| 3 | SUN | It shines in the sky | ☀️ |  |
| 4 | FISH | It swims in water | 🐟 |  |
| 5 | BALL | You throw and catch it | ⚽ |  |
| 6 | TREE | It has leaves and branches | 🌳 |  |
| 7 | BIRD | It flies in the sky | 🐦 |  |
| 8 | CAKE | A sweet birthday treat | 🎂 |  |
| 9 | STAR | It twinkles at night | ⭐ |  |
| 10 | FROG | A green animal that jumps | 🐸 |  |
| 11 | MOON | You see it at night | 🌙 |  |
| 12 | RAIN | Water falling from clouds | 🌧️ |  |
| 13 | BOAT | It floats on water | ⛵ |  |
| 14 | BEAR | A big furry animal | 🐻 |  |
| 15 | DUCK | It says quack | 🦆 |  |
| 16 | LAMP | It gives you light | 💡 |  |
| 17 | BOOK | You read stories in it | 📖 |  |
| 18 | BELL | It makes a ringing sound | 🔔 |  |
| 19 | KITE | It flies with the wind | 🪁 |  |
| 20 | DRUM | You hit it to make music | 🥁 |  |
| 21 | COW | A farm animal that gives milk | 🐮 | **NEW** |
| 22 | PIG | A pink farm animal that oinks | 🐷 | **NEW** |
| 23 | HEN | A farm bird that lays eggs | 🐔 | **NEW** |
| 24 | BEE | It buzzes and makes honey | 🐝 | **NEW** |
| 25 | ANT | A tiny insect that lives in a colony | 🐜 | **NEW** |
| 26 | OWL | A bird that hoots at night | 🦉 | **NEW** |
| 27 | FOX | A clever animal with a bushy tail | 🦊 | **NEW** |
| 28 | BAT | It flies at night and hangs upside down | 🦇 | **NEW** |
| 29 | BUS | A big vehicle that carries many riders | 🚌 | **NEW** |
| 30 | CAR | It has four wheels and drives on roads | 🚗 | **NEW** |
| 31 | VAN | A small truck for people or boxes | 🚐 | **NEW** |
| 32 | BIKE | It has two wheels and pedals | 🚲 | **NEW** |
| 33 | HAT | You wear it on your head | 🎩 | **NEW** |
| 34 | KEY | It opens a lock | 🔑 | **NEW** |
| 35 | EGG | A chick hatches from it | 🥚 | **NEW** |
| 36 | CUP | You drink from it | ☕ | **NEW** |
| 37 | BED | You sleep in it | 🛏️ | **NEW** |
| 38 | MAP | It shows you the way | 🗺️ | **NEW** |
| 39 | SOCK | It keeps your foot warm | 🧦 | **NEW** |
| 40 | SHOE | You tie its laces | 👟 | **NEW** |
| 41 | MILK | A white drink from cows | 🥛 | **NEW** |
| 42 | CORN | A yellow vegetable on a cob | 🌽 | **NEW** |
| 43 | LION | A big cat with a mane | 🦁 | **NEW** |
| 44 | TENT | You sleep in it when camping | ⛺ | **NEW** |
| 45 | GIFT | A present wrapped in paper | 🎁 | **NEW** |
| 46 | LEAF | It grows on a tree branch | 🍃 | **NEW** |
| 47 | ROSE | A red flower with thorns | 🌹 | **NEW** |
| 48 | CRAB | It walks sideways on the beach | 🦀 | **NEW** |
| 49 | PEAR | A fruit shaped like a bell | 🍐 | **NEW** |
| 50 | DICE | You roll them in board games | 🎲 | **NEW** |
| 51 | SNOW | Cold white flakes in winter | ☃️ | **NEW** |
| 52 | RING | Jewelry you wear on a finger | 💍 | **NEW** |

### Bubble Pop, English, Medium (52 words, 32 new)

| # | Word | Hint | Emoji | |
|---|---|---|---|---|
| 1 | GUITAR | A stringed instrument | 🎸 |  |
| 2 | PLANET | Earth is one of these | 🪐 |  |
| 3 | BRIDGE | It crosses over water | 🌉 |  |
| 4 | CASTLE | Where kings and queens live | 🏰 |  |
| 5 | ROCKET | It flies to space | 🚀 |  |
| 6 | PIRATE | A sailor who seeks treasure | 🏴‍☠️ |  |
| 7 | DRAGON | A mythical fire-breathing creature | 🐉 |  |
| 8 | JUNGLE | A thick tropical forest | 🌴 |  |
| 9 | RABBIT | A fluffy animal with long ears | 🐰 |  |
| 10 | PENCIL | You write with it | ✏️ |  |
| 11 | FLOWER | It blooms in a garden | 🌺 |  |
| 12 | TURTLE | A slow animal with a shell | 🐢 |  |
| 13 | CANDLE | It has a flame on top | 🕯️ |  |
| 14 | TROPHY | You win it in a competition | 🏆 |  |
| 15 | CAMERA | You take photos with it | 📷 |  |
| 16 | ISLAND | Land surrounded by water | 🏝️ |  |
| 17 | PARROT | A colorful talking bird | 🦜 |  |
| 18 | HAMMER | A tool for hitting nails | 🔨 |  |
| 19 | COOKIE | A sweet baked snack | 🍪 |  |
| 20 | WIZARD | A magical person with a wand | 🧙 |  |
| 21 | MONKEY | A playful animal that swings from trees | 🐒 | **NEW** |
| 22 | TOMATO | A red fruit used in salads | 🍅 | **NEW** |
| 23 | CARROT | An orange vegetable that rabbits love | 🥕 | **NEW** |
| 24 | BANANA | A long yellow fruit you peel | 🍌 | **NEW** |
| 25 | CHERRY | A small red fruit with a pit | 🍒 | **NEW** |
| 26 | ORANGE | A round citrus fruit and a color | 🍊 | **NEW** |
| 27 | POTATO | You can mash, bake or fry it | 🥔 | **NEW** |
| 28 | PEANUT | A nut that grows underground | 🥜 | **NEW** |
| 29 | CHEESE | A food made from milk that mice love | 🧀 | **NEW** |
| 30 | BURGER | A patty in a round bun | 🍔 | **NEW** |
| 31 | NOODLE | Long thin pasta, often in soup | 🍜 | **NEW** |
| 32 | PEPPER | A vegetable that can be sweet or spicy | 🌶️ | **NEW** |
| 33 | TURKEY | A big bird with a fan of tail feathers | 🦃 | **NEW** |
| 34 | LIZARD | A small reptile that loves the sun | 🦎 | **NEW** |
| 35 | SHRIMP | A small pink sea creature | 🦐 | **NEW** |
| 36 | ANCHOR | It keeps a ship from drifting away | ⚓ | **NEW** |
| 37 | MAGNET | It pulls metal toward it | 🧲 | **NEW** |
| 38 | RIBBON | A pretty band tied in a bow | 🎀 | **NEW** |
| 39 | VIOLIN | A string instrument played with a bow | 🎻 | **NEW** |
| 40 | SCHOOL | Where you go to learn | 🏫 | **NEW** |
| 41 | FOREST | Many trees growing together | 🌲 | **NEW** |
| 42 | DESERT | A hot, dry and sandy place | 🏜️ | **NEW** |
| 43 | WINTER | The coldest season of the year | ⛄ | **NEW** |
| 44 | AUTUMN | The season when leaves fall | 🍂 | **NEW** |
| 45 | TICKET | You need one to enter a show | 🎟️ | **NEW** |
| 46 | CRAYON | A wax stick for coloring | 🖍️ | **NEW** |
| 47 | GLOVES | They keep your hands warm | 🧤 | **NEW** |
| 48 | TENNIS | A sport played with rackets and a net | 🎾 | **NEW** |
| 49 | CIRCUS | A show with clowns and acrobats | 🎪 | **NEW** |
| 50 | PUZZLE | You fit the pieces together | 🧩 | **NEW** |
| 51 | LAPTOP | A computer you can carry | 💻 | **NEW** |
| 52 | SUNSET | When the sun goes down in the evening | 🌅 | **NEW** |

### Bubble Pop, English, Hard (52 words, 32 new)

| # | Word | Hint | Emoji | |
|---|---|---|---|---|
| 1 | ELEPHANT | The largest land animal | 🐘 |  |
| 2 | BUTTERFLY | A colorful insect with wings | 🦋 |  |
| 3 | TELESCOPE | You look at stars through it | 🔭 |  |
| 4 | SUBMARINE | A vessel that goes underwater | 🚢 |  |
| 5 | PINEAPPLE | A tropical spiky fruit | 🍍 |  |
| 6 | CROCODILE | A large reptile with big jaws | 🐊 |  |
| 7 | FIREWORKS | Colorful explosions in the sky | 🎆 |  |
| 8 | SNOWFLAKE | A tiny ice crystal from the sky | ❄️ |  |
| 9 | TREASURE | Hidden gold and jewels | 💎 |  |
| 10 | DINOSAUR | An extinct giant reptile | 🦕 |  |
| 11 | UMBRELLA | It keeps you dry in rain | ☂️ |  |
| 12 | SANDWICH | Bread with filling inside | 🥪 |  |
| 13 | KANGAROO | An Australian jumping animal | 🦘 |  |
| 14 | MUSHROOM | It grows on the forest floor | 🍄 |  |
| 15 | SCORPION | An arachnid with a stinger tail | 🦂 |  |
| 16 | MOUNTAIN | A very tall natural formation | 🏔️ |  |
| 17 | SKELETON | The bones inside your body | 💀 |  |
| 18 | AVOCADO | A green creamy fruit | 🥑 |  |
| 19 | DOLPHIN | A smart ocean mammal | 🐬 |  |
| 20 | VOLCANO | A mountain that erupts lava | 🌋 |  |
| 21 | PENGUIN | A bird that swims but cannot fly | 🐧 | **NEW** |
| 22 | GIRAFFE | The tallest animal, with a long neck | 🦒 | **NEW** |
| 23 | OCTOPUS | A sea animal with eight arms | 🐙 | **NEW** |
| 24 | HAMSTER | A small pet that runs on a wheel | 🐹 | **NEW** |
| 25 | SQUIRREL | A bushy-tailed animal that gathers nuts | 🐿️ | **NEW** |
| 26 | FLAMINGO | A pink bird that stands on one leg | 🦩 | **NEW** |
| 27 | PEACOCK | A bird with a colorful fan of feathers | 🦚 | **NEW** |
| 28 | HEDGEHOG | A small animal covered in spines | 🦔 | **NEW** |
| 29 | LADYBUG | A red beetle with black spots | 🐞 | **NEW** |
| 30 | UNICORN | A magical horse with one horn | 🦄 | **NEW** |
| 31 | RACCOON | A masked animal with a striped tail | 🦝 | **NEW** |
| 32 | GORILLA | The largest ape | 🦍 | **NEW** |
| 33 | RAINBOW | Colors in the sky after the rain | 🌈 | **NEW** |
| 34 | LIGHTNING | A bright flash in a storm | ⚡ | **NEW** |
| 35 | SNOWMAN | A figure built from snow | ⛄ | **NEW** |
| 36 | BALLOON | It floats when filled with helium | 🎈 | **NEW** |
| 37 | POPCORN | A snack you eat at the movies | 🍿 | **NEW** |
| 38 | PRETZEL | A twisted, salty snack | 🥨 | **NEW** |
| 39 | PANCAKE | A flat breakfast food with syrup | 🥞 | **NEW** |
| 40 | CUPCAKE | A small cake with frosting | 🧁 | **NEW** |
| 41 | COCONUT | A hard brown fruit with milk inside | 🥥 | **NEW** |
| 42 | BROCCOLI | A green vegetable like a tiny tree | 🥦 | **NEW** |
| 43 | CUCUMBER | A long green vegetable for salads | 🥒 | **NEW** |
| 44 | TRUMPET | A brass instrument you blow into | 🎺 | **NEW** |
| 45 | SAXOPHONE | A curved instrument often used in jazz | 🎷 | **NEW** |
| 46 | TRACTOR | A farm vehicle that pulls a plow | 🚜 | **NEW** |
| 47 | AIRPLANE | It carries people across the sky | ✈️ | **NEW** |
| 48 | SATELLITE | It circles Earth and sends signals | 🛰️ | **NEW** |
| 49 | KEYBOARD | You type on it | ⌨️ | **NEW** |
| 50 | BACKPACK | A bag you carry on your back | 🎒 | **NEW** |
| 51 | SCISSORS | A tool for cutting paper | ✂️ | **NEW** |
| 52 | COMPASS | It shows which way is north | 🧭 | **NEW** |

### Bubble Pop, Spanish, Easy (52 words, 52 new)

| # | Word | Hint | Emoji | |
|---|---|---|---|---|
| 1 | SOL | Brilla en el cielo de día | ☀️ | **NEW** |
| 2 | MAR | Mucha agua salada con olas | 🌊 | **NEW** |
| 3 | PAN | Se hornea con harina | 🍞 | **NEW** |
| 4 | OSO | Un animal grande y peludo | 🐻 | **NEW** |
| 5 | PEZ | Nada en el agua | 🐟 | **NEW** |
| 6 | AVE | Tiene plumas y alas | 🐦 | **NEW** |
| 7 | REY | Lleva corona y vive en un castillo | 🤴 | **NEW** |
| 8 | OJO | Con él puedes ver | 👁️ | **NEW** |
| 9 | LUZ | Nos deja ver en la oscuridad | 💡 | **NEW** |
| 10 | UVA | Fruta pequeña que crece en racimos | 🍇 | **NEW** |
| 11 | AJO | Tiene un olor muy fuerte | 🧄 | **NEW** |
| 12 | SAL | Le da sabor a la comida | 🧂 | **NEW** |
| 13 | ORO | Metal dorado y muy valioso | 🥇 | **NEW** |
| 14 | PIE | Caminas sobre él | 🦶 | **NEW** |
| 15 | BUS | Lleva a muchos pasajeros por la ciudad | 🚌 | **NEW** |
| 16 | GATO | Una mascota que maúlla | 🐱 | **NEW** |
| 17 | PATO | Un ave que hace cuac | 🦆 | **NEW** |
| 18 | LOBO | Aúlla a la luna | 🐺 | **NEW** |
| 19 | RANA | Salta y croa | 🐸 | **NEW** |
| 20 | VACA | Nos da leche | 🐮 | **NEW** |
| 21 | MONO | Le encanta trepar a los árboles | 🐒 | **NEW** |
| 22 | TORO | Un animal fuerte con cuernos | 🐂 | **NEW** |
| 23 | LORO | Un pájaro que repite palabras | 🦜 | **NEW** |
| 24 | PAVO | Un ave grande de granja | 🦃 | **NEW** |
| 25 | ROSA | Una flor con espinas | 🌹 | **NEW** |
| 26 | FLOR | Crece en el jardín | 🌸 | **NEW** |
| 27 | HOJA | Crece en las ramas de los árboles | 🍃 | **NEW** |
| 28 | PINO | Un árbol siempre verde con agujas | 🌲 | **NEW** |
| 29 | LUNA | La ves en el cielo de noche | 🌙 | **NEW** |
| 30 | NUBE | Blanca y esponjosa en el cielo | ☁️ | **NEW** |
| 31 | AGUA | La bebes cuando tienes sed | 💧 | **NEW** |
| 32 | ISLA | Tierra rodeada de agua | 🏝️ | **NEW** |
| 33 | LAGO | Agua tranquila rodeada de tierra | 🏞️ | **NEW** |
| 34 | CAMA | Duermes en ella | 🛏️ | **NEW** |
| 35 | TAZA | Bebes chocolate caliente en ella | ☕ | **NEW** |
| 36 | VASO | Bebes agua o leche en él | 🥛 | **NEW** |
| 37 | PERA | Una fruta con forma de campana | 🍐 | **NEW** |
| 38 | KIWI | Fruta peluda por fuera y verde por dentro | 🥝 | **NEW** |
| 39 | COCO | Fruta dura con agua dentro | 🥥 | **NEW** |
| 40 | SOPA | Comida caliente que se toma con cuchara | 🍲 | **NEW** |
| 41 | TACO | Comida mexicana en una tortilla | 🌮 | **NEW** |
| 42 | MIEL | Las abejas la hacen | 🍯 | **NEW** |
| 43 | JUGO | Bebida hecha de frutas | 🧃 | **NEW** |
| 44 | TREN | Viaja sobre rieles | 🚆 | **NEW** |
| 45 | AUTO | Tiene cuatro ruedas y un volante | 🚗 | **NEW** |
| 46 | MOTO | Tiene dos ruedas y un motor | 🏍️ | **NEW** |
| 47 | DADO | Lo lanzas en los juegos de mesa | 🎲 | **NEW** |
| 48 | MAPA | Te muestra el camino | 🗺️ | **NEW** |
| 49 | CASA | El lugar donde vives | 🏠 | **NEW** |
| 50 | MANO | Tiene cinco dedos | ✋ | **NEW** |
| 51 | HADA | Un ser mágico con alas | 🧚 | **NEW** |
| 52 | CAJA | Guardas cosas dentro de ella | 📦 | **NEW** |

### Bubble Pop, Spanish, Medium (52 words, 52 new)

| # | Word | Hint | Emoji | |
|---|---|---|---|---|
| 1 | CONEJO | Animal de orejas largas que salta | 🐰 | **NEW** |
| 2 | JIRAFA | El animal más alto, con cuello largo | 🦒 | **NEW** |
| 3 | GORILA | El simio más grande | 🦍 | **NEW** |
| 4 | GUSANO | Un bichito blando que se arrastra | 🐛 | **NEW** |
| 5 | PALOMA | Ave blanca, símbolo de la paz | 🕊️ | **NEW** |
| 6 | GATITO | Un gato bebé | 🐈 | **NEW** |
| 7 | CIERVO | Animal del bosque con astas | 🦌 | **NEW** |
| 8 | NUTRIA | Nada y flota de espaldas en el agua | 🦦 | **NEW** |
| 9 | IGUANA | Reptil verde que toma el sol | 🦎 | **NEW** |
| 10 | GRILLO | Insecto que canta de noche | 🦗 | **NEW** |
| 11 | BANANA | Fruta larga y amarilla | 🍌 | **NEW** |
| 12 | CEREZA | Fruta pequeña y roja con hueso | 🍒 | **NEW** |
| 13 | PEPINO | Verdura larga y verde para ensaladas | 🥒 | **NEW** |
| 14 | TOMATE | Fruto rojo de las ensaladas | 🍅 | **NEW** |
| 15 | HELADO | Postre frío y dulce | 🍦 | **NEW** |
| 16 | PASTEL | Lo comes en tu cumpleaños | 🎂 | **NEW** |
| 17 | FIDEOS | Pasta larga y fina para la sopa | 🍜 | **NEW** |
| 18 | POSTRE | Lo comes al final de la comida | 🍮 | **NEW** |
| 19 | CEREAL | Lo desayunas con leche | 🥣 | **NEW** |
| 20 | BATIDO | Bebida fría de leche y fruta | 🥤 | **NEW** |
| 21 | PELOTA | Es redonda y rebota | ⚽ | **NEW** |
| 22 | COHETE | Viaja al espacio | 🚀 | **NEW** |
| 23 | VELERO | Barco que avanza con el viento | ⛵ | **NEW** |
| 24 | TRINEO | Se desliza sobre la nieve | 🛷 | **NEW** |
| 25 | CORONA | La lleva un rey en la cabeza | 👑 | **NEW** |
| 26 | TIJERA | Sirve para cortar papel | ✂️ | **NEW** |
| 27 | REGALO | Te lo dan en tu cumpleaños | 🎁 | **NEW** |
| 28 | TAMBOR | Instrumento que tocas con palillos | 🥁 | **NEW** |
| 29 | ESCOBA | Barres el suelo con ella | 🧹 | **NEW** |
| 30 | PUERTA | La abres para entrar | 🚪 | **NEW** |
| 31 | MALETA | La llevas cuando viajas | 🧳 | **NEW** |
| 32 | ANILLO | Joya que llevas en el dedo | 💍 | **NEW** |
| 33 | ZAPATO | Lo usas en el pie | 👞 | **NEW** |
| 34 | CAMISA | Prenda con botones y cuello | 👔 | **NEW** |
| 35 | GUANTE | Abriga tu mano en invierno | 🧤 | **NEW** |
| 36 | COMETA | Bola de hielo con una cola brillante | ☄️ | **NEW** |
| 37 | BOSQUE | Muchos árboles juntos | 🌳 | **NEW** |
| 38 | CACTUS | Planta con espinas del desierto | 🌵 | **NEW** |
| 39 | TRUENO | Ruido fuerte en una tormenta | ⛈️ | **NEW** |
| 40 | LLUVIA | Agua que cae de las nubes | 🌧️ | **NEW** |
| 41 | VERANO | La estación más calurosa | 🏖️ | **NEW** |
| 42 | PECERA | Allí viven los peces de colores | 🐠 | **NEW** |
| 43 | PIRATA | Navega en busca de tesoros | 🏴‍☠️ | **NEW** |
| 44 | DOCTOR | Cura a las personas enfermas | 🩺 | **NEW** |
| 45 | CIUDAD | Lugar con muchos edificios y calles | 🏙️ | **NEW** |
| 46 | PUENTE | Cruza por encima de un río | 🌉 | **NEW** |
| 47 | TIENDA | Lugar donde compras cosas | 🏪 | **NEW** |
| 48 | GRANJA | Allí viven vacas y gallinas | 🚜 | **NEW** |
| 49 | TROFEO | Lo ganas en una competencia | 🏆 | **NEW** |
| 50 | CUENTO | Una historia para leer antes de dormir | 📖 | **NEW** |
| 51 | DIBUJO | Lo haces con lápices de colores | 🖍️ | **NEW** |
| 52 | CORREO | Así llegan las cartas a tu casa | 📬 | **NEW** |

### Bubble Pop, Spanish, Hard (52 words, 52 new)

| # | Word | Hint | Emoji | |
|---|---|---|---|---|
| 1 | ELEFANTE | El animal terrestre más grande | 🐘 | **NEW** |
| 2 | MARIPOSA | Insecto con alas de colores | 🦋 | **NEW** |
| 3 | TORTUGA | Animal lento con caparazón | 🐢 | **NEW** |
| 4 | CABALLO | Animal que puedes montar | 🐴 | **NEW** |
| 5 | BALLENA | El animal más grande del mar | 🐋 | **NEW** |
| 6 | CAMELLO | Animal del desierto con jorobas | 🐫 | **NEW** |
| 7 | ARDILLA | Guarda nueces para el invierno | 🐿️ | **NEW** |
| 8 | CANGREJO | Camina de lado en la playa | 🦀 | **NEW** |
| 9 | GALLINA | Ave de granja que pone huevos | 🐔 | **NEW** |
| 10 | COCODRILO | Reptil grande con mandíbulas fuertes | 🐊 | **NEW** |
| 11 | CANGURO | Animal australiano que salta | 🦘 | **NEW** |
| 12 | MAPACHE | Animal con antifaz y cola rayada | 🦝 | **NEW** |
| 13 | FLAMENCO | Ave rosada que se para en una pata | 🦩 | **NEW** |
| 14 | CARACOL | Lleva su casa en la espalda | 🐌 | **NEW** |
| 15 | HORMIGA | Insecto pequeño y muy trabajador | 🐜 | **NEW** |
| 16 | MARIQUITA | Insecto rojo con puntos negros | 🐞 | **NEW** |
| 17 | UNICORNIO | Caballo mágico con un cuerno | 🦄 | **NEW** |
| 18 | LEOPARDO | Felino de pelaje con manchas | 🐆 | **NEW** |
| 19 | LECHUZA | Ave nocturna de ojos grandes | 🦉 | **NEW** |
| 20 | LANGOSTA | Animal marino con pinzas grandes | 🦞 | **NEW** |
| 21 | MANZANA | Fruta roja o verde que cruje | 🍎 | **NEW** |
| 22 | NARANJA | Fruta cítrica y redonda | 🍊 | **NEW** |
| 23 | AGUACATE | Fruta verde y cremosa | 🥑 | **NEW** |
| 24 | ZANAHORIA | Verdura naranja que les encanta a los conejos | 🥕 | **NEW** |
| 25 | LECHUGA | Hoja verde de las ensaladas | 🥬 | **NEW** |
| 26 | PALOMITAS | Las comes en el cine | 🍿 | **NEW** |
| 27 | GALLETA | Dulce horneado y crujiente | 🍪 | **NEW** |
| 28 | CHOCOLATE | Dulce hecho de cacao | 🍫 | **NEW** |
| 29 | CARAMELO | Dulce pequeño envuelto en papel | 🍬 | **NEW** |
| 30 | CALABAZA | Hortaliza grande y naranja | 🎃 | **NEW** |
| 31 | GUITARRA | Instrumento de seis cuerdas | 🎸 | **NEW** |
| 32 | TROMPETA | Instrumento de metal que se sopla | 🎺 | **NEW** |
| 33 | CASTILLO | Allí viven reyes y reinas | 🏰 | **NEW** |
| 34 | ESCUELA | Allí vas a aprender | 🏫 | **NEW** |
| 35 | HOSPITAL | Allí curan a los enfermos | 🏥 | **NEW** |
| 36 | PLANETA | La Tierra es uno de ellos | 🪐 | **NEW** |
| 37 | ESTRELLA | Brilla en el cielo de noche | ⭐ | **NEW** |
| 38 | DESIERTO | Lugar seco y lleno de arena | 🏜️ | **NEW** |
| 39 | BICICLETA | Tiene dos ruedas y pedales | 🚲 | **NEW** |
| 40 | PARAGUAS | Te protege de la lluvia | ☂️ | **NEW** |
| 41 | MOCHILA | Bolsa que llevas en la espalda | 🎒 | **NEW** |
| 42 | CUADERNO | Hojas para escribir en la escuela | 📓 | **NEW** |
| 43 | CUCHARA | La usas para tomar sopa | 🥄 | **NEW** |
| 44 | MARTILLO | Herramienta para clavar clavos | 🔨 | **NEW** |
| 45 | BUFANDA | Abriga tu cuello en invierno | 🧣 | **NEW** |
| 46 | SOMBRERO | Te protege la cabeza del sol | 👒 | **NEW** |
| 47 | MEDALLA | Premio que te cuelgan del cuello | 🏅 | **NEW** |
| 48 | GIRASOL | Flor amarilla que mira al sol | 🌻 | **NEW** |
| 49 | PALMERA | Árbol de playa con hojas grandes | 🌴 | **NEW** |
| 50 | AJEDREZ | Juego de mesa con reyes y peones | ♟️ | **NEW** |
| 51 | LINTERNA | Da luz cuando está oscuro | 🔦 | **NEW** |
| 52 | PRINCESA | Hija de un rey y una reina | 👸 | **NEW** |

### Bubble Pop, Portuguese, Easy (52 words, 52 new)

| # | Word | Hint | Emoji | |
|---|---|---|---|---|
| 1 | SOL | Brilha no céu durante o dia | ☀️ | **NEW** |
| 2 | MAR | Muita água salgada com ondas | 🌊 | **NEW** |
| 3 | LUA | Brilha no céu à noite | 🌙 | **NEW** |
| 4 | MEL | As abelhas fazem | 🍯 | **NEW** |
| 5 | SAL | Dá sabor à comida | 🧂 | **NEW** |
| 6 | UVA | Fruta pequena que cresce em cachos | 🍇 | **NEW** |
| 7 | REI | Usa coroa e mora num castelo | 🤴 | **NEW** |
| 8 | OVO | A galinha bota | 🥚 | **NEW** |
| 9 | RIO | Água doce que corre até o mar | 🏞️ | **NEW** |
| 10 | AVE | Tem penas e asas | 🐦 | **NEW** |
| 11 | GATO | Animal de estimação que mia | 🐱 | **NEW** |
| 12 | PATO | Ave que faz quá-quá | 🦆 | **NEW** |
| 13 | LOBO | Uiva para a lua | 🐺 | **NEW** |
| 14 | SAPO | Pula e coaxa | 🐸 | **NEW** |
| 15 | VACA | Dá leite | 🐮 | **NEW** |
| 16 | URSO | Animal grande e peludo | 🐻 | **NEW** |
| 17 | RATO | Bicho pequeno que adora queijo | 🐭 | **NEW** |
| 18 | GALO | Canta bem cedo de manhã | 🐓 | **NEW** |
| 19 | ROSA | Flor com espinhos | 🌹 | **NEW** |
| 20 | FLOR | Cresce no jardim | 🌸 | **NEW** |
| 21 | NEVE | Cai branquinha do céu no inverno | ❄️ | **NEW** |
| 22 | GELO | Água congelada | 🧊 | **NEW** |
| 23 | FOGO | É quente e brilhante | 🔥 | **NEW** |
| 24 | ILHA | Terra cercada de água | 🏝️ | **NEW** |
| 25 | CAMA | Você dorme nela | 🛏️ | **NEW** |
| 26 | COPO | Você bebe água nele | 🥛 | **NEW** |
| 27 | PERA | Fruta com forma de sino | 🍐 | **NEW** |
| 28 | KIWI | Fruta peluda por fora e verde por dentro | 🥝 | **NEW** |
| 29 | SOPA | Comida quente que se toma de colher | 🍲 | **NEW** |
| 30 | ALHO | Tem um cheiro bem forte | 🧄 | **NEW** |
| 31 | BOLO | Doce de aniversário | 🎂 | **NEW** |
| 32 | SUCO | Bebida feita de frutas | 🧃 | **NEW** |
| 33 | TREM | Anda sobre trilhos | 🚆 | **NEW** |
| 34 | MOTO | Tem duas rodas e um motor | 🏍️ | **NEW** |
| 35 | BOLA | É redonda e quica | ⚽ | **NEW** |
| 36 | DADO | Você joga em jogos de tabuleiro | 🎲 | **NEW** |
| 37 | MAPA | Mostra o caminho | 🗺️ | **NEW** |
| 38 | CASA | O lugar onde você mora | 🏠 | **NEW** |
| 39 | OLHO | Você enxerga com ele | 👁️ | **NEW** |
| 40 | BOTA | Calçado de cano alto | 👢 | **NEW** |
| 41 | MEIA | Você usa no pé, dentro do sapato | 🧦 | **NEW** |
| 42 | FADA | Ser mágico com asas | 🧚 | **NEW** |
| 43 | VELA | Dá luz com a sua chama | 🕯️ | **NEW** |
| 44 | NAVE | Viaja pelo espaço | 🚀 | **NEW** |
| 45 | PIPA | Voa com o vento, presa numa linha | 🪁 | **NEW** |
| 46 | ANEL | Joia que você usa no dedo | 💍 | **NEW** |
| 47 | SINO | Toca quando você balança | 🔔 | **NEW** |
| 48 | FITA | Laço bonito de tecido | 🎀 | **NEW** |
| 49 | MALA | Você leva quando viaja | 🧳 | **NEW** |
| 50 | LUVA | Esquenta a sua mão | 🧤 | **NEW** |
| 51 | FOTO | Imagem tirada com uma câmera | 📷 | **NEW** |
| 52 | OSSO | O cachorro adora roer | 🦴 | **NEW** |

### Bubble Pop, Portuguese, Medium (52 words, 52 new)

| # | Word | Hint | Emoji | |
|---|---|---|---|---|
| 1 | COELHO | Animal de orelhas compridas que pula | 🐰 | **NEW** |
| 2 | GIRAFA | O animal mais alto, de pescoço comprido | 🦒 | **NEW** |
| 3 | GORILA | O maior de todos os macacos | 🦍 | **NEW** |
| 4 | MACACO | Adora subir em árvores | 🐒 | **NEW** |
| 5 | CAVALO | Animal que você pode montar | 🐴 | **NEW** |
| 6 | BALEIA | O maior animal do mar | 🐋 | **NEW** |
| 7 | CAMELO | Animal do deserto com corcovas | 🐫 | **NEW** |
| 8 | OVELHA | Dá lã para fazer roupas | 🐑 | **NEW** |
| 9 | CORUJA | Ave da noite de olhos grandes | 🦉 | **NEW** |
| 10 | ABELHA | Faz mel e zumbe | 🐝 | **NEW** |
| 11 | LONTRA | Nada e boia de barriga para cima | 🦦 | **NEW** |
| 12 | IGUANA | Réptil verde que adora tomar sol | 🦎 | **NEW** |
| 13 | RAPOSA | Animal esperto de cauda peluda | 🦊 | **NEW** |
| 14 | PARDAL | Passarinho marrom comum nas cidades | 🐦 | **NEW** |
| 15 | BANANA | Fruta comprida e amarela | 🍌 | **NEW** |
| 16 | CEREJA | Fruta pequena e vermelha com caroço | 🍒 | **NEW** |
| 17 | TOMATE | Fruto vermelho da salada | 🍅 | **NEW** |
| 18 | PEPINO | Legume verde e comprido | 🥒 | **NEW** |
| 19 | BATATA | Pode ser frita, cozida ou assada | 🥔 | **NEW** |
| 20 | CEBOLA | Faz a gente chorar quando é cortada | 🧅 | **NEW** |
| 21 | ALFACE | Folha verde da salada | 🥬 | **NEW** |
| 22 | PIPOCA | Você come no cinema | 🍿 | **NEW** |
| 23 | QUEIJO | Feito de leite; o rato adora | 🧀 | **NEW** |
| 24 | CEREAL | Você come com leite no café da manhã | 🥣 | **NEW** |
| 25 | SALADA | Prato de folhas e legumes | 🥗 | **NEW** |
| 26 | BOMBOM | Docinho de chocolate | 🍬 | **NEW** |
| 27 | CANETA | Você escreve com ela | 🖊️ | **NEW** |
| 28 | PINCEL | Você pinta quadros com ele | 🖌️ | **NEW** |
| 29 | TAMBOR | Instrumento que se toca com baquetas | 🥁 | **NEW** |
| 30 | TRATOR | Veículo que trabalha na fazenda | 🚜 | **NEW** |
| 31 | PATINS | Calçados para deslizar no gelo | ⛸️ | **NEW** |
| 32 | SAPATO | Você calça nos pés | 👞 | **NEW** |
| 33 | CAMISA | Roupa com botões e gola | 👔 | **NEW** |
| 34 | CASACO | Agasalho para os dias frios | 🧥 | **NEW** |
| 35 | PACOTE | Caixa embrulhada para entrega | 📦 | **NEW** |
| 36 | CANECA | Xícara grande com alça | ☕ | **NEW** |
| 37 | COLHER | Você toma sopa com ela | 🥄 | **NEW** |
| 38 | PETECA | Brinquedo com penas que se joga com a mão | 🏸 | **NEW** |
| 39 | XADREZ | Jogo de tabuleiro com reis e peões | ♟️ | **NEW** |
| 40 | COMETA | Bola de gelo com uma cauda brilhante | ☄️ | **NEW** |
| 41 | CONCHA | Você encontra na areia da praia | 🐚 | **NEW** |
| 42 | OUTONO | Estação em que as folhas caem | 🍂 | **NEW** |
| 43 | PLANTA | Ser vivo verde que cresce na terra | 🌱 | **NEW** |
| 44 | PIRATA | Navega em busca de tesouros | 🏴‍☠️ | **NEW** |
| 45 | ATLETA | Pessoa que pratica esportes | 🏃 | **NEW** |
| 46 | PILOTO | Pessoa que comanda o avião | ✈️ | **NEW** |
| 47 | CANTOR | Pessoa que canta | 🎤 | **NEW** |
| 48 | CIDADE | Lugar com muitos prédios e ruas | 🏙️ | **NEW** |
| 49 | ESCOLA | Lugar onde você aprende | 🏫 | **NEW** |
| 50 | CINEMA | Lugar onde você assiste a filmes | 🎬 | **NEW** |
| 51 | TEATRO | Lugar onde os atores se apresentam | 🎭 | **NEW** |
| 52 | PARQUE | Lugar para brincar ao ar livre | 🎡 | **NEW** |

### Bubble Pop, Portuguese, Hard (52 words, 52 new)

| # | Word | Hint | Emoji | |
|---|---|---|---|---|
| 1 | ELEFANTE | O maior animal terrestre | 🐘 | **NEW** |
| 2 | BORBOLETA | Inseto de asas coloridas | 🦋 | **NEW** |
| 3 | TARTARUGA | Anda devagar e tem casco | 🐢 | **NEW** |
| 4 | GOLFINHO | Mamífero esperto que vive no mar | 🐬 | **NEW** |
| 5 | CROCODILO | Réptil grande de boca enorme | 🐊 | **NEW** |
| 6 | CANGURU | Animal australiano que pula | 🦘 | **NEW** |
| 7 | PINGUIM | Ave que nada, mas não voa | 🐧 | **NEW** |
| 8 | ESQUILO | Guarda nozes para o inverno | 🐿️ | **NEW** |
| 9 | PAPAGAIO | Ave colorida que imita a nossa fala | 🦜 | **NEW** |
| 10 | FLAMINGO | Ave cor-de-rosa que fica numa perna só | 🦩 | **NEW** |
| 11 | JOANINHA | Inseto vermelho com bolinhas pretas | 🐞 | **NEW** |
| 12 | FORMIGA | Inseto pequeno e trabalhador | 🐜 | **NEW** |
| 13 | CARACOL | Leva a casa nas costas | 🐌 | **NEW** |
| 14 | LAGOSTA | Bicho do mar com garras grandes | 🦞 | **NEW** |
| 15 | LEOPARDO | Felino de pelo com manchas | 🐆 | **NEW** |
| 16 | GUAXINIM | Tem cara de máscara e cauda listrada | 🦝 | **NEW** |
| 17 | ABACAXI | Fruta tropical com coroa de folhas | 🍍 | **NEW** |
| 18 | MELANCIA | Fruta grande, verde por fora e vermelha por dentro | 🍉 | **NEW** |
| 19 | MORANGO | Fruta vermelha com sementinhas por fora | 🍓 | **NEW** |
| 20 | LARANJA | Fruta cítrica e redonda | 🍊 | **NEW** |
| 21 | ABACATE | Fruta verde e cremosa | 🥑 | **NEW** |
| 22 | CENOURA | Legume laranja que o coelho adora | 🥕 | **NEW** |
| 23 | BISCOITO | Docinho crocante assado no forno | 🍪 | **NEW** |
| 24 | SORVETE | Sobremesa gelada e doce | 🍦 | **NEW** |
| 25 | CHOCOLATE | Doce feito de cacau | 🍫 | **NEW** |
| 26 | PIRULITO | Doce duro preso num palito | 🍭 | **NEW** |
| 27 | GUITARRA | Instrumento elétrico de cordas | 🎸 | **NEW** |
| 28 | VIOLINO | Instrumento de cordas tocado com arco | 🎻 | **NEW** |
| 29 | CASTELO | Onde moram reis e rainhas | 🏰 | **NEW** |
| 30 | FOGUETE | Viaja para o espaço | 🚀 | **NEW** |
| 31 | PLANETA | A Terra é um deles | 🪐 | **NEW** |
| 32 | ESTRELA | Pisca no céu à noite | ⭐ | **NEW** |
| 33 | DESERTO | Lugar seco e cheio de areia | 🏜️ | **NEW** |
| 34 | FLORESTA | Lugar com muitas árvores | 🌳 | **NEW** |
| 35 | MONTANHA | Terra muito, muito alta | 🏔️ | **NEW** |
| 36 | BICICLETA | Tem duas rodas e pedais | 🚲 | **NEW** |
| 37 | MOCHILA | Bolsa que você leva nas costas | 🎒 | **NEW** |
| 38 | CADERNO | Folhas para escrever na escola | 📓 | **NEW** |
| 39 | TESOURA | Serve para cortar papel | ✂️ | **NEW** |
| 40 | TECLADO | Você digita nele | ⌨️ | **NEW** |
| 41 | MARTELO | Ferramenta para bater pregos | 🔨 | **NEW** |
| 42 | VASSOURA | Você varre o chão com ela | 🧹 | **NEW** |
| 43 | CACHECOL | Esquenta o pescoço no inverno | 🧣 | **NEW** |
| 44 | MEDALHA | Prêmio pendurado no pescoço | 🏅 | **NEW** |
| 45 | PRINCESA | Filha de um rei e de uma rainha | 👸 | **NEW** |
| 46 | GIRASSOL | Flor amarela que segue o sol | 🌻 | **NEW** |
| 47 | MARGARIDA | Flor branca de miolo amarelo | 🌼 | **NEW** |
| 48 | PALMEIRA | Árvore de praia com folhas grandes | 🌴 | **NEW** |
| 49 | COGUMELO | Cresce no chão úmido da floresta | 🍄 | **NEW** |
| 50 | PISCINA | Lugar com água para nadar | 🏊 | **NEW** |
| 51 | FUTEBOL | Esporte em que se chuta a bola no gol | ⚽ | **NEW** |
| 52 | BASQUETE | Esporte em que se joga a bola na cesta | 🏀 | **NEW** |

## Word Puzzle

### Word Puzzle, English, Easy (52 words, 4 new)

| # | Word | |
|---|---|---|
| 1 | CAT |  |
| 2 | DOG |  |
| 3 | SUN |  |
| 4 | MOON |  |
| 5 | STAR |  |
| 6 | TREE |  |
| 7 | FISH |  |
| 8 | BIRD |  |
| 9 | BOOK |  |
| 10 | CAKE |  |
| 11 | BALL |  |
| 12 | RAIN |  |
| 13 | SNOW |  |
| 14 | WIND |  |
| 15 | FIRE |  |
| 16 | WATER |  |
| 17 | BEAR |  |
| 18 | FROG |  |
| 19 | DUCK |  |
| 20 | WOLF |  |
| 21 | SEED |  |
| 22 | LEAF |  |
| 23 | ROCK |  |
| 24 | HILL |  |
| 25 | LAMP |  |
| 26 | SHIP |  |
| 27 | COIN |  |
| 28 | DRUM |  |
| 29 | BELL |  |
| 30 | KITE |  |
| 31 | NEST |  |
| 32 | ROPE |  |
| 33 | RING |  |
| 34 | GATE |  |
| 35 | PATH |  |
| 36 | LAKE |  |
| 37 | CAVE |  |
| 38 | DEER |  |
| 39 | CORN |  |
| 40 | BEAN |  |
| 41 | CRAB |  |
| 42 | WORM |  |
| 43 | TOAD |  |
| 44 | GOAT |  |
| 45 | MILK |  |
| 46 | SOUP |  |
| 47 | RICE |  |
| 48 | PLUM |  |
| 49 | OWL | **NEW** |
| 50 | PEAR | **NEW** |
| 51 | SAND | **NEW** |
| 52 | BOAT | **NEW** |

### Word Puzzle, English, Medium (52 words, 4 new)

| # | Word | |
|---|---|---|
| 1 | APPLE |  |
| 2 | BEACH |  |
| 3 | CLOUD |  |
| 4 | DANCE |  |
| 5 | EAGLE |  |
| 6 | FLAME |  |
| 7 | GRAPE |  |
| 8 | HEART |  |
| 9 | ISLAND |  |
| 10 | JUNGLE |  |
| 11 | KNIGHT |  |
| 12 | LEMON |  |
| 13 | MAGIC |  |
| 14 | NIGHT |  |
| 15 | OCEAN |  |
| 16 | PIANO |  |
| 17 | QUEEN |  |
| 18 | RIVER |  |
| 19 | STORM |  |
| 20 | TIGER |  |
| 21 | URBAN |  |
| 22 | VOICE |  |
| 23 | WHALE |  |
| 24 | YOUTH |  |
| 25 | BRAVE |  |
| 26 | CREAM |  |
| 27 | DRIFT |  |
| 28 | FROST |  |
| 29 | GLOBE |  |
| 30 | HONEY |  |
| 31 | IVORY |  |
| 32 | JEWEL |  |
| 33 | MAPLE |  |
| 34 | NOBLE |  |
| 35 | OLIVE |  |
| 36 | PEARL |  |
| 37 | QUILT |  |
| 38 | ROBIN |  |
| 39 | SPINE |  |
| 40 | TORCH |  |
| 41 | VAPOR |  |
| 42 | WAGON |  |
| 43 | CORAL |  |
| 44 | DELTA |  |
| 45 | EMBER |  |
| 46 | FLUTE |  |
| 47 | GRAIN |  |
| 48 | HIKER |  |
| 49 | TRAIN | **NEW** |
| 50 | ROBOT | **NEW** |
| 51 | PLANET | **NEW** |
| 52 | CASTLE | **NEW** |

### Word Puzzle, English, Hard (52 words, 16 new)

| # | Word | |
|---|---|---|
| 1 | ADVENTURE |  |
| 2 | BUTTERFLY |  |
| 3 | CHAMPION |  |
| 4 | DIAMOND |  |
| 5 | ELEPHANT |  |
| 6 | FOUNTAIN |  |
| 7 | GALAXY |  |
| 8 | HARMONY |  |
| 9 | INFINITY |  |
| 10 | JOURNEY |  |
| 11 | KINGDOM |  |
| 12 | LIGHTNING |  |
| 13 | MOUNTAIN |  |
| 14 | NOTEBOOK |  |
| 15 | ORCHESTRA |  |
| 16 | PARADISE |  |
| 17 | TREASURE |  |
| 18 | UMBRELLA |  |
| 19 | VACATION |  |
| 20 | WATERFALL |  |
| 21 | ALPHABET |  |
| 22 | BLIZZARD |  |
| 23 | CALENDAR |  |
| 24 | DINOSAUR |  |
| 25 | FIREWORK |  |
| 26 | GARDENER |  |
| 27 | HOSPITAL |  |
| 28 | KANGAROO |  |
| 29 | LAVENDER |  |
| 30 | MUSHROOM |  |
| 31 | NIGHTFALL |  |
| 32 | PAINTING |  |
| 33 | SANDWICH |  |
| 34 | TRIANGLE |  |
| 35 | UNIVERSE |  |
| 36 | WINDMILL |  |
| 37 | PENGUIN | **NEW** |
| 38 | OCTOPUS | **NEW** |
| 39 | GIRAFFE | **NEW** |
| 40 | TELESCOPE | **NEW** |
| 41 | VOLCANO | **NEW** |
| 42 | RAINBOW | **NEW** |
| 43 | LIBRARY | **NEW** |
| 44 | PUMPKIN | **NEW** |
| 45 | SNOWFLAKE | **NEW** |
| 46 | CROCODILE | **NEW** |
| 47 | BALLOON | **NEW** |
| 48 | COMPASS | **NEW** |
| 49 | LANTERN | **NEW** |
| 50 | PINEAPPLE | **NEW** |
| 51 | KEYBOARD | **NEW** |
| 52 | BLUEBERRY | **NEW** |

### Word Puzzle, Spanish, Easy (53 words, 5 new)

| # | Word | |
|---|---|---|
| 1 | SOL |  |
| 2 | MAR |  |
| 3 | LUZ |  |
| 4 | PAN |  |
| 5 | REY |  |
| 6 | OJO |  |
| 7 | RIO |  |
| 8 | OSO |  |
| 9 | FLOR |  |
| 10 | LUNA |  |
| 11 | MESA |  |
| 12 | GATO |  |
| 13 | PATO |  |
| 14 | NUBE |  |
| 15 | ROJO |  |
| 16 | AZUL |  |
| 17 | PEZ |  |
| 18 | AVE |  |
| 19 | TIO |  |
| 20 | SAL |  |
| 21 | MIS |  |
| 22 | DOS |  |
| 23 | TEN |  |
| 24 | VER |  |
| 25 | LOBO |  |
| 26 | RANA |  |
| 27 | PERA |  |
| 28 | HOJA |  |
| 29 | ROCA |  |
| 30 | LAGO |  |
| 31 | PELO |  |
| 32 | MANO |  |
| 33 | SOPA |  |
| 34 | DADO |  |
| 35 | LEON |  |
| 36 | VINO |  |
| 37 | ROSA |  |
| 38 | ISLA |  |
| 39 | CAJA |  |
| 40 | TUBO |  |
| 41 | PISO |  |
| 42 | MIEL |  |
| 43 | NAVE |  |
| 44 | TORO |  |
| 45 | CODO |  |
| 46 | SEDA |  |
| 47 | NUEZ |  |
| 48 | LIMA |  |
| 49 | UVA | **NEW** |
| 50 | AJO | **NEW** |
| 51 | VACA | **NEW** |
| 52 | TREN | **NEW** |
| 53 | MAPA | **NEW** |

### Word Puzzle, Spanish, Medium (52 words, 5 new)

| # | Word | |
|---|---|---|
| 1 | PLAYA |  |
| 2 | NOCHE |  |
| 3 | FUEGO |  |
| 4 | TIGRE |  |
| 5 | VERDE |  |
| 6 | CIELO |  |
| 7 | MUNDO |  |
| 8 | PIANO |  |
| 9 | ARENA |  |
| 10 | BOSQUE |  |
| 11 | CAMPO |  |
| 12 | DULCE |  |
| 13 | HIELO |  |
| 14 | JARDIN |  |
| 15 | LLUVIA |  |
| 16 | MUSICA |  |
| 17 | REINA |  |
| 18 | NIEVE |  |
| 19 | SILLA |  |
| 20 | PLUMA |  |
| 21 | GLOBO |  |
| 22 | CORTE |  |
| 23 | TORRE |  |
| 24 | GRUPO |  |
| 25 | BARCO |  |
| 26 | FRUTA |  |
| 27 | JUEGO |  |
| 28 | GRITO |  |
| 29 | HUEVO |  |
| 30 | LIBRO |  |
| 31 | MANGO |  |
| 32 | PERRO |  |
| 33 | PIEDRA |  |
| 34 | QUESO |  |
| 35 | RELOJ |  |
| 36 | SOMBRA |  |
| 37 | TRIGO |  |
| 38 | UNICO |  |
| 39 | VALLE |  |
| 40 | ZORRO |  |
| 41 | ABEJA |  |
| 42 | BRISA |  |
| 43 | CANTO |  |
| 44 | DANZA |  |
| 45 | ESPADA |  |
| 46 | FERIA |  |
| 47 | HORNO |  |
| 48 | CONEJO | **NEW** |
| 49 | CEBRA | **NEW** |
| 50 | PLATO | **NEW** |
| 51 | VELERO | **NEW** |
| 52 | CEREZA | **NEW** |

### Word Puzzle, Spanish, Hard (52 words, 17 new)

| # | Word | |
|---|---|---|
| 1 | AVENTURA |  |
| 2 | MARIPOSA |  |
| 3 | ELEFANTE |  |
| 4 | DIAMANTE |  |
| 5 | CAMPEON |  |
| 6 | GALAXIA |  |
| 7 | ARMONIA |  |
| 8 | INFINITO |  |
| 9 | ESTRELLA |  |
| 10 | CASCADA |  |
| 11 | MISTERIO |  |
| 12 | UNIVERSO |  |
| 13 | ACUARELA |  |
| 14 | BANDERA |  |
| 15 | CAPITULO |  |
| 16 | DESCANSO |  |
| 17 | ESCALERA |  |
| 18 | FANTASIA |  |
| 19 | GIRASOL |  |
| 20 | HOSPITAL |  |
| 21 | INVIERNO |  |
| 22 | JABALINA |  |
| 23 | LABERINTO |  |
| 24 | MANTEQUILLA |  |
| 25 | NARANJA |  |
| 26 | ORQUESTA |  |
| 27 | PARAGUAS |  |
| 28 | ROMPECABEZAS |  |
| 29 | SERPIENTE |  |
| 30 | TORMENTA |  |
| 31 | VENTISCA |  |
| 32 | ZAPATILLA |  |
| 33 | CABALLERO |  |
| 34 | DINOSAURIO |  |
| 35 | ESPERANZA |  |
| 36 | TORTUGA | **NEW** |
| 37 | CABALLO | **NEW** |
| 38 | BALLENA | **NEW** |
| 39 | ARDILLA | **NEW** |
| 40 | CANGREJO | **NEW** |
| 41 | COCODRILO | **NEW** |
| 42 | CANGURO | **NEW** |
| 43 | MANZANA | **NEW** |
| 44 | AGUACATE | **NEW** |
| 45 | GALLETA | **NEW** |
| 46 | CASTILLO | **NEW** |
| 47 | BICICLETA | **NEW** |
| 48 | MOCHILA | **NEW** |
| 49 | CUADERNO | **NEW** |
| 50 | LINTERNA | **NEW** |
| 51 | PALMERA | **NEW** |
| 52 | TROMPETA | **NEW** |

### Word Puzzle, Portuguese, Easy (56 words, 8 new)

| # | Word | |
|---|---|---|
| 1 | SOL |  |
| 2 | MAR |  |
| 3 | LUA |  |
| 4 | COR |  |
| 5 | REI |  |
| 6 | PAZ |  |
| 7 | RIO |  |
| 8 | CHA |  |
| 9 | FLOR |  |
| 10 | GATO |  |
| 11 | PATO |  |
| 12 | BOLA |  |
| 13 | NEVE |  |
| 14 | FOGO |  |
| 15 | AGUA |  |
| 16 | AZUL |  |
| 17 | PEZ |  |
| 18 | AVE |  |
| 19 | TIO |  |
| 20 | SAL |  |
| 21 | MEL |  |
| 22 | DOI |  |
| 23 | TEM |  |
| 24 | VER |  |
| 25 | LOBO |  |
| 26 | SAPO |  |
| 27 | PERA |  |
| 28 | FOLHA |  |
| 29 | ROCHA |  |
| 30 | LAGO |  |
| 31 | PELO |  |
| 32 | MANO |  |
| 33 | SOPA |  |
| 34 | DADO |  |
| 35 | LEAO |  |
| 36 | VINHO |  |
| 37 | ROSA |  |
| 38 | ILHA |  |
| 39 | CAIXA |  |
| 40 | TUBO |  |
| 41 | PISO |  |
| 42 | NAVE |  |
| 43 | TOURO |  |
| 44 | SEDA |  |
| 45 | NOZE |  |
| 46 | LIMA |  |
| 47 | REDE |  |
| 48 | URSO |  |
| 49 | UVA | **NEW** |
| 50 | OVO | **NEW** |
| 51 | VACA | **NEW** |
| 52 | GALO | **NEW** |
| 53 | BOLO | **NEW** |
| 54 | MAPA | **NEW** |
| 55 | TREM | **NEW** |
| 56 | CAMA | **NEW** |

### Word Puzzle, Portuguese, Medium (52 words, 5 new)

| # | Word | |
|---|---|---|
| 1 | PRAIA |  |
| 2 | NOITE |  |
| 3 | NUVEM |  |
| 4 | TIGRE |  |
| 5 | VERDE |  |
| 6 | MUNDO |  |
| 7 | PIANO |  |
| 8 | SONHO |  |
| 9 | AREIA |  |
| 10 | CAMPO |  |
| 11 | DOCE |  |
| 12 | GELO |  |
| 13 | JARDIM |  |
| 14 | CHUVA |  |
| 15 | MUSICA |  |
| 16 | OCEANO |  |
| 17 | RAINHA |  |
| 18 | CADEIRA |  |
| 19 | PLUMA |  |
| 20 | GLOBO |  |
| 21 | CORTE |  |
| 22 | TORRE |  |
| 23 | GRUPO |  |
| 24 | BARCO |  |
| 25 | FRUTA |  |
| 26 | JOGO |  |
| 27 | GRITO |  |
| 28 | LIVRO |  |
| 29 | MANGA |  |
| 30 | PEDRA |  |
| 31 | QUEIJO |  |
| 32 | BRISA |  |
| 33 | CANTO |  |
| 34 | DANCA |  |
| 35 | ESPADA |  |
| 36 | FESTA |  |
| 37 | FORNO |  |
| 38 | GRUTA |  |
| 39 | HEROI |  |
| 40 | LEITE |  |
| 41 | MILHO |  |
| 42 | NOBRE |  |
| 43 | OLIVA |  |
| 44 | PEROLA |  |
| 45 | QUEDA |  |
| 46 | SOPRO |  |
| 47 | TOCHA |  |
| 48 | COELHO | **NEW** |
| 49 | ZEBRA | **NEW** |
| 50 | BALEIA | **NEW** |
| 51 | CANETA | **NEW** |
| 52 | TOMATE | **NEW** |

### Word Puzzle, Portuguese, Hard (53 words, 17 new)

| # | Word | |
|---|---|---|
| 1 | AVENTURA |  |
| 2 | BORBOLETA |  |
| 3 | ELEFANTE |  |
| 4 | DIAMANTE |  |
| 5 | CAMPEAO |  |
| 6 | GALAXIA |  |
| 7 | HARMONIA |  |
| 8 | INFINITO |  |
| 9 | MONTANHA |  |
| 10 | ESTRELA |  |
| 11 | CASCATA |  |
| 12 | MISTERIO |  |
| 13 | AQUARELA |  |
| 14 | BANDEIRA |  |
| 15 | CAPITULO |  |
| 16 | DESCANSO |  |
| 17 | ESCADARIA |  |
| 18 | FANTASIA |  |
| 19 | GIRASSOL |  |
| 20 | HOSPITAL |  |
| 21 | INVERNO |  |
| 22 | LABIRINTO |  |
| 23 | MANTEIGA |  |
| 24 | LARANJA |  |
| 25 | ORQUESTRA |  |
| 26 | PARAGUAS |  |
| 27 | SERPENTE |  |
| 28 | TEMPESTADE |  |
| 29 | UNIVERSO |  |
| 30 | VENTANIA |  |
| 31 | SAPATILHA |  |
| 32 | CAVALEIRO |  |
| 33 | DINOSSAURO |  |
| 34 | ESPERANCA |  |
| 35 | FOGUEIRA |  |
| 36 | GRANDEZA |  |
| 37 | TARTARUGA | **NEW** |
| 38 | GOLFINHO | **NEW** |
| 39 | PINGUIM | **NEW** |
| 40 | ESQUILO | **NEW** |
| 41 | PAPAGAIO | **NEW** |
| 42 | JOANINHA | **NEW** |
| 43 | ABACAXI | **NEW** |
| 44 | MELANCIA | **NEW** |
| 45 | MORANGO | **NEW** |
| 46 | BISCOITO | **NEW** |
| 47 | CASTELO | **NEW** |
| 48 | FOGUETE | **NEW** |
| 49 | BICICLETA | **NEW** |
| 50 | MOCHILA | **NEW** |
| 51 | CADERNO | **NEW** |
| 52 | PALMEIRA | **NEW** |
| 53 | COGUMELO | **NEW** |
