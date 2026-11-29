// Tutorial de ingreso: un recorrido por la mesa real, resaltando cada zona con una explicación corta.
import { useEffect, useLayoutEffect, useState } from 'react';
import { Carta } from './Carta';

const CLAVE = 'camino-real:tutorial';
/** El tutorial sale solo la primera vez (o cuando se entra desde «Tutorial» en el inicio). */
export const tutorialPendiente = () => { try { return localStorage.getItem(CLAVE) !== 'visto'; } catch { return false; } };
export const pedirTutorial = () => { try { localStorage.removeItem(CLAVE); } catch { /* */ } };
const marcarVisto = () => { try { localStorage.setItem(CLAVE, 'visto'); } catch { /* */ } };

interface Paso { zona?: string; titulo: string; texto: React.ReactNode; ancho?: number }

/** Diagrama de las partes de una carta, con números sobre una carta de ejemplo. */
const PARTES: [number, string, string, React.CSSProperties][] = [
  [1, 'Nombre', 'Cómo se llama la carta.', { left: '50%', top: '5%' }],
  [2, 'Emblema de la región', 'De qué región es. Dos cartas de la misma región activan el aliado.', { left: '8%', top: '5%' }],
  [3, 'Costo', 'El oro que cuesta comprarla en el mercado.', { left: '91%', top: '5%' }],
  [4, 'Ilustración', 'El mito, animal, comida o costumbre de la carta.', { left: '50%', top: '38%' }],
  [5, 'Tipo y región', 'Acción u objeto (se juegan y se descartan) o campeón (se queda en la mesa).', { left: '50%', top: '69%' }],
  [6, 'Efecto principal', 'Lo que ganas al jugarla. En los campeones, al usarlos una vez por turno.', { left: '42%', top: '79%' }],
  [7, 'Aliado', 'Efecto extra si tienes en juego otra carta de la misma región.', { left: '8%', top: '91%' }],
  [8, 'Defensa', 'Solo campeones: el combate que cuesta derribarlo. Dorado si tiene guardia.', { left: '89%', top: '90%' }],
];
function PartesCarta() {
  return (
    <div className="tut-partes">
      <div className="tut-partes-carta">
        <Carta id="condor" w={250} />
        {PARTES.map(([n, , , pos]) => <span key={n} className="tut-num" style={pos}>{n}</span>)}
      </div>
      <ol className="tut-partes-lista">
        {PARTES.map(([n, t, txt]) => <li key={n}><span className="tut-num chico">{n}</span><div><b>{t}</b> {txt}</div></li>)}
        <li className="extra">También pueden traer <b>sacrificio</b>, y disparadores como <b>al entrar</b>, <b>al descartarla</b>, <b>al caer</b> o <b>al comprarla</b>, con su etiqueta de color.</li>
      </ol>
    </div>
  );
}

const PASOS: Paso[] = [
  { titulo: '¡Bienvenido al Camino Real!', texto: <>Cada jugador representa una región de Colombia. Todos empiezan con <b>50 de vida</b>. Gana el último arriero que quede en pie. Te mostramos la mesa en un minuto.</> },
  { zona: 'mano', titulo: 'Tu mano', texto: <>Cada turno tienes 5 cartas. <b>Tócalas para jugarlas</b>: te dan oro, combate, vida y otros efectos. También puedes usar «Jugar todo».</> },
  { zona: 'mano', titulo: 'Mira cualquier carta en grande', texto: <><b>Un toque (un clic)</b> juega, compra o usa la carta. <b>Dos toques seguidos (doble clic)</b> la abren en grande con la <b>explicación completa</b> de lo que hace, sin jugarla. Toca en cualquier parte para cerrarla. Sirve con todas: tu mano, el mercado, los campeones y el descarte.</> },
  { titulo: 'Las partes de una carta', ancho: 820, texto: <PartesCarta /> },
  { zona: 'recursos', titulo: 'Oro y combate', texto: <>El <b>oro</b> sirve para comprar cartas. El <b>combate</b> sirve para atacar. Lo que no gastes se pierde al terminar el turno.</> },
  { zona: 'mercado', titulo: 'El Mercado del Camino', texto: <>Compra cartas con tu oro: van a tu descarte y salen más adelante, así tu mazo se vuelve más fuerte. La <b>primera carta de tu región</b> en cada turno cuesta 1 oro menos.</> },
  { zona: 'agua', titulo: 'Aguardiente: la carta comodín', texto: <>
      <p className="tut-p">Cuesta <b>2 de oro</b> y <b>siempre está a la venta</b>, aunque el mercado no tenga nada que te sirva. Es tu compra segura para no desperdiciar oro.</p>
      <ul className="tut-lista">
        <li>💰 <b>Al jugarla</b> te da <b>2 de oro</b>: con ella compras cartas más caras en los próximos turnos.</li>
        <li>⚔ <b>Si la sacrificas</b> (botón ✝ cuando está en juego) te da <b>3 de combate</b> y sale de tu mazo. Así te sirve para rematar a un rival y deja tu mazo más liviano.</li>
        <li>🎯 <b>Cuándo comprarla:</b> al comienzo, si te sobran 2 de oro y no hay nada mejor. Más adelante, guárdala para un golpe final.</li>
      </ul>
      <p className="tut-p tut-nota">No son infinitas: el número debajo de la carta dice cuántas quedan. Las que se sacrifican vuelven al montón.</p>
    </> },
  { zona: 'juego', titulo: 'Cartas en juego y aliados', texto: <>Aquí caen las cartas que juegas. Si tienes <b>dos cartas de la misma región</b> en juego, se activa su efecto de <b>aliado</b> (el del icono de la región).</> },
  { zona: 'campo', titulo: 'Tu campo: los campeones', texto: <>Los <b>campeones</b> se quedan en la mesa turno tras turno. Tócalos una vez por turno para usar su efecto ↻. Los que tienen <b>escudo dorado (guardia)</b> protegen a su dueño: hay que derribarlos primero.</> },
  { zona: 'rivales', titulo: 'Atacar como en el Arena', texto: <>Cada carta que te dio combate muestra <b>⚔ y su número</b>. <b>Toca las que quieras</b> para elegirlas y <b>arrastra la flecha</b> hacia un rival (le quitas vida) o hacia un campeón (lo derribas si alcanza su defensa). Desde el contador de combate arrastras con todo.</> },
  { titulo: 'Efectos especiales de las cartas', texto: <ul className="tut-lista">
      <li><b className="tg entrar">AL ENTRAR</b> se activa cuando pones el campeón en juego.</li>
      <li><b className="tg descartar">AL DESCARTARLA</b> se activa si un rival te obliga a descartarla o si tú la descartas. ¡A veces conviene!</li>
      <li><b className="tg caer">AL CAER</b> es la última voluntad del campeón cuando lo derriban.</li>
      <li><b className="tg comprar">AL COMPRARLA</b> se activa en el momento de comprarla.</li>
      <li>Lo que ganes de oro o combate fuera de tu turno <b>se guarda</b> para tu próximo turno.</li>
    </ul> },
  { zona: 'destino', titulo: 'Tu Destino', texto: <>Cada región tiene un poder especial que se usa <b>una sola vez</b> en la partida. Guárdalo para el momento justo.</> },
  { zona: 'pilas', titulo: 'Mazo y descarte', texto: <>Al terminar el turno, todo lo jugado va al descarte y robas 5 cartas nuevas. Cuando se acaba el mazo, se baraja el descarte.</> },
  { zona: 'fin', titulo: 'Terminar el turno', texto: <>Cuando acabes de jugar, comprar y atacar, toca <b>Terminar turno</b>. En la <b>crónica</b> ves todo lo que pasa. Puedes volver a ver este recorrido con el botón <b>?</b> de arriba.</> },
];

export function Tutorial({ onCerrar, raiz }: { onCerrar: () => void; raiz: React.RefObject<HTMLDivElement | null> }) {
  const [i, setI] = useState(0);
  const [caja, setCaja] = useState<{ x: number; y: number; w: number; h: number } | null>(null);
  const paso = PASOS[i];
  const medir = () => {
    const el = raiz.current; const z = paso.zona && el?.querySelector(`[data-tut="${paso.zona}"]`);
    if (!el || !z) { setCaja(null); return; }
    const r = el.getBoundingClientRect(); const k = r.width / el.offsetWidth || 1; const b = z.getBoundingClientRect();
    setCaja({ x: (b.left - r.left) / k - 10, y: (b.top - r.top) / k - 10, w: b.width / k + 20, h: b.height / k + 20 });
  };
  useLayoutEffect(medir, [i]);
  useEffect(() => { addEventListener('resize', medir); return () => removeEventListener('resize', medir); }, [i]);
  const cerrar = () => { marcarVisto(); onCerrar(); };
  const W = raiz.current?.offsetWidth ?? 1920, H = raiz.current?.offsetHeight ?? 1080;
  // La burbuja va debajo de la zona si hay espacio, si no encima; centrada si no hay zona
  const bw = paso.ancho ?? 560;
  let pos: React.CSSProperties = { left: (W - bw) / 2, top: paso.ancho ? 90 : H / 2 - 160 };
  if (caja) {
    const abajo = caja.y + caja.h + 260 < H;
    const left = Math.max(16, Math.min(W - bw - 16, caja.x + caja.w / 2 - bw / 2));
    pos = abajo ? { left, top: caja.y + caja.h + 16 } : { left, top: Math.max(16, caja.y - 16), transform: 'translateY(-100%)' };
  }
  return (
    <div className="tut" onPointerDown={e => e.stopPropagation()}>
      {caja ? <div className="tut-luz" style={{ left: caja.x, top: caja.y, width: caja.w, height: caja.h }} /> : <div className="tut-velo" />}
      <div className="tut-burbuja" style={{ ...pos, width: bw }} key={i}>
        <div className="tut-paso">Paso {i + 1} de {PASOS.length}</div>
        <h3>{paso.titulo}</h3>
        <div className="tut-texto">{paso.texto}</div>
        <div className="tut-botones">
          <button className="btn sec chico" onClick={cerrar}>Saltar</button>
          <span className="tut-puntos">{PASOS.map((_, k) => <i key={k} className={k === i ? 'on' : ''} />)}</span>
          {i > 0 && <button className="btn sec" onClick={() => setI(i - 1)}>Atrás</button>}
          <button className="btn" onClick={() => (i < PASOS.length - 1 ? setI(i + 1) : cerrar())}>{i < PASOS.length - 1 ? 'Siguiente' : '¡A jugar!'}</button>
        </div>
      </div>
    </div>
  );
}
