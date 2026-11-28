// Camino Real — datos de cartas (un juego de la familia de Arrieros y Cuchillos).
// Juego de construcción de mazos: cada carta comprada en el mercado del Camino va a tu descarte
// y con el tiempo tu mazo se vuelve más fuerte. Gana el último arriero que quede en pie.

export const IMG = (p: string) => `${import.meta.env?.BASE_URL ?? './'}assets/${p}.webp`;

// ---------------- Facciones: las regiones de Colombia ----------------
export type Faccion = 'andina' | 'caribe' | 'pacifica' | 'llanos' | 'amazonia' | 'arrieros';
/** Regiones que se pueden elegir para jugar (los Arrieros son un grupo de cartas, no una región). */
export type Region = Exclude<Faccion, 'arrieros'>;
export const FACCIONES: Record<Faccion, { nombre: string; color: string; claro: string; icono: string; lema: string }> = {
  andina: { nombre: 'Andina', color: '#c98a1a', claro: '#ffe3a3', icono: '⛰', lema: 'Vida y campeones que protegen' },
  caribe: { nombre: 'Caribe', color: '#1f8fb8', claro: '#c6ebf7', icono: '☀', lema: 'Oro, compras y robar cartas' },
  pacifica: { nombre: 'Pacífica', color: '#7a3fb0', claro: '#e4d3f2', icono: '☾', lema: 'Desterrar y hacer descartar' },
  llanos: { nombre: 'Orinoquía', color: '#c0482b', claro: '#f8d4c8', icono: '♞', lema: 'Combate y derribar campeones' },
  amazonia: { nombre: 'Amazonía', color: '#2f8a3a', claro: '#cfeccb', icono: '❦', lema: 'Campeones que crecen juntos' },
  arrieros: { nombre: 'Arrieros', color: '#7b4a2a', claro: '#f0dcc6', icono: '✪', lema: 'Los arrieros del Quindío se cuidan entre ellos' },
};
export const REGIONES: Region[] = ['andina', 'caribe', 'pacifica', 'llanos', 'amazonia'];

// ---------------- Efectos ----------------
export type Ef =
  | { k: 'oro'; n: number } | { k: 'combate'; n: number } | { k: 'vida'; n: number } | { k: 'robar'; n: number }
  | { k: 'descartaRival' }             // un rival descarta 1 carta de su mano
  | { k: 'todosDescartan' }            // cada rival descarta 1 carta
  | { k: 'cadaRival'; n: number }      // cada rival pierde n de vida
  | { k: 'desterrar'; n: number; de: 'mano' | 'descarte' | 'ambos' } // sacas cartas tuyas del juego (opcional)
  | { k: 'derribar' }                  // derriba un campeón rival
  | { k: 'preparar' }                  // un campeón tuyo ya usado se puede usar otra vez
  | { k: 'alTope' }                    // la próxima carta que compres va encima de tu mazo
  | { k: 'gratis'; max: number }       // tomas gratis una carta del mercado de ese costo o menos
  | { k: 'vidaXCampeon'; n: number } | { k: 'combateXCampeon'; n: number }
  | { k: 'cicla'; n: number }          // descartas hasta n cartas de la mano y robas lo mismo
  | { k: 'rescatar' }                  // pones en tu mano una carta de tu descarte
  | { k: 'opcion'; a: Ef[]; b: Ef[] }
  | { k: 'descartar'; luego: Ef[] }    // puedes descartar 1 carta de tu mano; si lo haces, ganas lo de "luego"
  | { k: 'drenar'; n: number };        // un rival pierde n de vida y tú ganas n

export type Tipo = 'accion' | 'objeto' | 'campeon';
export interface CartaDef {
  id: string; nombre: string; faccion: Faccion | null; tipo: Tipo; costo: number; img: string;
  ef: Ef[]; aliado?: Ef[]; sacrificio?: Ef[];
  /** Campeones: se activa al ponerlo en juego. */
  entrada?: Ef[];
  /** Se activa cuando la descartas de tu mano (porque un rival te obliga o porque tú decides). */
  alDescartar?: Ef[];
  /** Campeones: se activa cuando un rival lo derriba (su última voluntad). */
  alDerribar?: Ef[];
  /** Se activa en el momento en que la compras o la tomas gratis. */
  alComprar?: Ef[];
  defensa?: number; guardia?: boolean;
  copias: number;
  /** Arte provisional: hay que generar una ilustración nueva (ver PROMPTS.md). */
  nueva?: boolean;
  /** Ilustración de Arrieros y Cuchillos que se muestra mientras llega la nueva. */
  viejo?: string;
  frase?: string;
}

const C = (d: Omit<CartaDef, 'copias'> & { copias?: number }): CartaDef => ({ copias: 1, ...d });

// ---------------- Mercado del Camino: cartas de cada región ----------------
// nueva: true = arte provisional; hay que generar la ilustración (ver PROMPTS.md)
export const MERCADO: CartaDef[] = [
  // ANDINA (Eje Cafetero, Antioquia, Tolima, Boyacá…) — vida, guardianes, preparar
  C({ id: 'recua', nombre: 'Recua de mulas', faccion: 'andina', tipo: 'objeto', costo: 2, img: 'objetos/mula', ef: [{ k: 'combate', n: 2 }], aliado: [{ k: 'vida', n: 3 }], copias: 3, frase: 'Mula que no carga, no come.' }),
  C({ id: 'poncho', nombre: 'Poncho de lana', faccion: 'andina', tipo: 'objeto', costo: 1, img: 'objetos/poncho', ef: [{ k: 'vida', n: 2 }], aliado: [{ k: 'combate', n: 2 }], copias: 3 }),
  C({ id: 'sombrero', nombre: 'Sombrero aguadeño', faccion: 'andina', tipo: 'objeto', costo: 2, img: 'objetos/sombrero', ef: [{ k: 'oro', n: 1 }, { k: 'vida', n: 2 }], aliado: [{ k: 'robar', n: 1 }], copias: 2 }),
  C({ id: 'carriel', nombre: 'Carriel arriero', faccion: 'andina', tipo: 'objeto', costo: 3, img: 'objetos/carriel', ef: [{ k: 'oro', n: 2 }], aliado: [{ k: 'vida', n: 4 }], copias: 2 }),
  C({ id: 'tulio', nombre: 'Tulio el Peón', faccion: 'andina', tipo: 'campeon', costo: 2, img: 'apoyo/tulio', defensa: 3, ef: [{ k: 'oro', n: 1 }], copias: 2 }),
  C({ id: 'abuelo', nombre: 'El Abuelo', faccion: 'andina', tipo: 'campeon', costo: 4, img: 'apoyo/abuelo', defensa: 5, guardia: true, ef: [{ k: 'vida', n: 3 }] }),
  C({ id: 'oso', nombre: 'Oso de anteojos', faccion: 'andina', tipo: 'campeon', costo: 5, img: 'cartas/oso-anteojos', nueva: true, defensa: 5, guardia: true, ef: [{ k: 'combate', n: 1 }, { k: 'vida', n: 2 }], frase: 'El guardián del páramo.' }),
  C({ id: 'cura', nombre: 'El Cura Audemio', faccion: 'andina', tipo: 'campeon', costo: 6, img: 'apoyo/cura-audemio', defensa: 6, guardia: true, ef: [{ k: 'combate', n: 1 }, { k: 'vidaXCampeon', n: 2 }] }),
  C({ id: 'mohan', nombre: 'El Mohán', faccion: 'andina', tipo: 'campeon', costo: 6, img: 'mitos/mohan', defensa: 6, ef: [{ k: 'combate', n: 3 }], aliado: [{ k: 'vida', n: 3 }], frase: 'Vive en los charcos del río Magdalena, en el Tolima.' }),
  C({ id: 'condor', nombre: 'Cóndor de los Andes', faccion: 'andina', tipo: 'campeon', costo: 7, img: 'cartas/condor', nueva: true, defensa: 6, ef: [{ k: 'combate', n: 3 }, { k: 'vida', n: 2 }], aliado: [{ k: 'preparar' }] }),
  C({ id: 'madre-monte', nombre: 'Madre Monte', faccion: 'andina', tipo: 'campeon', costo: 8, img: 'mitos/madre-monte', defensa: 7, guardia: true, ef: [{ k: 'combate', n: 3 }, { k: 'robar', n: 1 }] }),
  C({ id: 'pata-sola', nombre: 'Pata Sola', faccion: 'andina', tipo: 'accion', costo: 6, img: 'mitos/pata-sola', ef: [{ k: 'combate', n: 4 }, { k: 'cadaRival', n: 2 }] }),
  C({ id: 'cria-fama', nombre: 'Cría fama y échate a dormir', faccion: 'andina', tipo: 'accion', costo: 4, img: 'cartas/dicho-cria-fama', nueva: true, ef: [{ k: 'vida', n: 5 }, { k: 'robar', n: 1 }] }),
  C({ id: 'zorro', nombre: 'Zorro viejo no cae en trampa', faccion: 'andina', tipo: 'accion', costo: 5, img: 'cartas/dicho-zorro', nueva: true, ef: [{ k: 'combate', n: 3 }, { k: 'vida', n: 4 }], aliado: [{ k: 'preparar' }] }),
  C({ id: 'arriero-real', nombre: 'Arriero del Camino Real', faccion: 'andina', tipo: 'campeon', costo: 5, img: 'cartas/arriero-real', nueva: true, defensa: 5, ef: [{ k: 'combate', n: 2 }, { k: 'vida', n: 2 }] }),
  C({ id: 'fonda', nombre: 'Fonda del camino', faccion: 'andina', tipo: 'accion', costo: 7, img: 'cartas/fonda', nueva: true, ef: [{ k: 'vida', n: 6 }, { k: 'robar', n: 2 }], aliado: [{ k: 'combate', n: 3 }] }),

  // CARIBE (costa, La Guajira, San Andrés) — oro, robar, comprar mejor
  C({ id: 'arepa-huevo', nombre: 'Arepa de huevo', faccion: 'caribe', tipo: 'objeto', costo: 1, img: 'cartas/arepa-huevo', nueva: true, ef: [{ k: 'oro', n: 1 }, { k: 'vida', n: 1 }], aliado: [{ k: 'vida', n: 2 }], copias: 3 }),
  C({ id: 'pescado', nombre: 'Pescado frito con patacón', faccion: 'caribe', tipo: 'objeto', costo: 3, img: 'cartas/pescado-patacon', nueva: true, ef: [{ k: 'oro', n: 2 }, { k: 'vida', n: 1 }], aliado: [{ k: 'vida', n: 2 }], copias: 2 }),
  C({ id: 'vueltiao', nombre: 'Sombrero vueltiao', faccion: 'caribe', tipo: 'objeto', costo: 2, img: 'cartas/sombrero-vueltiao', nueva: true, ef: [{ k: 'oro', n: 1 }, { k: 'vida', n: 2 }], aliado: [{ k: 'combate', n: 2 }], copias: 2 }),
  C({ id: 'mochila', nombre: 'Mochila wayuu', faccion: 'caribe', tipo: 'objeto', costo: 3, img: 'cartas/mochila-wayuu', nueva: true, ef: [{ k: 'oro', n: 2 }], aliado: [{ k: 'oro', n: 1 }, { k: 'combate', n: 1 }], copias: 2 }),
  C({ id: 'camaron', nombre: 'Camarón que se duerme se lo lleva la corriente', faccion: 'caribe', tipo: 'accion', costo: 2, img: 'cartas/dicho-camaron', nueva: true, ef: [{ k: 'oro', n: 2 }], sacrificio: [{ k: 'robar', n: 2 }] }),
  C({ id: 'pescador', nombre: 'Pescador de atarraya', faccion: 'caribe', tipo: 'campeon', costo: 4, img: 'cartas/pescador', nueva: true, defensa: 4, ef: [{ k: 'oro', n: 2 }] }),
  C({ id: 'juglar', nombre: 'Juglar vallenato', faccion: 'caribe', tipo: 'campeon', costo: 4, img: 'cartas/juglar', nueva: true, defensa: 3, ef: [{ k: 'oro', n: 1 }, { k: 'cicla', n: 1 }], frase: 'Acordeón, caja y guacharaca.' }),
  C({ id: 'mojana', nombre: 'La Mojana', faccion: 'caribe', tipo: 'accion', costo: 4, img: 'cartas/mojana', nueva: true, ef: [{ k: 'oro', n: 2 }, { k: 'robar', n: 1 }], copias: 2, frase: 'Se roba a los niños que se bañan solos en el río.' }),
  C({ id: 'palenquera', nombre: 'Palenquera', faccion: 'caribe', tipo: 'campeon', costo: 5, img: 'cartas/palenquera', nueva: true, defensa: 4, ef: [{ k: 'oro', n: 1 }, { k: 'robar', n: 1 }] }),
  C({ id: 'hombre-caiman', nombre: 'El Hombre Caimán', faccion: 'caribe', tipo: 'campeon', costo: 5, img: 'cartas/hombre-caiman', nueva: true, defensa: 5, guardia: true, ef: [{ k: 'oro', n: 2 }, { k: 'combate', n: 1 }], frase: 'Plato, Magdalena: el que espiaba a las bañistas.' }),
  C({ id: 'carey', nombre: 'Tortuga carey', faccion: 'caribe', tipo: 'campeon', costo: 6, img: 'cartas/tortuga-carey', nueva: true, defensa: 7, guardia: true, ef: [{ k: 'oro', n: 2 }, { k: 'vida', n: 1 }], frase: 'De los arrecifes de San Andrés.' }),
  C({ id: 'cumbiamba', nombre: 'Cumbiamba', faccion: 'caribe', tipo: 'accion', costo: 5, img: 'cartas/cumbiamba', nueva: true, ef: [{ k: 'oro', n: 2 }, { k: 'alTope' }], aliado: [{ k: 'robar', n: 1 }] }),
  C({ id: 'tamal', nombre: 'Al que nace pa\' tamal, del cielo le caen las hojas', faccion: 'caribe', tipo: 'accion', costo: 5, img: 'cartas/dicho-tamal', nueva: true, ef: [{ k: 'gratis', max: 4 }] }),
  C({ id: 'flamenco', nombre: 'Flamencos de La Guajira', faccion: 'caribe', tipo: 'accion', costo: 6, img: 'cartas/flamencos', nueva: true, ef: [{ k: 'oro', n: 3 }, { k: 'combate', n: 2 }], aliado: [{ k: 'robar', n: 1 }] }),
  C({ id: 'puerto', nombre: 'Puerto de Cartagena', faccion: 'caribe', tipo: 'accion', costo: 7, img: 'cartas/puerto-cartagena', nueva: true, ef: [{ k: 'oro', n: 3 }, { k: 'robar', n: 1 }] }),

  // PACÍFICA (Chocó, Valle, Cauca y Nariño costeros) — desterrar, hacer descartar
  C({ id: 'viche', nombre: 'Viche', faccion: 'pacifica', tipo: 'objeto', costo: 1, img: 'cartas/viche', nueva: true, ef: [{ k: 'combate', n: 2 }], aliado: [{ k: 'combate', n: 1 }, { k: 'desterrar', n: 1, de: 'ambos' }], copias: 3 }),
  C({ id: 'duende', nombre: 'El Duende', faccion: 'pacifica', tipo: 'accion', costo: 2, img: 'mitos/duende', ef: [{ k: 'combate', n: 1 }, { k: 'desterrar', n: 1, de: 'ambos' }], aliado: [{ k: 'combate', n: 2 }], copias: 2 }),
  C({ id: 'rana', nombre: 'Rana dorada', faccion: 'pacifica', tipo: 'accion', costo: 2, img: 'cartas/rana-dorada', nueva: true, ef: [{ k: 'combate', n: 2 }], aliado: [{ k: 'descartaRival' }], copias: 2, frase: 'La más venenosa del mundo vive en el Chocó.' }),
  C({ id: 'marimba', nombre: 'Marimba de chonta', faccion: 'pacifica', tipo: 'objeto', costo: 2, img: 'cartas/marimba', nueva: true, ef: [{ k: 'combate', n: 1 }], sacrificio: [{ k: 'desterrar', n: 2, de: 'ambos' }] }),
  C({ id: 'cantaora', nombre: 'Cantaora de alabaos', faccion: 'pacifica', tipo: 'campeon', costo: 3, img: 'cartas/cantaora', nueva: true, defensa: 4, ef: [{ k: 'combate', n: 2 }], aliado: [{ k: 'combate', n: 1 }], copias: 2 }),
  C({ id: 'riviel', nombre: 'El Riviel', faccion: 'pacifica', tipo: 'accion', costo: 3, img: 'cartas/riviel', nueva: true, ef: [{ k: 'combate', n: 3 }, { k: 'desterrar', n: 1, de: 'descarte' }], frase: 'Una lucecita en una canoa sin remero.' }),
  C({ id: 'puja', nombre: 'Puja del mar', faccion: 'pacifica', tipo: 'accion', costo: 3, img: 'cartas/puja', nueva: true, ef: [{ k: 'combate', n: 2 }, { k: 'todosDescartan' }] }),
  C({ id: 'anima-sola', nombre: 'El Ánima Sola', faccion: 'pacifica', tipo: 'accion', costo: 3, img: 'mitos/anima-sola', ef: [{ k: 'combate', n: 3 }], aliado: [{ k: 'descartaRival' }] }),
  C({ id: 'champa', nombre: 'Champa por el estero', faccion: 'pacifica', tipo: 'accion', costo: 4, img: 'cartas/champa', nueva: true, ef: [{ k: 'combate', n: 3 }], aliado: [{ k: 'combate', n: 3 }] }),
  C({ id: 'tunda', nombre: 'La Tunda', faccion: 'pacifica', tipo: 'campeon', costo: 5, img: 'cartas/tunda', nueva: true, defensa: 5, ef: [{ k: 'combate', n: 2 }], aliado: [{ k: 'desterrar', n: 1, de: 'ambos' }], frase: 'Te entunda con la cara de quien más quieres.' }),
  C({ id: 'bruja', nombre: 'La Bruja', faccion: 'pacifica', tipo: 'campeon', costo: 5, img: 'mitos/bruja', defensa: 5, ef: [{ k: 'combate', n: 2 }, { k: 'descartaRival' }] }),
  C({ id: 'llorona', nombre: 'La Llorona', faccion: 'pacifica', tipo: 'accion', costo: 5, img: 'mitos/llorona', ef: [{ k: 'combate', n: 5 }, { k: 'descartaRival' }] }),
  C({ id: 'curandero', nombre: 'Curandero del río Atrato', faccion: 'pacifica', tipo: 'campeon', costo: 6, img: 'cartas/curandero', nueva: true, defensa: 6, guardia: true, ef: [{ k: 'combate', n: 3 }] }),
  C({ id: 'tiburon', nombre: 'Tiburones de Malpelo', faccion: 'pacifica', tipo: 'accion', costo: 6, img: 'cartas/tiburones', nueva: true, ef: [{ k: 'combate', n: 4 }, { k: 'cadaRival', n: 2 }] }),
  C({ id: 'currulao', nombre: 'Currulao', faccion: 'pacifica', tipo: 'accion', costo: 7, img: 'cartas/currulao', nueva: true, ef: [{ k: 'combate', n: 7 }, { k: 'desterrar', n: 1, de: 'ambos' }], aliado: [{ k: 'cadaRival', n: 2 }] }),
  C({ id: 'yubarta', nombre: 'Ballena yubarta', faccion: 'pacifica', tipo: 'campeon', costo: 8, img: 'cartas/ballena', nueva: true, defensa: 7, ef: [{ k: 'combate', n: 5 }], aliado: [{ k: 'descartaRival' }] }),

  // ORINOQUÍA (los Llanos) — combate fuerte, derribar campeones
  C({ id: 'rejo', nombre: 'Rejo de enlazar', faccion: 'llanos', tipo: 'objeto', costo: 1, img: 'cartas/rejo', nueva: true, ef: [{ k: 'combate', n: 2 }], aliado: [{ k: 'combate', n: 1 }], copias: 3 }),
  C({ id: 'cuchillo-llanero', nombre: 'Cuchillo llanero', faccion: 'llanos', tipo: 'objeto', costo: 2, img: 'objetos/cuchillo', ef: [{ k: 'combate', n: 2 }], aliado: [{ k: 'robar', n: 1 }], copias: 2 }),
  C({ id: 'chiguiro', nombre: 'Chigüiro', faccion: 'llanos', tipo: 'accion', costo: 2, img: 'cartas/chiguiro', nueva: true, ef: [{ k: 'combate', n: 1 }, { k: 'robar', n: 1 }], aliado: [{ k: 'combate', n: 2 }] }),
  C({ id: 'avispa', nombre: 'Avispero', faccion: 'llanos', tipo: 'accion', costo: 2, img: 'mitos/avispa', ef: [{ k: 'combate', n: 2 }], sacrificio: [{ k: 'derribar' }], copias: 2 }),
  C({ id: 'lanza', nombre: 'Lanza llanera', faccion: 'llanos', tipo: 'objeto', costo: 3, img: 'cartas/lanza', nueva: true, ef: [{ k: 'combate', n: 4 }], copias: 2 }),
  C({ id: 'silbon', nombre: 'El Silbón', faccion: 'llanos', tipo: 'campeon', costo: 3, img: 'mitos/silbon', defensa: 4, ef: [{ k: 'combate', n: 2 }], copias: 2, frase: 'Si lo oyes cerca, está lejos; si lo oyes lejos, está cerca.' }),
  C({ id: 'coleo', nombre: 'Toro coleado', faccion: 'llanos', tipo: 'accion', costo: 3, img: 'cartas/coleo', nueva: true, ef: [{ k: 'combate', n: 3 }], aliado: [{ k: 'derribar' }] }),
  C({ id: 'joropo', nombre: 'Joropo', faccion: 'llanos', tipo: 'accion', costo: 4, img: 'cartas/joropo', nueva: true, ef: [{ k: 'combate', n: 4 }], aliado: [{ k: 'combate', n: 2 }, { k: 'robar', n: 1 }] }),
  C({ id: 'caiman', nombre: 'Caimán del Orinoco', faccion: 'llanos', tipo: 'campeon', costo: 5, img: 'mitos/caiman', defensa: 5, guardia: true, ef: [{ k: 'combate', n: 2 }] }),
  C({ id: 'machete', nombre: 'Machete de acero', faccion: 'llanos', tipo: 'objeto', costo: 5, img: 'objetos/machete', ef: [{ k: 'combate', n: 6 }], aliado: [{ k: 'derribar' }] }),
  C({ id: 'bola-fuego', nombre: 'La Bola de Fuego', faccion: 'llanos', tipo: 'accion', costo: 5, img: 'cartas/bola-fuego', nueva: true, ef: [{ k: 'combate', n: 5 }, { k: 'robar', n: 1 }], frase: 'Rueda por la sabana en las noches sin luna.' }),
  C({ id: 'caballo', nombre: 'Caballo criollo', faccion: 'llanos', tipo: 'campeon', costo: 6, img: 'cartas/caballo-criollo', nueva: true, defensa: 6, ef: [{ k: 'combate', n: 3 }], aliado: [{ k: 'robar', n: 1 }] }),
  C({ id: 'florentino', nombre: 'Florentino el coplero', faccion: 'llanos', tipo: 'campeon', costo: 7, img: 'cartas/florentino', nueva: true, defensa: 6, ef: [{ k: 'combate', n: 4 }], frase: 'Le ganó un contrapunteo al mismo Diablo.' }),
  C({ id: 'sayona', nombre: 'La Sayona', faccion: 'llanos', tipo: 'campeon', costo: 8, img: 'cartas/sayona', nueva: true, defensa: 7, guardia: true, ef: [{ k: 'combate', n: 3 }, { k: 'robar', n: 1 }] }),

  // AMAZONÍA — campeones que se fortalecen entre sí, preparar, cambiar cartas
  C({ id: 'casabe', nombre: 'Casabe', faccion: 'amazonia', tipo: 'objeto', costo: 1, img: 'cartas/casabe', nueva: true, ef: [{ k: 'oro', n: 1 }, { k: 'vida', n: 1 }], aliado: [{ k: 'vida', n: 2 }], copias: 3 }),
  C({ id: 'mono', nombre: 'Mono aullador', faccion: 'amazonia', tipo: 'accion', costo: 1, img: 'cartas/mono-aullador', nueva: true, ef: [{ k: 'combate', n: 2 }], aliado: [{ k: 'combateXCampeon', n: 1 }], copias: 3 }),
  C({ id: 'guacamaya', nombre: 'Guacamaya', faccion: 'amazonia', tipo: 'accion', costo: 2, img: 'cartas/guacamaya', nueva: true, ef: [{ k: 'combate', n: 1 }, { k: 'robar', n: 1 }], aliado: [{ k: 'vida', n: 2 }], copias: 2 }),
  C({ id: 'cerbatana', nombre: 'Cerbatana', faccion: 'amazonia', tipo: 'objeto', costo: 2, img: 'cartas/cerbatana', nueva: true, ef: [{ k: 'combate', n: 2 }], aliado: [{ k: 'preparar' }], copias: 2 }),
  C({ id: 'piranas', nombre: 'Pirañas', faccion: 'amazonia', tipo: 'accion', costo: 3, img: 'cartas/pirana', nueva: true, ef: [{ k: 'combate', n: 3 }], aliado: [{ k: 'combateXCampeon', n: 1 }], copias: 2 }),
  C({ id: 'hamaca', nombre: 'Hamaca de cumare', faccion: 'amazonia', tipo: 'objeto', costo: 3, img: 'cartas/hamaca', nueva: true, ef: [{ k: 'vida', n: 3 }], aliado: [{ k: 'robar', n: 1 }] }),
  C({ id: 'paye', nombre: 'El Payé', faccion: 'amazonia', tipo: 'campeon', costo: 4, img: 'cartas/paye', nueva: true, defensa: 4, ef: [{ k: 'combate', n: 1 }, { k: 'cicla', n: 1 }], frase: 'El sabedor que habla con los espíritus de la selva.' }),
  C({ id: 'chullachaqui', nombre: 'El Chullachaqui', faccion: 'amazonia', tipo: 'accion', costo: 4, img: 'cartas/chullachaqui', nueva: true, ef: [{ k: 'combate', n: 2 }, { k: 'cicla', n: 1 }], aliado: [{ k: 'combate', n: 3 }] }),
  C({ id: 'bufeo', nombre: 'Delfín rosado', faccion: 'amazonia', tipo: 'campeon', costo: 5, img: 'cartas/delfin-rosado', nueva: true, defensa: 5, ef: [{ k: 'combate', n: 1 }, { k: 'vida', n: 2 }], aliado: [{ k: 'robar', n: 1 }], frase: 'En las fiestas se vuelve un hombre de sombrero blanco.' }),
  C({ id: 'maloca', nombre: 'Maloca', faccion: 'amazonia', tipo: 'accion', costo: 5, img: 'cartas/maloca', nueva: true, ef: [{ k: 'vidaXCampeon', n: 2 }, { k: 'preparar' }, { k: 'robar', n: 1 }] }),
  C({ id: 'curupira', nombre: 'El Curupira', faccion: 'amazonia', tipo: 'campeon', costo: 6, img: 'cartas/curupira', nueva: true, defensa: 6, guardia: true, ef: [{ k: 'combate', n: 1 }, { k: 'combateXCampeon', n: 1 }], frase: 'Tiene los pies al revés para despistar a los cazadores.' }),
  C({ id: 'yurupari', nombre: 'Yuruparí', faccion: 'amazonia', tipo: 'accion', costo: 6, img: 'cartas/yurupari', nueva: true, ef: [{ k: 'combate', n: 3 }, { k: 'combateXCampeon', n: 2 }] }),
  C({ id: 'jaguar', nombre: 'Jaguar', faccion: 'amazonia', tipo: 'campeon', costo: 7, img: 'cartas/jaguar', nueva: true, defensa: 6, ef: [{ k: 'combate', n: 4 }], aliado: [{ k: 'preparar' }] }),
  C({ id: 'anaconda', nombre: 'Anaconda', faccion: 'amazonia', tipo: 'campeon', costo: 8, img: 'cartas/anaconda', nueva: true, defensa: 7, guardia: true, ef: [{ k: 'combate', n: 3 }, { k: 'combateXCampeon', n: 1 }] }),
  C({ id: 'amazonas', nombre: 'El río Amazonas', faccion: 'amazonia', tipo: 'accion', costo: 7, img: 'cartas/rio-amazonas', nueva: true, ef: [{ k: 'robar', n: 2 }, { k: 'combateXCampeon', n: 2 }], aliado: [{ k: 'vida', n: 3 }] }),
  // ---------- Expansión: cartas con disparadores ----------
  // ANDINA
  C({ id: 'frailejon', nombre: 'Frailejón del páramo', faccion: 'andina', tipo: 'campeon', costo: 3, img: 'cartas/frailejon', defensa: 5, guardia: true, ef: [{ k: 'vida', n: 2 }], alDerribar: [{ k: 'vida', n: 3 }], copias: 2, frase: 'Tarda un siglo en crecer un metro y guarda el agua de todos.' }),
  C({ id: 'silletero', nombre: 'Silletero de Santa Elena', faccion: 'andina', tipo: 'objeto', costo: 2, img: 'cartas/silletero', ef: [{ k: 'vida', n: 3 }], alDescartar: [{ k: 'vida', n: 4 }], aliado: [{ k: 'robar', n: 1 }], copias: 2 }),
  C({ id: 'cafetal', nombre: 'Cafetal en flor', faccion: 'andina', tipo: 'accion', costo: 3, img: 'cartas/cafetal', ef: [{ k: 'oro', n: 2 }], alComprar: [{ k: 'vida', n: 3 }], aliado: [{ k: 'vida', n: 2 }] }),
  C({ id: 'tiple', nombre: 'Tiple y bambuco', faccion: 'andina', tipo: 'accion', costo: 4, img: 'cartas/tiple', ef: [{ k: 'opcion', a: [{ k: 'vida', n: 6 }], b: [{ k: 'combate', n: 5 }] }], aliado: [{ k: 'robar', n: 1 }] }),
  // CARIBE
  C({ id: 'bollo', nombre: 'Bollo limpio', faccion: 'caribe', tipo: 'objeto', costo: 1, img: 'cartas/bollo', ef: [{ k: 'oro', n: 1 }], alDescartar: [{ k: 'oro', n: 1 }, { k: 'vida', n: 1 }], copias: 2 }),
  C({ id: 'manati', nombre: 'Manatí del Caribe', faccion: 'caribe', tipo: 'campeon', costo: 4, img: 'cartas/manati', defensa: 5, ef: [{ k: 'oro', n: 1 }, { k: 'vida', n: 2 }], alDerribar: [{ k: 'robar', n: 1 }] }),
  C({ id: 'gaitero', nombre: 'Gaitero de San Jacinto', faccion: 'caribe', tipo: 'campeon', costo: 5, img: 'cartas/gaitero', defensa: 4, entrada: [{ k: 'robar', n: 1 }], ef: [{ k: 'oro', n: 1 }], aliado: [{ k: 'combate', n: 2 }] }),
  C({ id: 'sirena', nombre: 'La Sirena de Barú', faccion: 'caribe', tipo: 'accion', costo: 4, img: 'cartas/sirena', ef: [{ k: 'oro', n: 1 }, { k: 'descartar', luego: [{ k: 'oro', n: 2 }] }], frase: 'Canta en los manglares y quien la escucha se queda sin rumbo.' }),
  // PACÍFICA
  C({ id: 'cununo', nombre: 'Cununo', faccion: 'pacifica', tipo: 'objeto', costo: 2, img: 'cartas/cununo', ef: [{ k: 'combate', n: 3 }], alDescartar: [{ k: 'combate', n: 3 }], copias: 2 }),
  C({ id: 'bambero', nombre: 'El Bambero', faccion: 'pacifica', tipo: 'campeon', costo: 4, img: 'cartas/bambero', defensa: 4, entrada: [{ k: 'descartaRival' }], ef: [{ k: 'combate', n: 2 }], frase: 'Dueño de los animales del monte; castiga al cazador abusivo.' }),
  C({ id: 'mula-tres-patas', nombre: 'La Mula de tres patas', faccion: 'pacifica', tipo: 'accion', costo: 4, img: 'cartas/mula-tres-patas', ef: [{ k: 'combate', n: 3 }, { k: 'drenar', n: 3 }], aliado: [{ k: 'descartaRival' }] }),
  C({ id: 'pianguera', nombre: 'Piangüera del manglar', faccion: 'pacifica', tipo: 'campeon', costo: 3, img: 'cartas/pianguera', defensa: 4, ef: [{ k: 'combate', n: 1 }, { k: 'descartar', luego: [{ k: 'combate', n: 3 }] }] }),
  // ORINOQUÍA
  C({ id: 'garza', nombre: 'Garza morena', faccion: 'llanos', tipo: 'accion', costo: 2, img: 'cartas/garza', ef: [{ k: 'combate', n: 2 }], alDescartar: [{ k: 'robar', n: 1 }], copias: 2 }),
  C({ id: 'arpa', nombre: 'Arpa llanera', faccion: 'llanos', tipo: 'objeto', costo: 3, img: 'cartas/arpa', ef: [{ k: 'opcion', a: [{ k: 'combate', n: 4 }], b: [{ k: 'vida', n: 4 }] }], aliado: [{ k: 'combate', n: 1 }] }),
  C({ id: 'juan-machete', nombre: 'Juan Machete', faccion: 'llanos', tipo: 'campeon', costo: 5, img: 'cartas/juan-machete', defensa: 5, entrada: [{ k: 'derribar' }], ef: [{ k: 'combate', n: 3 }], frase: 'Vendió su alma por tierras y ganado.' }),
  C({ id: 'hato', nombre: 'Hato ganadero', faccion: 'llanos', tipo: 'accion', costo: 5, img: 'cartas/hato', ef: [{ k: 'combate', n: 4 }, { k: 'descartar', luego: [{ k: 'combate', n: 4 }] }] }),
  // AMAZONÍA
  C({ id: 'charapa', nombre: 'Tortuga charapa', faccion: 'amazonia', tipo: 'campeon', costo: 3, img: 'cartas/charapa', defensa: 5, guardia: true, ef: [{ k: 'vida', n: 2 }], alDerribar: [{ k: 'vida', n: 4 }], copias: 2 }),
  C({ id: 'mambe', nombre: 'Mambe y ambil', faccion: 'amazonia', tipo: 'objeto', costo: 2, img: 'cartas/mambe', ef: [{ k: 'combate', n: 1 }, { k: 'descartar', luego: [{ k: 'robar', n: 2 }] }], copias: 2 }),
  C({ id: 'victoria-regia', nombre: 'Victoria regia', faccion: 'amazonia', tipo: 'accion', costo: 3, img: 'cartas/victoria-regia', ef: [{ k: 'vida', n: 3 }, { k: 'combateXCampeon', n: 1 }], alComprar: [{ k: 'vida', n: 2 }] }),
  C({ id: 'yacuruna', nombre: 'El Yacuruna', faccion: 'amazonia', tipo: 'campeon', costo: 6, img: 'cartas/yacuruna', defensa: 6, entrada: [{ k: 'drenar', n: 3 }], ef: [{ k: 'combate', n: 2 }, { k: 'combateXCampeon', n: 1 }], frase: 'El hombre del agua que se lleva a los pescadores al fondo del río.' }),

  // ---------- Los Arrieros de Arrieros y Cuchillos, ahora como campeones ----------
  C({ id: 'a-aurelio', nombre: 'Don Aurelio, arriero mayor', faccion: 'arrieros', tipo: 'campeon', costo: 7, img: 'cartas/a-aurelio', viejo: 'personajes/aurelio', defensa: 6, guardia: true, ef: [{ k: 'combate', n: 3 }], aliado: [{ k: 'preparar' }], alDerribar: [{ k: 'vida', n: 4 }] }),
  C({ id: 'a-jairo', nombre: 'Don Jairo, explorador', faccion: 'arrieros', tipo: 'campeon', costo: 4, img: 'cartas/a-jairo', viejo: 'personajes/jairo', defensa: 4, entrada: [{ k: 'robar', n: 1 }], ef: [{ k: 'combate', n: 2 }] }),
  C({ id: 'a-jose-maria', nombre: 'Don José María, negociante', faccion: 'arrieros', tipo: 'campeon', costo: 4, img: 'cartas/a-jose-maria', viejo: 'personajes/jose-maria', defensa: 4, ef: [{ k: 'oro', n: 2 }], aliado: [{ k: 'oro', n: 1 }] }),
  C({ id: 'a-clementina', nombre: 'Doña Clementina, abastecedora', faccion: 'arrieros', tipo: 'campeon', costo: 3, img: 'cartas/a-clementina', viejo: 'personajes/clementina', defensa: 4, ef: [{ k: 'vida', n: 3 }], aliado: [{ k: 'oro', n: 1 }], alDescartar: [{ k: 'vida', n: 3 }] }),
  C({ id: 'a-fernando', nombre: 'Don Fernando, constructor', faccion: 'arrieros', tipo: 'campeon', costo: 5, img: 'cartas/a-fernando', viejo: 'personajes/fernando', defensa: 7, guardia: true, ef: [{ k: 'vida', n: 2 }], alDerribar: [{ k: 'robar', n: 1 }] }),
  C({ id: 'a-claudia', nombre: 'Doña Claudia, boticaria', faccion: 'arrieros', tipo: 'campeon', costo: 5, img: 'cartas/a-claudia', viejo: 'personajes/claudia', defensa: 5, ef: [{ k: 'opcion', a: [{ k: 'vida', n: 5 }], b: [{ k: 'combate', n: 3 }] }], aliado: [{ k: 'vida', n: 2 }] }),
  C({ id: 'a-wilson', nombre: 'Don Wilson Cuchillo', faccion: 'arrieros', tipo: 'campeon', costo: 6, img: 'cartas/a-wilson', viejo: 'personajes/wilson', defensa: 5, ef: [{ k: 'combate', n: 4 }], aliado: [{ k: 'vida', n: 3 }] }),
  C({ id: 'a-mercedes', nombre: 'Doña Mercedes, tejedora', faccion: 'arrieros', tipo: 'campeon', costo: 3, img: 'cartas/a-mercedes', viejo: 'personajes/mercedes', defensa: 5, guardia: true, ef: [{ k: 'combate', n: 1 }], alDerribar: [{ k: 'oro', n: 2 }] }),
  C({ id: 'a-herminia', nombre: 'Doña Herminia, comadrona', faccion: 'arrieros', tipo: 'campeon', costo: 5, img: 'cartas/a-herminia', viejo: 'personajes/herminia', defensa: 5, ef: [{ k: 'vida', n: 3 }, { k: 'vidaXCampeon', n: 1 }], aliado: [{ k: 'preparar' }] }),
  C({ id: 'a-evaristo', nombre: 'Don Evaristo, culebrero', faccion: 'arrieros', tipo: 'campeon', costo: 4, img: 'cartas/a-evaristo', viejo: 'personajes/evaristo', defensa: 4, entrada: [{ k: 'descartaRival' }], ef: [{ k: 'combate', n: 1 }, { k: 'cicla', n: 1 }] }),
  C({ id: 'a-rosalba', nombre: 'Doña Rosalba, cantinera', faccion: 'arrieros', tipo: 'campeon', costo: 4, img: 'cartas/a-rosalba', viejo: 'personajes/rosalba', defensa: 4, ef: [{ k: 'oro', n: 1 }, { k: 'combate', n: 1 }], aliado: [{ k: 'descartaRival' }] }),
];

// Siempre disponible, aparte del mercado
export const AGUARDIENTE: CartaDef = C({ id: 'aguardiente', nombre: 'Aguardiente', faccion: null, tipo: 'objeto', costo: 2, img: 'cartas/aguardiente', nueva: true, ef: [{ k: 'oro', n: 2 }], sacrificio: [{ k: 'combate', n: 3 }], copias: 16, frase: 'Pa\' los nervios y pa\' la pelea.' });

// Mazo inicial (10 cartas): 7 pesos, 1 esmeralda, 1 cuchillo y la carta propia de la región
export const INICIALES: CartaDef[] = [
  C({ id: 'peso', nombre: 'Peso de oro', faccion: null, tipo: 'objeto', costo: 0, img: 'cartas/peso', nueva: true, ef: [{ k: 'oro', n: 1 }] }),
  C({ id: 'esmeralda', nombre: 'Esmeralda', faccion: null, tipo: 'objeto', costo: 0, img: 'cartas/esmeralda', nueva: true, ef: [{ k: 'oro', n: 2 }] }),
  C({ id: 'cuchillo', nombre: 'Cuchillo', faccion: null, tipo: 'objeto', costo: 0, img: 'cartas/cuchillo', nueva: true, ef: [{ k: 'combate', n: 1 }] }),
];

// ---------------- Regiones que se pueden elegir ----------------
// Cada jugador viaja por el Camino Real representando una región: trae su carta propia,
// paga 1 oro menos por la primera carta de su región que compre en cada turno y tiene un Destino que usa una vez.
export type CharacterId = Region;
export interface Heroe {
  id: CharacterId; nombre: string; rol: string; img: string; temporal: string;
  propia: CartaDef;
  destino: { nombre: string; ef: Ef[] };
}
const P = (id: string, nombre: string, ef: Ef[], sacrificio?: Ef[]) => C({ id: 'p-' + id, nombre, faccion: id as Faccion, tipo: 'objeto', costo: 0, img: 'cartas/propia-' + id, nueva: true, ef, sacrificio });
export const PERSONAJES: Heroe[] = [
  { id: 'andina', nombre: 'Región Andina', rol: 'La Arriera de la cordillera', img: 'regiones/andina', temporal: 'mitos/madre-monte',
    propia: P('andina', 'Ruana del páramo', [{ k: 'combate', n: 2 }, { k: 'vida', n: 2 }]),
    destino: { nombre: 'Romería', ef: [{ k: 'vida', n: 10 }, { k: 'preparar' }] } },
  { id: 'caribe', nombre: 'Región Caribe', rol: 'El Cumbiambero', img: 'regiones/caribe', temporal: 'mitos/caiman',
    propia: P('caribe', 'Totuma de monedas', [{ k: 'oro', n: 1 }]),
    destino: { nombre: 'Carnaval', ef: [{ k: 'oro', n: 2 }, { k: 'robar', n: 1 }] } },
  { id: 'pacifica', nombre: 'Región Pacífica', rol: 'La Sabedora del Atrato', img: 'regiones/pacifica', temporal: 'mitos/llorona',
    propia: P('pacifica', 'Vela de ánimas', [{ k: 'combate', n: 3 }, { k: 'vida', n: 1 }]),
    destino: { nombre: 'Velorio con alabaos', ef: [{ k: 'todosDescartan' }, { k: 'desterrar', n: 2, de: 'ambos' }, { k: 'combate', n: 6 }, { k: 'vida', n: 3 }] } },
  { id: 'llanos', nombre: 'Orinoquía', rol: 'La Llanera de a caballo', img: 'regiones/llanos', temporal: 'mitos/silbon',
    propia: P('llanos', 'Soga llanera', [{ k: 'combate', n: 3 }, { k: 'vida', n: 1 }]),
    destino: { nombre: 'Contrapunteo', ef: [{ k: 'derribar' }, { k: 'combate', n: 9 }] } },
  { id: 'amazonia', nombre: 'Amazonía', rol: 'El Guardián de la maloca', img: 'regiones/amazonia', temporal: 'mitos/culebra',
    propia: P('amazonia', 'Semilla de chontaduro', [{ k: 'combate', n: 2 }, { k: 'vida', n: 2 }]),
    destino: { nombre: 'Minga', ef: [{ k: 'preparar' }, { k: 'combate', n: 4 }, { k: 'combateXCampeon', n: 3 }, { k: 'vida', n: 6 }] } },
];
export const personaje = (id: CharacterId) => PERSONAJES.find(p => p.id === id)!;
/** Cuánto le cuesta una carta a un jugador: la primera carta de su región en cada turno vale 1 oro menos (mínimo 1). */
export const costoPara = (d: CartaDef, region: CharacterId, descuentoUsado = false) => (!descuentoUsado && d.faccion === region && d.costo > 0 ? Math.max(1, d.costo - 1) : d.costo);
export const COLORES = ['#e8483a', '#1fa3c8', '#f2b705', '#9b5de5'];

// Todo el arte del Camino Real es nuevo (estilo propio): cada carta busca primero cartas/<id>.
// Si todavía no existe, usa la ilustración vieja de Arrieros y Cuchillos (si la hay) o un medallón de su región.
for (const c of [...MERCADO, AGUARDIENTE, ...INICIALES]) {
  if (!c.img.startsWith('cartas/')) { c.viejo = c.viejo ?? c.img; c.img = 'cartas/' + c.id; }
  c.nueva = true;
}

// Índice de todas las cartas por id
export const CARTAS: Record<string, CartaDef> = Object.fromEntries(
  [...MERCADO, AGUARDIENTE, ...INICIALES, ...PERSONAJES.map(p => p.propia)].map(c => [c.id, c]),
);
export const carta = (id: string) => CARTAS[id];

export const VIDA_INICIAL = 50;

// ---------------- Texto de las cartas ----------------
const unEf = (e: Ef): string => {
  switch (e.k) {
    case 'oro': return `+${e.n} oro`;
    case 'combate': return `+${e.n} combate`;
    case 'vida': return `+${e.n} vida`;
    case 'robar': return e.n === 1 ? 'Roba 1 carta' : `Roba ${e.n} cartas`;
    case 'descartaRival': return 'Un rival descarta 1 carta';
    case 'todosDescartan': return 'Cada rival descarta 1 carta';
    case 'cadaRival': return `Cada rival pierde ${e.n} de vida`;
    case 'desterrar': return `Puedes desterrar ${e.n === 1 ? '1 carta' : `hasta ${e.n} cartas`} de tu ${e.de === 'mano' ? 'mano' : e.de === 'descarte' ? 'descarte' : 'mano o descarte'}`;
    case 'derribar': return 'Derriba un campeón rival';
    case 'preparar': return 'Prepara un campeón tuyo (eliges cuál y cuándo)';
    case 'alTope': return 'Tu próxima compra va encima de tu mazo';
    case 'gratis': return `Toma gratis una carta de costo ${e.max} o menos`;
    case 'vidaXCampeon': return `+${e.n} vida por cada campeón tuyo`;
    case 'combateXCampeon': return `+${e.n} combate por cada campeón tuyo`;
    case 'cicla': return `Puedes descartar ${e.n} carta y robar ${e.n}`;
    case 'rescatar': return 'Pon en tu mano una carta de tu descarte';
    case 'opcion': return `Elige: ${textoEf(e.a)} o ${textoEf(e.b)}`;
    case 'descartar': return `Puedes descartar 1 carta: ${textoEf(e.luego)}`;
    case 'drenar': return `Un rival pierde ${e.n} de vida y tú ganas ${e.n}`;
  }
};
export const textoEf = (l: Ef[]) => l.map(unEf).join(' · ');
