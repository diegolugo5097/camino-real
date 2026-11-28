// Íconos del juego. Salen de 3 hojas de 4x4 que se generan con ChatGPT (ver PROMPTS.md, sección 8):
//   public/assets/iconos/iconos-efectos.webp, iconos-reglas.webp, iconos-regiones.webp
// Mientras una hoja no exista, cada ícono se dibuja con un símbolo de respaldo.
import { useSyncExternalStore } from 'react';
import { IMG } from '../game/data';

/** Orden de cada hoja: fila por fila, de izquierda a derecha (4 por fila). */
export const HOJAS = {
  'iconos-efectos': ['oro', 'combate', 'vida', 'robar', 'desterrar', 'derribar', 'preparar', 'alTope', 'gratis', 'cicla', 'rescatar', 'descartaRival', 'todosDescartan', 'cadaRival', 'drenar', 'porCampeon'],
  'iconos-reglas': ['opcion', 'descartar', 'defensa', 'guardia', 'usar', 'sacrificio', 'destino', 'costo', 'tipo-accion', 'tipo-objeto', 'tipo-campeon', 'mazo', 'entrar', 'al-descartar', 'caer', 'comprar'],
  'iconos-regiones': ['andina', 'caribe', 'pacifica', 'llanos', 'amazonia', 'arrieros', 'descarte', 'aliado', 'mercado', 'aguardiente', 'ataque', 'ronda', 'corona', 'reserva', 'ver', 'escudo-roto'],
} as const;
export type Hoja = keyof typeof HOJAS;
export type IconoId = (typeof HOJAS)[Hoja][number];

const POS = new Map<string, { hoja: Hoja; i: number }>();
(Object.keys(HOJAS) as Hoja[]).forEach(h => HOJAS[h].forEach((id, i) => POS.set(id, { hoja: h, i })));

/** Símbolo de respaldo mientras no está la hoja. */
const RESPALDO: Record<string, string> = {
  oro: '●', combate: '⚔', vida: '♥', robar: '🂠', desterrar: '⊘', derribar: '⚔', preparar: '↻', alTope: '⤒', gratis: '✚', cicla: '⇄',
  rescatar: '⟲', descartaRival: '✋', todosDescartan: '✋', cadaRival: '☄', drenar: '♥', porCampeon: '♜',
  opcion: '⇋', descartar: '⤓', defensa: '⛨', guardia: '⛨', usar: '↻', sacrificio: '✝', destino: '★', costo: '●',
  'tipo-accion': '✦', 'tipo-objeto': '◆', 'tipo-campeon': '♛', mazo: '▤', entrar: '⚑', 'al-descartar': '⤓', caer: '☠', comprar: '✚',
  andina: '⛰', caribe: '☀', pacifica: '☾', llanos: '♞', amazonia: '❦', arrieros: '✪', descarte: '⟲', aliado: '✪', mercado: '◈',
  aguardiente: '◍', ataque: '⚔', ronda: '⌛', corona: '♛', reserva: '⧗', ver: '◉', 'escudo-roto': '⛨',
};
/** Oro y combate tienen ya una imagen del juego que sirve de respaldo. */
const RESPALDO_IMG: Record<string, string> = { oro: 'objetos/oro', combate: 'objetos/machete' };

// Carga de las hojas: cada una se intenta una vez; los componentes se enteran cuando termina.
const estado: Record<Hoja, 'cargando' | 'ok' | 'no'> = { 'iconos-efectos': 'cargando', 'iconos-reglas': 'cargando', 'iconos-regiones': 'cargando' };
const oyentes = new Set<() => void>();
let version = 0;
if (typeof window !== 'undefined') {
  (Object.keys(HOJAS) as Hoja[]).forEach(h => {
    const im = new Image();
    im.onload = () => { estado[h] = im.naturalWidth > 0 ? 'ok' : 'no'; version++; oyentes.forEach(f => f()); };
    im.onerror = () => { estado[h] = 'no'; version++; oyentes.forEach(f => f()); };
    im.src = IMG('iconos/' + h);
  });
}
const suscribir = (f: () => void) => { oyentes.add(f); return () => oyentes.delete(f); };
const useHojas = () => useSyncExternalStore(suscribir, () => version, () => 0);

export function Ico({ id, className = '', titulo }: { id: IconoId | string; className?: string; titulo?: string }) {
  useHojas();
  const p = POS.get(id);
  if (p && estado[p.hoja] === 'ok') {
    const col = p.i % 4, fila = Math.floor(p.i / 4);
    return <span className={`ico ico-${id} ${className}`} title={titulo} aria-hidden={!titulo}
      style={{ backgroundImage: `url(${IMG('iconos/' + p.hoja)})`, backgroundPosition: `${(col * 100) / 3}% ${(fila * 100) / 3}%` }} />;
  }
  if (RESPALDO_IMG[id]) return <img className={`ico ico-img ico-${id} ${className}`} src={IMG(RESPALDO_IMG[id])} alt="" title={titulo} />;
  return <span className={`ico ico-txt ico-${id} ${className}`} title={titulo} aria-hidden={!titulo}>{RESPALDO[id] ?? '✦'}</span>;
}

/** Explicación de cada ícono, para «Cómo se juega». */
export const LEYENDA: { grupo: string; items: [IconoId, string, string][] }[] = [
  { grupo: 'Recursos', items: [
    ['oro', 'Oro', 'Sirve para comprar cartas del mercado. Se pierde al terminar el turno.'],
    ['combate', 'Combate', 'Sirve para atacar a un rival o derribar sus campeones. Se pierde al terminar el turno.'],
    ['vida', 'Vida', 'Todos empiezan con 50. Si llega a 0, quedas fuera del camino.'],
    ['costo', 'Costo', 'Lo que cuesta comprar la carta (número en la moneda de arriba a la derecha).'],
  ] },
  { grupo: 'Efectos de las cartas', items: [
    ['robar', 'Robar', 'Tomas cartas de tu mazo a tu mano.'],
    ['desterrar', 'Desterrar', 'Sacas del juego cartas flojas de tu mano o descarte para que tu mazo quede más fuerte.'],
    ['derribar', 'Derribar', 'Quitas de la mesa un campeón rival sin pagar su defensa.'],
    ['preparar', 'Preparar', 'Un campeón tuyo que ya usaste se puede usar otra vez. Tú eliges cuál y en qué momento del turno (botón «Preparar» sobre el campeón).'],
    ['alTope', 'Al tope del mazo', 'Tu próxima compra va encima de tu mazo: la robarás en el siguiente turno.'],
    ['gratis', 'Gratis', 'Tomas del mercado una carta del costo indicado o menos, sin pagar.'],
    ['cicla', 'Cambiar cartas', 'Descartas cartas de tu mano y robas la misma cantidad.'],
    ['rescatar', 'Rescatar', 'Vuelves a tu mano una carta de tu descarte.'],
    ['descartaRival', 'Un rival descarta', 'El rival que elijas bota 1 carta de su mano.'],
    ['todosDescartan', 'Todos descartan', 'Cada rival bota 1 carta de su mano.'],
    ['cadaRival', 'Daño a cada rival', 'Todos los rivales pierden esa vida a la vez.'],
    ['drenar', 'Drenar', 'Un rival pierde vida y tú la ganas.'],
    ['porCampeon', 'Por campeón', 'Ganas la cantidad indicada por cada campeón que tengas en la mesa.'],
    ['opcion', 'Elegir', 'Escoges uno de los dos efectos.'],
    ['descartar', 'Descarta para ganar', 'Si descartas 1 carta de tu mano, ganas el efecto.'],
  ] },
  { grupo: 'Partes de la carta', items: [
    ['tipo-accion', 'Acción', 'Se juega, hace su efecto y va al descarte al terminar el turno.'],
    ['tipo-objeto', 'Objeto', 'Como la acción: se juega y va al descarte. Suelen dar oro o combate.'],
    ['tipo-campeon', 'Campeón', 'Se queda en la mesa turno tras turno hasta que lo derriben.'],
    ['usar', 'Usar campeón', 'Toca al campeón una vez por turno para activar su efecto.'],
    ['defensa', 'Defensa', 'El combate que hay que pagar para derribar al campeón.'],
    ['guardia', 'Guardia', 'Protege a su dueño: hay que derribar este campeón antes de atacar al jugador.'],
    ['aliado', 'Aliado', 'Si tienes en juego otra carta de la misma región (su emblema), se activa ese efecto extra.'],
    ['sacrificio', 'Sacrificio', 'Quitas la carta del juego para ganar un efecto fuerte, una sola vez.'],
    ['destino', 'Destino', 'El poder especial de tu región. Se usa una sola vez en toda la partida.'],
  ] },
  { grupo: 'Disparadores', items: [
    ['entrar', 'Al entrar', 'Se activa cuando pones el campeón en la mesa.'],
    ['al-descartar', 'Al descartarla', 'Se activa si un rival te obliga a descartarla o si tú la descartas.'],
    ['caer', 'Al caer', 'La última voluntad del campeón: se activa cuando lo derriban.'],
    ['comprar', 'Al comprarla', 'Se activa en el momento en que compras la carta.'],
    ['reserva', 'Guardado', 'El oro o combate que ganas fuera de tu turno llega al empezar tu próximo turno.'],
  ] },
  { grupo: 'Regiones', items: [
    ['andina', 'Andina', 'Vida y campeones que protegen.'],
    ['caribe', 'Caribe', 'Oro, compras y robar cartas.'],
    ['pacifica', 'Pacífica', 'Desterrar y hacer descartar.'],
    ['llanos', 'Orinoquía', 'Combate y derribar campeones.'],
    ['amazonia', 'Amazonía', 'Campeones que crecen juntos.'],
    ['arrieros', 'Arrieros', 'Los personajes de Arrieros y Cuchillos: campeones que se ayudan entre ellos.'],
  ] },
  { grupo: 'En la mesa', items: [
    ['mazo', 'Mazo', 'Tus cartas por robar. Cuando se acaba, se baraja el descarte.'],
    ['descarte', 'Descarte', 'Lo jugado y lo comprado. Tócalo para ver todas sus cartas.'],
    ['mercado', 'Mercado', 'Las 5 cartas a la venta del Camino.'],
    ['aguardiente', 'Aguardiente', 'Siempre a la venta: 2 de oro, o 3 de combate si la sacrificas.'],
    ['ataque', 'Atacar', 'Elige tus cartas con ⚔ y arrastra la flecha hacia un rival o un campeón.'],
    ['ronda', 'Ronda', 'Desde la ronda 25 todos pierden vida cada turno, para que la partida termine.'],
  ] },
];
