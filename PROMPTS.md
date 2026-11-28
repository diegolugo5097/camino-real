# Prompts de arte para ChatGPT — Camino Real

Camino Real tiene **estilo propio**, distinto de Arrieros y Cuchillos: ilustración plana y moderna, colores vivos, formas geométricas inspiradas en las molas y en la orfebrería precolombina.

Cada imagen va en `public/assets/` con el **nombre exacto** indicado. Puede ser PNG; yo la convierto a `.webp`, o lo haces tú con cualquier conversor.
El juego encuentra cada imagen solo por su nombre. Mientras no exista, muestra la ilustración vieja de Arrieros (si la había) o un medallón de la región.

## Cuántas imágenes son

| Grupo | Imágenes |
|---|---|
| Cartas del mercado + iniciales + Aguardiente | 80 |
| Cartas propias de cada región | 5 |
| Líderes de región (retratos) | 5 |
| Fondos de mesa (uno por región) | 5 |
| Dorso de las cartas | 1 |
| Hojas de efectos | 4 |
| **Total (ya entregadas)** | **100** |
| Expansión: cartas con disparadores + Arrieros (sección 7) | 31 (los 11 Arrieros ya llegaron) |
| Íconos del juego: 3 hojas de 16 (sección 8) | 3 |

## Antes de empezar (en cada chat de ChatGPT)

Pega primero este **bloque de estilo** y pide que lo use en todas las imágenes de la conversación:

```
Estilo para todas las imágenes: ilustración vectorial plana y moderna, como un afiche turístico colombiano
contemporáneo. Colores muy saturados y alegres, formas simples y redondeadas, sombras con bloques de color
(sin degradados realistas), detalles con patrones geométricos inspirados en las molas Guna y en la orfebrería
precolombina (zigzag, espirales, rombos). Líneas finas o sin contorno: NO usar contornos negros gruesos ni
estilo de cómic antiguo. Sin texto, sin letras, sin marcos.
```

Paleta por región (para que cada carta se reconozca):

- **Andina:** ocres, amarillo maíz, verde cafetal, azul de montaña.
- **Caribe:** turquesa, coral, amarillo sol, arena.
- **Pacífica:** morado, verde selva profundo, azul mar, blanco.
- **Orinoquía:** rojo atardecer, naranja, amarillo sabana, café.
- **Amazonía:** verdes intensos, verde azulado, rojo guacamaya, dorado.

## 1. Cartas (formato cuadrado 1:1, la escena llena todo el cuadro)

Pide cada una así: «Carta: *descripción*. Paleta de la región *X*.»

### Andina

| Archivo | Carta | Descripción |
|---|---|---|
| `objetos/mula` | Recua de mulas | Una recua de mulas cargadas con bultos de café subiendo por un camino de herradura empedrado entre montañas verdes. |
| `objetos/poncho` | Poncho de lana | Un poncho de lana de rayas colgado sobre una baranda de madera de una casa de bahareque. |
| `objetos/sombrero` | Sombrero aguadeño | Un sombrero aguadeño blanco con cinta negra sobre un costal de café. |
| `objetos/carriel` | Carriel arriero | Un carriel antioqueño de cuero con pelo de nutria, abierto, con monedas y una navaja asomando. |
| `apoyo/tulio` | Tulio el Peón | Un peón joven de sombrero y machete al cinto cargando un bulto de café al hombro, sonriente. |
| `apoyo/abuelo` | El Abuelo | Un abuelo campesino de bigote blanco, ruana y bastón, sentado en una silla de cuero en el corredor de su casa, sabio y protector. |
| `cartas/oso-anteojos` | Oso de anteojos | Un oso de anteojos de pie en el páramo entre frailejones, con niebla, mirada noble y protectora. |
| `apoyo/cura-audemio` | El Cura Audemio | Un cura de pueblo de sotana negra y sombrero, bendiciendo con la mano levantada frente a una iglesia blanca. |
| `mitos/mohan` | El Mohán | El Mohán: un viejo enorme de barba larga y cabello de algas, sentado sobre una roca en un charco del río Magdalena, con una guitarra y oro en las manos. |
| `cartas/condor` | Cóndor de los Andes | Un cóndor de los Andes con las alas abiertas volando sobre picos nevados y el sol detrás. |
| `mitos/madre-monte` | Madre Monte | La Madremonte: una mujer gigante hecha de hojas, musgo y bejucos, con sombrero de hojas, que surge del monte con los brazos abiertos. |
| `mitos/pata-sola` | Pata Sola | La Patasola: una mujer de una sola pierna, cabello negro enmarañado, saltando entre la selva de montaña de noche. |
| `cartas/dicho-cria-fama` | Cría fama y échate a dormir | Un arriero famoso duerme en una hamaca con el sombrero sobre la cara mientras la gente del pueblo lo admira y le deja regalos. |
| `cartas/dicho-zorro` | Zorro viejo no cae en trampa | Un zorro viejo con ruana mira con picardía una trampa de lazo y le da la vuelta, mientras un cazador se rasca la cabeza. |
| `cartas/arriero-real` | Arriero del Camino Real | Un arriero veterano guía su recua por un camino empedrado al borde de un precipicio con niebla. |
| `cartas/fonda` | Fonda del camino | Interior de una fonda caminera de noche: arrieros comiendo sancocho junto a un fogón de leña y ristras de chorizo colgando. |

### Caribe

| Archivo | Carta | Descripción |
|---|---|---|
| `cartas/arepa-huevo` | Arepa de huevo | Una arepa de huevo dorada recién frita, partida, sobre una hoja de plátano, con una playa al fondo. |
| `cartas/pescado-patacon` | Pescado frito con patacón | Un pescado mojarra frito con patacones y arroz de coco en un plato, junto al mar. |
| `cartas/sombrero-vueltiao` | Sombrero vueltiao | Un sombrero vueltiao de caña flecha blanco y negro, con su trenzado de figuras geométricas. |
| `cartas/mochila-wayuu` | Mochila wayuu | Una mochila wayuu tejida a mano de colores vivos y figuras geométricas, colgada en la arena del desierto de La Guajira. |
| `cartas/dicho-camaron` | Camarón que se duerme se lo lleva la corriente | Un camarón dormido en una hamaca de alga es arrastrado por la corriente del mar mientras otros camarones lo miran riéndose. |
| `cartas/pescador` | Pescador de atarraya | Un pescador costeño lanzando una atarraya que se abre en círculo sobre el agua al amanecer, desde una canoa. |
| `cartas/juglar` | Juglar vallenato | Un juglar vallenato tocando acordeón, acompañado de caja y guacharaca, bajo un palo de mango. |
| `cartas/mojana` | La Mojana | La Mojana: una pequeña mujer de cabello larguísimo y rubio que sale del agua de una ciénaga entre el barro y los juncos. |
| `cartas/palenquera` | Palenquera | Una palenquera de San Basilio con vestido de colores y una ponchera de frutas tropicales en la cabeza, en una calle colonial de Cartagena. |
| `cartas/hombre-caiman` | El Hombre Caimán | El Hombre Caimán de Plato, Magdalena: cuerpo de hombre con cabeza de caimán, con sombrero, asomando del río. |
| `cartas/tortuga-carey` | Tortuga carey | Una tortuga carey nadando sobre un arrecife de coral de San Andrés con agua de siete colores. |
| `cartas/cumbiamba` | Cumbiamba | Una cumbiamba de noche: parejas bailando cumbia con velas en la mano, tambores y una gaita. |
| `cartas/dicho-tamal` | Al que nace pa' tamal, del cielo le caen las hojas | Un costeño mira al cielo sonriente mientras le caen del cielo hojas de plátano y tamales. |
| `cartas/flamencos` | Flamencos de La Guajira | Una bandada de flamencos rosados en la laguna de Camarones, en La Guajira, al atardecer. |
| `cartas/puerto-cartagena` | Puerto de Cartagena | El puerto amurallado de Cartagena con barcos de vela, murallas y casas de balcones de colores. |

### Pacífica

| Archivo | Carta | Descripción |
|---|---|---|
| `cartas/viche` | Viche | Una botella de viche (bebida de caña del Pacífico) con hierbas adentro, sobre una mesa de madera de una casa palafítica. |
| `mitos/duende` | El Duende | El Duende: un hombrecito de sombrero enorme y pies al revés, travieso, escondido entre las raíces de un manglar. |
| `cartas/rana-dorada` | Rana dorada | Una rana dorada venenosa, amarilla brillante, sobre una hoja gigante mojada de la selva del Chocó. |
| `cartas/marimba` | Marimba de chonta | Una marimba de chonta con sus tubos de guadua, en primer plano, con un cununo y un bombo al lado. |
| `cartas/cantaora` | Cantaora de alabaos | Una cantaora afro del Pacífico con turbante y vestido blanco cantando alabaos con los ojos cerrados, a la luz de velas. |
| `cartas/riviel` | El Riviel | El Riviel: una canoa sin remero que avanza sola de noche por un río del Pacífico, con una lucecita espectral flotando. |
| `cartas/puja` | Puja del mar | La puja del mar: una gran ola de marea alta entrando a un pueblo de casas palafíticas y llevándose cosas. |
| `mitos/anima-sola` | El Ánima Sola | El Ánima Sola: una mujer encadenada entre llamas moradas, con las manos juntas, iluminada por velas. |
| `cartas/champa` | Champa por el estero | Una champa (canoa) avanzando por un estero entre manglares, con un pescador de pie remando. |
| `cartas/tunda` | La Tunda | La Tunda: una mujer de la selva del Pacífico, con una pierna de molinillo, que llama con un camarón en la mano desde la espesura. |
| `mitos/bruja` | La Bruja | Una bruja curandera del Pacífico volando de noche sobre la selva, con un pañuelo y un mate en la mano. |
| `mitos/llorona` | La Llorona | La Llorona: una mujer de vestido blanco y cabello largo flotando sobre un río de noche, llorando. |
| `cartas/curandero` | Curandero del río Atrato | Un curandero anciano del río Atrato con collares de semillas, soplando humo de tabaco sobre unas hierbas. |
| `cartas/tiburones` | Tiburones de Malpelo | Tiburones martillo nadando en grupo alrededor de la isla de Malpelo, vistos desde debajo del agua. |
| `cartas/currulao` | Currulao | Un baile de currulao: mujeres con pañuelos blancos y hombres con sombrero, al son de la marimba y los cununos. |
| `cartas/ballena` | Ballena yubarta | Una ballena yubarta saltando fuera del mar del Pacífico, frente a una costa de selva. |

### Orinoquía

| Archivo | Carta | Descripción |
|---|---|---|
| `cartas/rejo` | Rejo de enlazar | Un rejo de cuero trenzado enrollado sobre una silla de montar llanera. |
| `objetos/cuchillo` | Cuchillo llanero | Un cuchillo llanero con funda de cuero repujado, clavado en un poste de cerca. |
| `cartas/chiguiro` | Chigüiro | Un chigüiro (capibara) con sus crías a la orilla de un caño de los Llanos, con garzas al fondo. |
| `mitos/avispa` | Avispero | Un avispero colgado de una rama con avispas enojadas saliendo en enjambre. |
| `cartas/lanza` | Lanza llanera | Una lanza llanera de punta de hierro clavada en la sabana, con un sombrero de pelo de guama colgado. |
| `mitos/silbon` | El Silbón | El Silbón: un espectro altísimo y flaco con sombrero, cargando un saco de huesos, caminando por la sabana de noche. |
| `cartas/coleo` | Toro coleado | Un llanero a caballo coleando un toro en una manga de coleo, levantando polvo. |
| `cartas/joropo` | Joropo | Una pareja bailando joropo, zapateando, con arpa, cuatro y maracas detrás. |
| `mitos/caiman` | Caimán del Orinoco | Un caimán del Orinoco enorme abriendo las fauces en la orilla de un río de aguas oscuras. |
| `objetos/machete` | Machete de acero | Un machete de acero brillante con empuñadura de madera, clavado en un tronco. |
| `cartas/bola-fuego` | La Bola de Fuego | La Bola de Fuego: una bola de llamas que rueda por la sabana de noche asustando a los caballos. |
| `cartas/caballo-criollo` | Caballo criollo | Un caballo criollo llanero galopando por la sabana inundada al atardecer. |
| `cartas/florentino` | Florentino el coplero | Florentino el coplero: un llanero con cuatro en mano, cantando frente a frente contra el Diablo en un contrapunteo. |
| `cartas/sayona` | La Sayona | La Sayona: una mujer alta de vestido blanco largo y cara oculta que aparece en un camino de la sabana. |

### Amazonía

| Archivo | Carta | Descripción |
|---|---|---|
| `cartas/casabe` | Casabe | Una torta de casabe de yuca sobre un budare de barro caliente, dentro de una maloca. |
| `cartas/mono-aullador` | Mono aullador | Un mono aullador rojizo gritando desde una rama alta de la selva amazónica. |
| `cartas/guacamaya` | Guacamaya | Una guacamaya roja, azul y amarilla volando entre los árboles de la selva. |
| `cartas/cerbatana` | Cerbatana | Una cerbatana larga de madera con dardos y un carcaj de bambú, apoyados en un tronco. |
| `cartas/pirana` | Pirañas | Un cardumen de pirañas de dientes afilados nadando en el agua oscura del río. |
| `cartas/hamaca` | Hamaca de cumare | Una hamaca de fibra de cumare tejida, colgada entre dos árboles a la orilla del río. |
| `cartas/paye` | El Payé | Un payé (sabedor indígena amazónico) con corona de plumas, sentado en su banco, rodeado de humo y espíritus de animales. |
| `cartas/chullachaqui` | El Chullachaqui | El Chullachaqui: un duende de la selva con un pie de humano y otro de cabra, que finge ser un amigo entre los árboles. |
| `cartas/delfin-rosado` | Delfín rosado | Un delfín rosado saltando en el río Amazonas; su reflejo en el agua es un hombre con sombrero blanco. |
| `cartas/maloca` | Maloca | Una maloca amazónica grande de palma de noche, con fuego adentro y la comunidad reunida. |
| `cartas/curupira` | El Curupira | El Curupira: un guardián pequeño de la selva con el pelo rojo como fuego y los pies al revés, protegiendo a los animales. |
| `cartas/yurupari` | Yuruparí | El ritual del Yuruparí: flautas sagradas largas y danzantes con máscaras de corteza en la selva. |
| `cartas/jaguar` | Jaguar | Un jaguar saltando desde una rama, con manchas doradas y ojos brillantes, en la selva. |
| `cartas/anaconda` | Anaconda | Una anaconda gigante enroscada en un árbol sobre el río, mirando de frente. |
| `cartas/rio-amazonas` | El río Amazonas | El río Amazonas visto desde el aire al amanecer, curvo y enorme entre la selva infinita. |

### Cartas básicas (sin región)

| Archivo | Carta | Descripción |
|---|---|---|
| `cartas/peso` | Peso de oro | Una moneda de oro antigua de Colombia, brillante, sobre un paño. |
| `cartas/esmeralda` | Esmeralda | Una esmeralda verde brillante en la mano callosa de un minero de Boyacá. |
| `cartas/cuchillo` | Cuchillo | Un cuchillo sencillo de campo con mango de madera. |
| `cartas/aguardiente` | Aguardiente | Una botella de aguardiente con dos copitas sobre una mesa, lista para brindar. |

## 2. Cartas propias de cada región (1:1)

| Archivo | Carta | Descripción |
|---|---|---|
| `cartas/propia-andina` | Ruana del páramo | Una ruana de lana gruesa doblada sobre una piedra del páramo, con frailejones. |
| `cartas/propia-caribe` | Totuma de monedas | Una totuma decorada llena de monedas de oro, sobre la arena junto al mar. |
| `cartas/propia-pacifica` | Vela de ánimas | Una vela de ánimas encendida sobre una canoa, con humo que forma siluetas de espíritus. |
| `cartas/propia-llanos` | Soga llanera | Una soga llanera enrollada sobre un sombrero de pelo de guama, en la sabana. |
| `cartas/propia-amazonia` | Semilla de chontaduro | Un racimo de chontaduro rojo y amarillo sobre una hoja de palma. |

## 3. Líderes de región (retratos, formato vertical 3:4, fondo de color liso de la región)

| Archivo | Líder | Descripción |
|---|---|---|
| `regiones/andina` | La Arriera de la cordillera | Una arriera joven de la cordillera, con sombrero aguadeño, ruana, carriel y mula al lado, sonrisa decidida. |
| `regiones/caribe` | El Cumbiambero | Un cumbiambero alegre con sombrero vueltiao, camisa blanca, pañuelo rojo y una vela encendida en la mano, bailando. |
| `regiones/pacifica` | La Sabedora del Atrato | Una sabedora afro del río Atrato con turbante de colores, collares de semillas y hierbas medicinales en las manos. |
| `regiones/llanos` | La Llanera de a caballo | Una llanera a caballo con sombrero de pelo de guama, liqui liqui y soga en la mano, en la sabana. |
| `regiones/amazonia` | El Guardián de la maloca | Un guardián indígena amazónico con corona de plumas, pintura facial y una cerbatana, frente a una maloca. |

## 4. Fondos de mesa vistos desde arriba (horizontal 16:9, 1920×1080)

Vista **cenital**, con la cámara justo encima y sin perspectiva. El centro va **despejado y parejo**, porque ahí van las cartas; el detalle va solo en los bordes.

| Archivo | Descripción |
|---|---|
| `escenarios/mesa-andina` | Una mesa de madera clara sobre un tejido de lana de colores; en los bordes, granos de café, una taza de tinto, hojas de café, una ruana y frailejones. |
| `escenarios/mesa-caribe` | Una mesa sobre arena blanca con un mantel de colores; en los bordes, conchas, una totuma, hojas de palma, una mochila wayuu y el borde del mar turquesa. |
| `escenarios/mesa-pacifica` | El piso de tablas de una casa palafítica pintada de colores; en los bordes, una marimba, redes de pesca, plantas de selva y agua del manglar entre las tablas. |
| `escenarios/mesa-llanos` | Un cuero de res extendido sobre la tierra de la sabana; en los bordes, una silla de montar, un arpa, sombreros, pasto amarillo y garzas. |
| `escenarios/mesa-amazonia` | Una estera de fibra tejida dentro de una maloca; en los bordes, hojas gigantes, semillas, plumas de guacamaya, cerbatanas y la orilla del río. |

## 5. Dorso de las cartas (vertical 5:7)

`cartas/dorso-camino` — Reverso de carta simétrico: un camino que serpentea por las cinco regiones (montaña, mar, selva, sabana, río), con un sol de oro precolombino en el centro y un borde de mola en zigzag. Sin texto.

## 6. Efectos animados (hojas de sprites)

Cuadrícula de **4 columnas × 4 filas** con fondo **transparente**. Cada fila es una animación de 4 cuadros, de inicio a fin.

| Archivo | Contenido |
|---|---|
| `sprites/fx-curacion` | Fila 1: corazones que suben y brillan. Fila 2: hojas verdes en espiral. Fila 3: halo dorado que se expande. Fila 4: burbujas de colores que estallan. |
| `sprites/fx-oro` | Fila 1: lluvia de monedas de oro. Fila 2: una totuma que suelta monedas. Fila 3: sol de oro precolombino que destella. Fila 4: granos de café dorados que saltan. |
| `sprites/fx-destierro` | Fila 1: una carta que se deshace en mariposas moradas. Fila 2: remolino de humo morado. Fila 3: un ojo de mola que se cierra. Fila 4: espiral que se disuelve. |
| `sprites/fx-guardia` | Fila 1: un escudo de mola que aparece. Fila 2: el escudo se agrieta y se rompe. Fila 3: una empalizada de guadua que se levanta. Fila 4: chispas de choque. |

### Si algo sale mal
- **Si sale con contornos negros gruesos o con aire de cómic viejo:** pide «más plano y moderno, sin contornos negros, estilo afiche vectorial».
- **Si aparecen letras:** pide «sin ningún texto».
- **Si los fondos salen en perspectiva:** pide «vista totalmente cenital».
- **Si a los efectos les queda fondo:** pide «fondo transparente PNG».


## 7. Expansión: 31 cartas nuevas

Mismo **bloque de estilo** de arriba y mismo formato **cuadrado 1:1**. Guárdalas en `public/assets/cartas/` con el nombre exacto.
Si pides varias en un mismo chat, recuérdale a ChatGPT que **no ponga texto, letras ni marcos**.

Pide cada una así: «Carta: *descripción*. Paleta de la región *X*.»

### Andina (4)

| Archivo | Carta | Descripción |
|---|---|---|
| `cartas/frailejon` | Frailejón del páramo | Un frailejón grande y peludo en primer plano en un páramo con niebla y lagunas, con gotas de agua brillando en sus hojas, como un guardián sereno. |
| `cartas/silletero` | Silletero de Santa Elena | Un campesino de espaldas cargando una silleta enorme llena de flores de colores formando un dibujo geométrico, en un desfile con banderines. |
| `cartas/cafetal` | Cafetal en flor | Ladera de cafetal con matas cubiertas de flores blancas y granos rojos, una casa de bahareque con balcones de colores y un yarumo plateado. |
| `cartas/tiple` | Tiple y bambuco | Un tiple de madera clara con una ruana y un sombrero aguadeño al lado, y una pareja bailando bambuco al fondo con pañuelos al aire. |

### Caribe (4)

| Archivo | Carta | Descripción |
|---|---|---|
| `cartas/bollo` | Bollo limpio | Bollos limpios envueltos en hoja de maíz sobre una mesa de madera, con queso costeño, suero en una totuma y una palenquera al fondo. |
| `cartas/manati` | Manatí del Caribe | Un manatí grande y amable nadando entre pastos marinos y manglares, con peces pequeños alrededor y rayos de sol entrando en el agua. |
| `cartas/gaitero` | Gaitero de San Jacinto | Un gaitero de sombrero vueltiao tocando una gaita larga, con otro músico con maracas y un tambor alegre detrás, ritmo y movimiento. |
| `cartas/sirena` | La Sirena de Barú | Una sirena de piel morena y cabello largo con conchas, cantando sentada en una roca entre manglares al atardecer; una canoa vacía se aleja a la deriva. |

### Pacífica (4)

| Archivo | Carta | Descripción |
|---|---|---|
| `cartas/cununo` | Cununo | Un tambor cununo de madera con parche de cuero y cuerdas tensadas, junto a un guasá y una marimba de chonta en un patio de madera sobre pilotes. |
| `cartas/bambero` | El Bambero | El Bambero: espíritu del monte, un hombre de cabello largo hecho de lianas, con animales del monte (guagua, tatabro, venado) protegidos detrás de él, mirada severa. |
| `cartas/mula-tres-patas` | La Mula de tres patas | Una mula fantasmal de tres patas, con ojos de brasa y chispas en los cascos, galopando por una calle de pueblo del Pacífico en una noche de luna. |
| `cartas/pianguera` | Piangüera del manglar | Una mujer afro con pañoleta de colores, hundida hasta las rodillas en el barro del manglar, recogiendo pianguas en un canasto, con raíces de mangle alrededor. |

### Orinoquía (4)

| Archivo | Carta | Descripción |
|---|---|---|
| `cartas/garza` | Garza morena | Una bandada de garzas blancas y una garza morena levantando vuelo de un estero de la sabana al amanecer, con palmas de moriche. |
| `cartas/arpa` | Arpa llanera | Un arpa llanera de madera con cuatro y maracas al lado, sobre un fondo de sabana con caballos y un sol naranja enorme. |
| `cartas/juan-machete` | Juan Machete | Juan Machete: un hombre de sombrero llanero y machete brillante, con una sombra de cuernos detrás, rodeado de ganado y tierras, aire inquietante. |
| `cartas/hato` | Hato ganadero | Un hato llanero con una casa de techo de palma, corral de madera lleno de ganado cebú y vaqueros a caballo arreando bajo el sol del atardecer. |

### Amazonía (4)

| Archivo | Carta | Descripción |
|---|---|---|
| `cartas/charapa` | Tortuga charapa | Una tortuga charapa grande asoleándose en una playa del río Amazonas, con su caparazón con patrones geométricos y crías saliendo de la arena. |
| `cartas/mambe` | Mambe y ambil | Un mambeadero en una maloca: un totumo con polvo verde de mambe, una cuchara de hueso y un frasco de ambil, con un sabedor sentado en su banco al fondo. |
| `cartas/victoria-regia` | Victoria regia | Hojas gigantes de victoria regia flotando en un lago amazónico, con una flor rosada abierta y una garza parada sobre una hoja. |
| `cartas/yacuruna` | El Yacuruna | El Yacuruna: un ser del agua con piel azul verdosa y escamas, que emerge del río con una corona de caracoles y peces, llamando a una canoa de pescadores. |

### Los Arrieros, ahora como campeones (11)

Son los mismos personajes de **Arrieros y Cuchillos**, redibujados en el estilo de Camino Real. **Adjunta en ChatGPT la imagen vieja** de cada uno (la de `public/assets/personajes/`) y pide: «Redibuja este personaje con el estilo de Camino Real, conservando su cara, su ropa y sus colores. Carta cuadrada 1:1, retrato de medio cuerpo con un fondo de paisaje del Quindío.» Mientras no estén, el juego usa la ilustración vieja.

| Archivo | Carta | Descripción (además de la referencia) |
|---|---|---|
| `cartas/a-aurelio` | Don Aurelio, arriero mayor | El arriero mayor con su recua de mulas detrás, rejo al hombro y mirada firme, en un camino de herradura. |
| `cartas/a-jairo` | Don Jairo, explorador | Abriéndose paso con machete entre helechos gigantes, con una linterna y un mapa viejo. |
| `cartas/a-jose-maria` | Don José María, negociante | Contando monedas en una tienda de pueblo, con costales de café y una balanza. |
| `cartas/a-clementina` | Doña Clementina, abastecedora | Con canastos de mazorcas, plátanos y arepas, en el mercado de la plaza. |
| `cartas/a-fernando` | Don Fernando, constructor | Levantando una casa de bahareque con guadua, martillo en mano. |
| `cartas/a-claudia` | Doña Claudia, boticaria | Rodeada de frascos de remedios y matas de monte, preparando una pócima. |
| `cartas/a-wilson` | Don Wilson Cuchillo | Guía espiritual con camándula y cuchillo, con un aura de luz y velas a su alrededor. |
| `cartas/a-mercedes` | Doña Mercedes, tejedora | Tejiendo un canasto de guadua, con tiras de guadua y un guadual detrás. |
| `cartas/a-herminia` | Doña Herminia, comadrona | Con su pañolón y un maletín de partera, cuidando a una familia frente a una casa campesina. |
| `cartas/a-evaristo` | Don Evaristo, culebrero | En la plaza del pueblo con una culebra al cuello, frascos de "remedios" y la gente mirando. |
| `cartas/a-rosalba` | Doña Rosalba, cantinera | Detrás del mostrador de una cantina con botellas de aguardiente y una vitrola, sonriendo pícara. |


## 8. Íconos del juego (3 hojas de 4×4)

Son **3 imágenes**. Cada una es una cuadrícula de **4 columnas × 4 filas** con 16 íconos. El juego las recorta solo.
Guárdalas como `public/assets/iconos/iconos-efectos.webp`, `iconos-reglas.webp` e `iconos-regiones.webp`. Si la tienes en PNG, conviértela a WebP **sin perder la transparencia**.
Mientras falte una hoja, el juego usa un símbolo provisional.

**Prompt base (pégalo antes de cada hoja):**
```
Hoja de íconos para un juego de cartas, cuadrícula EXACTA de 4 columnas por 4 filas, 16 íconos del mismo tamaño,
cada uno centrado en su celda con margen, imagen cuadrada 1024x1024, FONDO TRANSPARENTE PNG.
Estilo: íconos de juego vectoriales planos y gruesos, con un borde oscuro índigo (#141b3d) y un filo dorado de tumbaga,
colores vivos, pequeños detalles de patrón de mola colombiana, legibles en tamaño pequeño, todos con el mismo grosor de línea
y la misma iluminación. Sin texto, sin letras, sin números, sin líneas de cuadrícula visibles.
Orden de izquierda a derecha y de arriba abajo:
```

### `iconos/iconos-efectos`
| Fila | Columna 1 | Columna 2 | Columna 3 | Columna 4 |
|---|---|---|---|---|
| 1 | **oro**: moneda de oro precolombina con un sol grabado | **combate**: machete con mango de madera, inclinado | **vida**: corazón rojo brillante con un pequeño patrón de mola | **robar**: carta boca abajo saliendo de un mazo con una flecha |
| 2 | **desterrar**: carta que se deshace en mariposas moradas | **derribar**: escudo partido con una grieta | **preparar**: flecha circular verde (volver a usar) | **al tope**: carta con una flecha que sube encima de un mazo |
| 3 | **gratis**: carta con un lazo de regalo dorado | **ciclar**: dos cartas con flechas que se cruzan | **rescatar**: mano que saca una carta de una pila | **rival descarta**: mano abierta soltando una carta |
| 4 | **todos descartan**: dos manos soltando cartas | **daño a cada rival**: tres llamas pequeñas en abanico | **drenar**: gota roja que pasa de un corazón a otro | **por campeón**: figurita con corona y tres figuritas pequeñas detrás |

### `iconos/iconos-reglas`
| Fila | Columna 1 | Columna 2 | Columna 3 | Columna 4 |
|---|---|---|---|---|
| 1 | **elegir**: dos caminos que se separan con flechas | **descartar**: carta cayendo hacia abajo con una flecha | **defensa**: escudo de plata simple | **guardia**: escudo dorado grande con ribete de mola |
| 2 | **usar campeón**: flecha circular girando alrededor de una estrella | **sacrificio**: vela encendida con una cruz pequeña | **destino**: estrella dorada de ocho puntas brillando | **costo**: moneda de oro vacía, lisa (para poner un número encima) |
| 3 | **acción**: rayo morado | **objeto**: mochila/carriel arriero | **campeón**: corona dorada | **mazo**: pila de cartas con el dorso |
| 4 | **al entrar**: bandera clavada en el suelo | **al descartarla**: carta con chispas moradas cayendo | **al caer**: calavera de azúcar mexicana-colombiana sencilla y amable | **al comprarla**: bolsa de monedas con un brillo |

### `iconos/iconos-regiones`
| Fila | Columna 1 | Columna 2 | Columna 3 | Columna 4 |
|---|---|---|---|---|
| 1 | **Andina**: emblema redondo dorado con montañas nevadas y un frailejón | **Caribe**: emblema redondo azul con sol y olas | **Pacífica**: emblema redondo morado con luna y marimba | **Orinoquía**: emblema redondo rojo con caballo llanero galopando |
| 2 | **Amazonía**: emblema redondo verde con hoja de victoria regia | **Arrieros**: emblema redondo café con sombrero aguadeño y mula | **descarte**: pila de cartas con flecha circular | **aliado**: dos manos que se dan un apretón |
| 3 | **mercado**: toldo de mercado de colores | **aguardiente**: botella de aguardiente con copita | **ataque**: dos machetes cruzados | **ronda**: reloj de arena |
| 4 | **ganador**: corona con laurel | **guardado**: cofre de madera cerrado con brillo | **ver**: ojo con pestañas de mola | **escudo roto**: escudo partido en dos pedazos |

**Consejos:**
- Si ChatGPT no respeta la cuadrícula, pídele: «cuadrícula exacta 4×4, cada ícono centrado en su celda de 256×256 px, que ningún ícono toque el borde de su celda».
- Si salen números o letras, repítele «sin texto ni números».
- Los 6 emblemas de región (hoja 3) también se usan en el círculo de cada carta, así que conviene que se lean bien a tamaño pequeño.
