// Mesa de Camino Real, vista desde arriba: rivales arriba, mercado del Camino al centro,
// lo jugado en el turno, y abajo tu pueblo, tus campeones, tu mano y tus recursos.
import { useEffect, useMemo, useRef, useState } from 'react';
import { AGUARDIENTE, carta, costoPara, FACCIONES, IMG, personaje, textoEf } from '../game/data';
import { Action, combateDe, def, GameState, nMano, nMazo, pendiente, Player, tieneGuardia } from '../game/engine';
import { SalaInfo, Mensaje } from '../net/red';
import { Carta, Img } from './Carta';
import { ControlSonido, Chat } from './Controles';
import { Tutorial, tutorialPendiente } from './Tutorial';
import { Ico } from './Iconos';

/** Fondos de mesa (vista desde arriba). Si la imagen no existe todavía, queda la textura de madera. */
// Un fondo por región: cada jugador ve la mesa de la región que eligió.

// ---------------- efectos pequeños ----------------
const FX: Record<string, { w: number; h: number }> = { impactos: { w: 402, h: 261 }, maldiciones: { w: 391, h: 284 } };
/** Animación de las hojas de efectos (cada fila es un efecto de 4 cuadros). */
function Fx({ atlas, fila, alto = 220, onFin }: { atlas: 'impactos' | 'maldiciones'; fila: number; alto?: number; onFin: () => void }) {
  const [i, setI] = useState(0);
  const cuadros = [fila * 4, fila * 4 + 1, fila * 4 + 2, fila * 4 + 2, fila * 4 + 3];
  useEffect(() => {
    let k = 0;
    const id = setInterval(() => { k++; if (k >= cuadros.length) { clearInterval(id); onFin(); } else setI(k); }, 95);
    return () => clearInterval(id);
  }, []);
  const w = FX[atlas].w * alto / FX[atlas].h;
  return <div className="cr-fx" style={{ width: w, height: alto, marginLeft: -w / 2, marginTop: -alto / 2, backgroundImage: `url(${IMG('sprites/fx-' + atlas)})`, backgroundSize: `${w * 16}px ${alto}px`, backgroundPosition: `${-cuadros[i] * w}px 0` }} />;
}

/** Efectos nuevos de Camino Real: hojas de 4×4 (cada fila es una animación de 4 cuadros). */
export type FxRegion = { id: number; quien: number; atlas: 'curacion' | 'oro' | 'destierro' | 'guardia'; fila: number };
function FxGrid({ atlas, fila, tam = 190, onFin }: { atlas: FxRegion['atlas']; fila: number; tam?: number; onFin: () => void }) {
  const [i, setI] = useState(0);
  useEffect(() => {
    let k = 0;
    const id = setInterval(() => { k++; if (k >= 5) { clearInterval(id); onFin(); } else setI(Math.min(k, 3)); }, 110);
    return () => clearInterval(id);
  }, []);
  return <div className="cr-fx cr-fx-grid" style={{ width: tam, height: tam, marginLeft: -tam / 2, marginTop: -tam / 2, backgroundImage: `url(${IMG('sprites/fx-' + atlas)})`, backgroundSize: `${tam * 4}px ${tam * 4}px`, backgroundPosition: `${-i * tam}px ${-fila * tam}px` }} />;
}
/** Lee la crónica y decide qué efecto mostrar sobre el panel de cada jugador. */
function useFxCronica(s: GameState) {
  const [lista, setLista] = useState<FxRegion[]>([]);
  const visto = useRef(s.logN);
  useEffect(() => {
    const nuevas = s.log.filter(l => (l.n ?? 0) > visto.current); visto.current = s.logN;
    const add: FxRegion[] = [];
    const porNombre = (t: string) => s.players.find(q => t.endsWith(`de ${q.nombre}.`))?.id;
    for (const l of nuevas) {
      if (l.p === undefined) continue;
      const t = l.t; const id = Math.random();
      if (/ gana \d+ de vida/.test(t) && !t.startsWith('Al ')) add.push({ id, quien: l.p, atlas: 'curacion', fila: 0 });
      else if (/ (compra|toma gratis) /.test(t)) add.push({ id, quien: l.p, atlas: 'oro', fila: 0 });
      else if (t.includes(' usa su Destino ')) add.push({ id, quien: l.p, atlas: 'oro', fila: 2 });
      else if (t.startsWith('Aliado')) add.push({ id, quien: l.p, atlas: 'curacion', fila: 2 });
      else if (/ (destierra|sacrifica) /.test(t)) add.push({ id, quien: l.p, atlas: 'destierro', fila: t.includes('sacrifica') ? 1 : 0 });
      else if (t.includes(' pone en juego ') && t.includes('guardia')) add.push({ id, quien: l.p, atlas: 'guardia', fila: 0 });
      else if (t.includes(' derriba ')) { const q = porNombre(t); if (q !== undefined) add.push({ id, quien: q, atlas: 'guardia', fila: 1 }); }
      else if (t.startsWith('Al entrar')) add.push({ id, quien: l.p, atlas: 'guardia', fila: 2 });
      else if (t.startsWith('Al caer')) add.push({ id, quien: l.p, atlas: 'destierro', fila: 2 });
      else if (t.startsWith('Al descartarla')) add.push({ id, quien: l.p, atlas: 'destierro', fila: 3 });
      else if (t.startsWith('Al comprarla')) add.push({ id, quien: l.p, atlas: 'oro', fila: 1 });
      else if (t.includes(' recibe lo guardado') || t.includes(' guarda ')) add.push({ id, quien: l.p, atlas: 'oro', fila: 3 });
    }
    if (add.length) setLista(x => [...x, ...add.slice(0, 4)]);
  }, [s.logN]);
  const quitar = (id: number) => setLista(x => x.filter(f => f.id !== id));
  const de = (quien: number) => lista.filter(f => f.quien === quien).map(f => (
    <div key={f.id} className="cr-fx-pos"><FxGrid atlas={f.atlas} fila={f.fila} onFin={() => quitar(f.id)} /></div>
  ));
  return de;
}

/** Números que flotan (+3 de vida, −5, +2 oro…) y el efecto de golpe sobre un panel. */
function useFlotantes(valor: number, tipo: 'vida' | 'oro' | 'combate') {
  const prev = useRef(valor);
  const [lista, setLista] = useState<{ id: number; d: number }[]>([]);
  const [golpe, setGolpe] = useState(0);
  useEffect(() => {
    const d = valor - prev.current; prev.current = valor;
    if (!d) return;
    const id = Math.random();
    setLista(l => [...l, { id, d }]);
    if (tipo === 'vida' && d < 0) setGolpe(g => g + 1);
    const t = setTimeout(() => setLista(l => l.filter(x => x.id !== id)), 1400);
    return () => clearTimeout(t);
  }, [valor]);
  const nodos = lista.map(x => <span key={x.id} className={`cr-flota ${tipo} ${x.d < 0 ? 'menos' : 'mas'}`}>{x.d > 0 ? '+' : '−'}{Math.abs(x.d)}</span>);
  return { nodos, golpe };
}

function Retrato({ p, tam }: { p: Player; tam: number }) {
  const h = personaje(p.personaje);
  return <div className="cr-retrato" style={{ width: tam, height: tam, borderColor: p.color, ['--fc' as string]: FACCIONES[h.id].color }}><Img src={h.img} temporal={h.temporal} /><span className="cr-retrato-reg">{FACCIONES[h.id].icono}</span></div>;
}

// ---------------- efecto de aterrizaje de las cartas ----------------
/** Onda del color de la región y chispas cuando una carta cae en la mesa (una vez, al aparecer). */
function Aterriza({ color, fuerte, guardia }: { color: string; fuerte?: boolean; guardia?: boolean }) {
  return (
    <span className={`cr-aterriza ${fuerte ? 'fuerte' : ''}`} style={{ ['--ac' as string]: color }} aria-hidden>
      <i className="onda" /><i className="onda b" />
      {Array.from({ length: fuerte ? 14 : 10 }, (_, k) => <b key={k} style={{ ['--a' as string]: `${k * (360 / (fuerte ? 14 : 10))}deg`, ['--d' as string]: `${70 + (k % 3) * 22}px` }} />)}
      {guardia && <em className="escudo">🛡</em>}
    </span>
  );
}
const colorDe = (id: string) => { const f = carta(id)?.faccion; return f ? FACCIONES[f].color : '#f2b705'; };

// ---------------- flecha de ataque (estilo Arena) ----------------
type Pt = { x: number; y: number };
function curva(a: Pt, b: Pt) {
  const d = Math.hypot(b.x - a.x, b.y - a.y);
  const c = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 - Math.min(280, d * 0.38) };
  return { d: `M${a.x} ${a.y} Q${c.x} ${c.y} ${b.x} ${b.y}`, c };
}
function Flecha({ de, a, valido, n }: { de: Pt; a: Pt; valido: boolean; n: number }) {
  const { d, c } = curva(de, a);
  const ang = Math.atan2(a.y - c.y, a.x - c.x) * 180 / Math.PI;
  const col = valido ? '#ff4b2e' : '#ffd04a';
  return (
    <g className={`cr-flecha ${valido ? 'valido' : ''}`}>
      <path d={d} stroke={col} strokeWidth={30} opacity={0.25} fill="none" filter="url(#crBrillo)" strokeLinecap="round" />
      <path d={d} stroke={col} strokeWidth={12} fill="none" strokeLinecap="round" />
      <path d={d} className="cr-flecha-hilo" stroke="#fff" strokeWidth={4} fill="none" strokeLinecap="round" />
      <g transform={`translate(${a.x} ${a.y}) rotate(${ang})`}>
        <polygon points="8,0 -30,-22 -20,0 -30,22" fill={col} stroke="#1a0f07" strokeWidth={3} />
      </g>
      <circle cx={de.x} cy={de.y} r={20} fill={col} stroke="#fff" strokeWidth={3} />
      <text x={de.x} y={de.y + 8} textAnchor="middle" className="cr-flecha-n">{n}</text>
      {valido && <g className="cr-mira-giro" style={{ transformOrigin: `${a.x}px ${a.y}px` }}>
        <circle cx={a.x} cy={a.y} r={46} fill="none" stroke="#ff4b2e" strokeWidth={4} strokeDasharray="18 12" />
        <circle cx={a.x} cy={a.y} r={30} fill="rgba(255,75,46,.18)" stroke="#fff" strokeWidth={2} />
      </g>}
    </g>
  );
}
type Rayo = { id: number; de: Pt; a: Pt; color: string };
function Proyectil({ r }: { r: Rayo }) {
  const { d } = curva(r.de, r.a);
  return (
    <g>
      <path d={d} stroke={r.color} strokeWidth={8} fill="none" opacity={0.7} className="cr-estela" pathLength={1} filter="url(#crBrillo)" />
      {[0, 0.04, 0.08].map((k, i) => (
        <circle key={i} r={18 - i * 5} fill={i ? r.color : '#fff'} stroke={r.color} strokeWidth={4} opacity={1 - i * 0.3} filter="url(#crBrillo)">
          <animateMotion dur="0.45s" begin={`${k}s`} path={d} fill="freeze" keyPoints="0;1" keyTimes="0;1" calcMode="spline" keySplines=".5 0 .9 .6" />
        </circle>
      ))}
    </g>
  );
}

// ---------------- panel y campo de un rival ----------------
function PanelRival({ s, q, poder, apuntando, hover, onBlanco, onVer, fxs, nuevos, maxVer, onPila }: {
  s: GameState; q: Player; maxVer: number; onPila: (q: Player) => void; poder: number; apuntando: boolean; hover: string | null; onBlanco: (b: string) => void; onVer: (id: string) => void; fxs: React.ReactNode; nuevos: Set<number>;
}) {
  const { nodos, golpe } = useFlotantes(q.vida, 'vida');
  const [fx, setFx] = useState<{ id: number; fila: number }[]>([]);
  useEffect(() => { if (golpe) setFx(l => [...l, { id: Math.random(), fila: 0 }]); }, [golpe]);
  const guardia = tieneGuardia(q);
  const atacable = poder > 0 && !guardia && !q.eliminado;
  const blanco = 'p-' + q.id;
  return (
    <section className={`cr-rival-zona ${q.eliminado ? 'fuera' : ''}`} style={{ ['--c' as string]: q.color }}>
      <div className={`cr-rival ${s.current === q.id ? 'actual' : ''} ${q.eliminado ? 'fuera' : ''} ${atacable ? 'atacable' : ''} ${hover === blanco ? 'apuntado' : ''} ${golpe ? (golpe % 2 ? 'golpe-a' : 'golpe-b') : ''}`}
        data-obj={blanco} data-blanco={blanco} data-ok={atacable ? '1' : '0'}
        onClick={atacable && !apuntando ? () => onBlanco(blanco) : undefined} role={atacable ? 'button' : undefined} aria-label={atacable ? `Atacar a ${q.nombre}` : q.nombre}>
        <div className="cr-rival-cab">
          <Retrato p={q} tam={74} />
          <div className="cr-rival-info">
            <div className="cr-nombre-j">{q.nombre}{q.ia && <small> IA</small>}{q.conectado === false && !q.ia && <small className="err-txt"> desconectado</small>}</div>
            <div className="cr-rol">{personaje(q.personaje).nombre}</div>
            <div className="cr-cuentas">
              <span title="Cartas en la mano">🂠 {nMano(q)}</span><span title="Mazo">▤ {nMazo(q)}</span><button className="cr-ver-desc" title="Ver su descarte" onClick={e => { e.stopPropagation(); onPila(q); }}>⟲ {q.descarte.length}</button>
              {!q.destinoUsado && <span className="cr-destino-chip" title={`Destino: ${personaje(q.personaje).destino.nombre}`}>★</span>}
            </div>
          </div>
          <div className="cr-vida" title="Vida"><i>♥</i><b>{q.vida}</b>{nodos}</div>
          {atacable && <div className="cr-mira">⚔ Atacar</div>}
          {poder > 0 && guardia && !q.eliminado && <div className="cr-mira bloqueado">🛡 Tiene guardia</div>}
          {fx.map(f => <div key={f.id} className="cr-fx-pos"><Fx atlas="impactos" fila={f.fila} alto={200} onFin={() => setFx(l => l.filter(x => x.id !== f.id))} /></div>)}
          {fxs}
          {q.eliminado && <div className="cr-fuera">Fuera del camino</div>}
        </div>
      </div>
      <div className="cr-campo rival" data-obj={'campo-' + q.id} data-label={`Campo de ${q.nombre}`}>
        {q.campeones.map((x, i) => {
          const d = def(x.c);
          const b = 'c-' + x.c.uid;
          const k = q.campeones.length;
          const derribable = poder >= d.defensa! && (d.guardia || !guardia);
          return (
            <div key={x.c.uid} className={`cr-campeon-mesa ${nuevos.has(x.c.uid) ? 'entra' : ''}`} style={{ marginLeft: i && k > maxVer ? -Math.min(80, (k - maxVer) * 26) : undefined, zIndex: i }} data-obj={b} data-blanco={b} data-ok={derribable ? '1' : '0'}>
              <Carta id={x.c.id} w={104} className={`${x.usado ? 'usado' : ''} ${derribable ? 'derribable' : ''} ${hover === b ? 'apuntada' : ''}`}
                onClick={apuntando ? undefined : () => { if (derribable) onBlanco(b); }} titulo={derribable ? `Derribar a ${d.nombre} (cuesta ${d.defensa} de combate)` : undefined} />
              {nuevos.has(x.c.uid) && <Aterriza color={colorDe(x.c.id)} fuerte guardia={d.guardia} />}
            </div>
          );
        })}
        {!q.campeones.length && <div className="cr-campo-vacio">Sin campeones</div>}
      </div>
    </section>
  );
}

/** Cartas que acaban de aparecer (para animar solo esas, no las que ya estaban al cargar). */
function useNuevas(uids: number[]) {
  const vistos = useRef<Set<number> | null>(null);
  const [nuevas, setNuevas] = useState<Set<number>>(new Set());
  const clave = uids.join(',');
  useEffect(() => {
    if (!vistos.current) { vistos.current = new Set(uids); return; }
    const n = uids.filter(u => !vistos.current!.has(u));
    uids.forEach(u => vistos.current!.add(u));
    if (n.length) {
      setNuevas(x => new Set([...x, ...n]));
      const t = setTimeout(() => setNuevas(x => { const y = new Set(x); n.forEach(u => y.delete(u)); return y; }), 1300);
      return () => clearTimeout(t);
    }
  }, [clave]);
  return nuevas;
}

// ---------------- vista principal ----------------
export function Mesa({ s, yo, sala, dispatch, chat, enviarChat, onSalir, onNueva, convertirIA }: {
  s: GameState; yo: number; sala: SalaInfo; dispatch: (a: Action) => void; chat: Mensaje[]; enviarChat: (t: string) => void;
  onSalir: () => void; onNueva: () => void; convertirIA: (i: number) => void;
}) {
  const me = s.players[yo];
  const actual = s.players[s.current];
  const pnd = pendiente(s);
  const miTurno = s.current === yo && s.winner === null && !me.eliminado;
  const libre = miTurno && !pnd;
  const t = s.turn;
  const [ver, setVer] = useState<string | null>(null);
  const [pila, setPila] = useState<Player | null>(null); // descarte que se está mirando
  const [chatAbierto, setChatAbierto] = useState(false);
  const [tuto, setTuto] = useState(() => tutorialPendiente());
  const mapa = 'mesa-' + me.personaje;
  const rivales = useMemo(() => { const n = s.players.length; return Array.from({ length: n - 1 }, (_, k) => s.players[(yo + 1 + k) % n]); }, [s.players, yo]);
  const oro = useFlotantes(t.oro, 'oro'); const comb = useFlotantes(t.combate, 'combate');
  const miVida = useFlotantes(me.vida, 'vida');
  const fxDe = useFxCronica(s);
  const mesaRef = useRef<HTMLDivElement>(null);

  // Cartas recién puestas en la mesa (para el efecto de aterrizaje)
  const todasEnMesa = [...actual.juego.map(c => c.uid), ...s.players.flatMap(p => p.campeones.map(x => x.c.uid))];
  const nuevas = useNuevas(todasEnMesa);

  // Candado contra doble toque: una acción por estado
  const enviado = useRef(-1);
  const hacer = (a: Action) => { if (enviado.current === s.paso) return; enviado.current = s.paso; dispatch(a); };

  // ---------- coordenadas del escenario ----------
  const aEsc = (cx: number, cy: number): Pt => { const el = mesaRef.current; if (!el) return { x: cx, y: cy }; const r = el.getBoundingClientRect(); const k = r.width / el.offsetWidth || 1; return { x: (cx - r.left) / k, y: (cy - r.top) / k }; };
  const centroDe = (obj: string): Pt | null => { const el = mesaRef.current?.querySelector(`[data-obj="${obj}"]`); if (!el) return null; const r = el.getBoundingClientRect(); return aEsc(r.left + r.width / 2, r.top + r.height / 2); };

  // ---------- atacantes: cada carta que dio combate ataca con su número ----------
  const atacantes = libre ? [...me.juego, ...me.campeones.map(x => x.c)].filter(c => combateDe(s, c.uid) > 0) : [];
  const huerfanas = Object.keys(t.fuentes ?? {}).map(Number).filter(u => !atacantes.some(c => c.uid === u) && combateDe(s, u) > 0);
  const suelto = huerfanas.reduce((a, u) => a + combateDe(s, u), 0);
  const [sel, setSel] = useState<number[]>([]); // uids seleccionados; -1 = el combate suelto del contador
  useEffect(() => { setSel(l => l.filter(u => (u === -1 ? suelto > 0 : combateDe(s, u) > 0))); }, [s.paso]);
  const valorSel = (u: number) => (u === -1 ? suelto : combateDe(s, u));
  const poder = !libre ? 0 : sel.length ? sel.reduce((a, u) => a + valorSel(u), 0) : t.combate;
  const fuentesDe = (l: number[]) => (l.length ? l.flatMap(u => (u === -1 ? huerfanas : [u])) : undefined);
  const alternar = (u: number) => setSel(l => (l.includes(u) ? l.filter(x => x !== u) : [...l, u]));

  const [apunta, setApunta] = useState<{ de: Pt; a: Pt; modo: 'arrastre' | 'clic' } | null>(null);
  const [hover, setHover] = useState<string | null>(null);
  const presion = useRef<{ u: number; x: number; y: number } | null>(null);
  const arrastro = useRef(false);
  const origenAtaque = useRef<Pt | null>(null);
  const origenSel = (l: number[]): Pt => {
    const pts = (l.length ? l : [-1]).map(u => centroDe(u === -1 ? 'combate' : 'a-' + u)).filter(Boolean) as Pt[];
    if (!pts.length) return centroDe('combate') ?? { x: 1700, y: 950 };
    return { x: pts.reduce((a, p) => a + p.x, 0) / pts.length, y: pts.reduce((a, p) => a + p.y, 0) / pts.length };
  };
  const esValido = (b: string | null) => !!b && mesaRef.current?.querySelector(`[data-blanco="${b}"]`)?.getAttribute('data-ok') === '1';
  const ejecutar = (b: string, l = sel) => {
    if (!esValido(b)) return;
    origenAtaque.current = origenSel(l);
    const fuentes = fuentesDe(l);
    if (b.startsWith('p-')) { const q = s.players[Number(b.slice(2))]; hacer({ t: 'atacar', objetivo: q.id, n: Math.min(poder, q.vida), fuentes }); }
    else hacer({ t: 'derribarCampeon', uid: Number(b.slice(2)), fuentes });
    setSel([]); setApunta(null); setHover(null);
  };
  const blancoEn = (cx: number, cy: number) => (document.elementFromPoint(cx, cy)?.closest('[data-blanco]') as HTMLElement | null)?.dataset.blanco ?? null;
  const empezarApuntar = (l: number[], modo: 'arrastre' | 'clic', a?: Pt) => { const de = origenSel(l); setApunta({ de, a: a ?? { x: de.x, y: de.y - 120 }, modo }); };
  const onMove = (e: React.PointerEvent) => {
    const pr = presion.current;
    if (pr && !apunta && Math.hypot(e.clientX - pr.x, e.clientY - pr.y) > 14 && poder > 0) {
      const l = pr.u === -2 ? sel : sel.includes(pr.u) ? sel : [...sel, pr.u];
      if (pr.u !== -2) setSel(l);
      arrastro.current = true; empezarApuntar(l, 'arrastre', aEsc(e.clientX, e.clientY));
    }
    if (apunta) { setApunta({ ...apunta, a: aEsc(e.clientX, e.clientY) }); setHover(blancoEn(e.clientX, e.clientY)); }
  };
  const onUp = (e: React.PointerEvent) => {
    presion.current = null;
    if (apunta?.modo === 'arrastre') { const b = blancoEn(e.clientX, e.clientY); if (esValido(b)) ejecutar(b!); else { setApunta(null); setHover(null); } }
    setTimeout(() => { arrastro.current = false; }, 450);
  };
  const onDownCapture = (e: React.PointerEvent) => {
    if (apunta?.modo !== 'clic') return;
    e.stopPropagation(); e.preventDefault();
    const b = blancoEn(e.clientX, e.clientY);
    if (esValido(b)) ejecutar(b!); else { setApunta(null); setHover(null); }
    arrastro.current = true; setTimeout(() => { arrastro.current = false; }, 300);
  };
  useEffect(() => { const k = (e: KeyboardEvent) => { if (e.key === 'Escape') { setApunta(null); setSel([]); } }; addEventListener('keydown', k); return () => removeEventListener('keydown', k); }, []);
  useEffect(() => { if (!libre) { setApunta(null); setSel([]); } }, [libre]);
  const presionar = (u: number) => (e: React.PointerEvent) => { if (libre && poder >= 0 && (u === -2 ? t.combate > 0 : valorSel(u) > 0)) presion.current = { u, x: e.clientX, y: e.clientY }; };
  const clicBlanco = (b: string) => { if (!arrastro.current) ejecutar(b); };

  // ---------- proyectiles: cada ataque de la crónica vuela de quien ataca a su blanco ----------
  const [rayos, setRayos] = useState<Rayo[]>([]);
  const [golpes, setGolpes] = useState<{ id: number; p: Pt; fila: number }[]>([]);
  const vistoLog = useRef(s.logN);
  useEffect(() => {
    const nuevasL = s.log.filter(l => (l.n ?? 0) > vistoLog.current); vistoLog.current = s.logN;
    const add: Rayo[] = [];
    for (const l of nuevasL) {
      for (const a of s.players) {
        for (const q of s.players) {
          const quita = l.t.startsWith(`${a.nombre} le quita `) && l.t.endsWith(` a ${q.nombre}.`);
          const derriba = l.t.startsWith(`${a.nombre} derriba a `) && l.t.endsWith(` de ${q.nombre}.`);
          if (!quita && !derriba) continue;
          const de = a.id === yo ? origenAtaque.current ?? centroDe('combate') : centroDe('p-' + a.id);
          const hacia = centroDe(quita ? 'p-' + q.id : 'campo-' + q.id);
          if (de && hacia) add.push({ id: Math.random(), de, a: hacia, color: a.color });
        }
      }
    }
    origenAtaque.current = null;
    if (!add.length) return;
    setRayos(r => [...r, ...add]);
    const t1 = setTimeout(() => setGolpes(g => [...g, ...add.map(r => ({ id: r.id, p: r.a, fila: 0 }))]), 420);
    const t2 = setTimeout(() => setRayos(r => r.filter(x => !add.includes(x))), 650);
    return () => { clearTimeout(t1); clearTimeout(t2); };
  }, [s.logN]);

  // Letrero de turno
  const [letrero, setLetrero] = useState<string | null>(null);
  const turnoPrev = useRef(s.current);
  useEffect(() => {
    if (turnoPrev.current === s.current) return; turnoPrev.current = s.current;
    setLetrero(s.current === yo ? '¡Tu turno!' : `Turno de ${actual.nombre}`);
    const id = setTimeout(() => setLetrero(null), 1500); return () => clearTimeout(id);
  }, [s.current]);

  const ultimas = s.log.filter(l => !l.t.startsWith('—')).slice(-7).reverse();
  const simples = me.mano.some(c => { const d = def(c); return d.tipo !== 'campeon' && d.ef.every(e => ['oro', 'combate', 'vida'].includes(e.k)); });
  const n = me.mano.length;
  const W = mesaRef.current?.offsetWidth ?? 1920, H = mesaRef.current?.offsetHeight ?? 1080;
  const apuntando = !!apunta;
  const nJ = actual.juego.length;

  const ChipAtk = ({ u }: { u: number }) => (libre && valorSel(u) > 0 ? <span className={`cr-atk ${sel.includes(u) ? 'sel' : ''}`}>⚔ {valorSel(u)}</span> : null);

  return (
    <div ref={mesaRef} className={`cr-mesa reg-${me.personaje} ${apuntando ? 'apuntando' : ''}`} style={{ backgroundImage: `url(${IMG('escenarios/' + mapa)})`, ['--rc' as string]: FACCIONES[me.personaje].color }}
      onPointerMove={onMove} onPointerUp={onUp} onDragStart={e => e.preventDefault()} onPointerDownCapture={onDownCapture} onContextMenu={e => { if (apunta) { e.preventDefault(); setApunta(null); } }}>
      <div className="cr-velo" />

      {/* Rivales y sus campos */}
      <div className={`cr-rivales n${rivales.length}`} data-tut="rivales">
        {rivales.map(q => (
          <PanelRival key={q.id} s={s} q={q} poder={poder} apuntando={apuntando} hover={hover} onBlanco={clicBlanco} onVer={setVer} fxs={fxDe(q.id)} nuevos={nuevas} maxVer={rivales.length === 1 ? 7 : rivales.length === 2 ? 5 : 3} onPila={setPila} />
        ))}
      </div>

      {/* Menú */}
      <div className="cr-menu">
        <span className="cr-ronda">Ronda <b>{s.turnoN}</b></span>
        <ControlSonido />
        <button className="btn chico sec" onClick={() => setChatAbierto(a => !a)}>💬</button>
        <button className="btn chico sec" onClick={() => setTuto(true)} title="Tutorial: cómo se juega">?</button>
        <button className="btn chico sec" onClick={onSalir}>Salir</button>
        <span className="cr-sala">Sala <b>{sala.codigo}</b></span>
      </div>
      {chatAbierto && <div className="cr-chat"><Chat chat={chat} enviar={enviarChat} compacto /></div>}

      <div className="cr-mazo-camino" title="Mazo del Camino"><div className="cr-dorso" style={{ backgroundImage: `url(${IMG('cartas/dorso-camino')}), var(--mola)` }} /><span>{s.caminoCount ?? s.camino.length}</span><small>Camino</small></div>

      <div className="cr-agua" data-tut="agua">
        <div className="cr-slot">
          <Carta id={AGUARDIENTE.id} w={132} onClick={() => (libre && t.oro >= AGUARDIENTE.costo && s.aguardientes > 0 ? hacer({ t: 'comprarAguardiente' }) : undefined)}
            className={libre && t.oro >= AGUARDIENTE.costo && s.aguardientes > 0 ? 'comprable' : ''} />
          <span className="cr-quedan">Quedan {s.aguardientes}</span>
        </div>
      </div>

      <section className="cr-mercado" aria-label="Mercado del Camino" data-tut="mercado">
        {s.mercado.map((c, i) => {
          if (!c) return <div key={'v' + i} className="cr-slot vacio" />;
          const k = costoPara(def(c), me.personaje, t.descuento);
          return (
            <div key={c.uid} className="cr-slot aparece">
              <Carta id={c.id} w={158} onClick={() => (libre && t.oro >= k ? hacer({ t: 'comprar', slot: i }) : undefined)} className={libre && t.oro >= k ? 'comprable' : ''}>
                {k < def(c).costo && <span className="cr-rebaja" title="Descuento de tu región">{k}</span>}
              </Carta>
            </div>
          );
        })}
        <div className="cr-desterradas" title="Cartas desterradas (fuera del juego)">✝ {s.desterradas.length}</div>
      </section>

      {/* Lo que se jugó en este turno */}
      <section className="cr-juego" aria-label="En juego este turno" data-tut="juego">
        <div className="cr-juego-tit" style={{ color: actual.color }}>{s.current === yo ? 'Tus cartas en juego' : `En juego: ${actual.nombre}`}</div>
        <div className="cr-juego-cartas">
          {actual.juego.map((c, i) => {
            const d = def(c);
            const atk = s.current === yo && valorSel(c.uid) > 0 && libre;
            return (
              <div key={c.uid} className={`cr-jugada ${nuevas.has(c.uid) ? 'entra' : ''} ${atk ? 'atacante' : ''}`} data-obj={'a-' + c.uid}
                style={{ marginLeft: i && nJ > 5 ? -Math.min(70, (nJ - 5) * 16) : undefined, zIndex: i }} onPointerDown={atk ? presionar(c.uid) : undefined}>
                <Carta id={c.id} w={112} onClick={() => { if (arrastro.current) return; if (atk) alternar(c.uid); }}
                  className={`${t.aliadosHechos.includes(c.uid) ? 'aliada' : ''} ${sel.includes(c.uid) ? 'seleccionada' : ''}`}><ChipAtk u={c.uid} /></Carta>
                {nuevas.has(c.uid) && <Aterriza color={colorDe(c.id)} />}
                {libre && d.sacrificio && <button className="cr-sacrificar" onClick={() => hacer({ t: 'sacrificar', uid: c.uid })} title={textoEf(d.sacrificio)}>✝ {textoEf(d.sacrificio)}</button>}
              </div>
            );
          })}
          {!actual.juego.length && <div className="cr-vacio">{s.current === yo ? 'Toca las cartas de tu mano para jugarlas' : 'Todavía no ha jugado cartas'}</div>}
        </div>
      </section>

      <aside className="cr-cronica" aria-label="Crónica" data-tut="cronica">
        <div className="cr-cronica-tit">Crónica</div>
        {ultimas.map((l, i) => <div key={l.n ?? i} style={{ borderLeftColor: l.p !== undefined ? s.players[l.p]?.color : 'transparent' }}>{l.t}</div>)}
      </aside>

      {/* Tu campo: tus campeones se quedan aquí */}
      <section className="cr-campo mio cr-mis-campeones" aria-label="Tus campeones" data-obj={'campo-' + yo} data-label="Tu campo" data-tut="campo">
        {me.campeones.map((x, i) => {
          const atk = libre && x.usado && valorSel(x.c.uid) > 0;
          return (
            <div key={x.c.uid} className={`cr-mi-campeon cr-campeon-mesa ${nuevas.has(x.c.uid) ? 'entra' : ''} ${atk ? 'atacante' : ''}`} data-obj={'a-' + x.c.uid} onPointerDown={atk ? presionar(x.c.uid) : undefined}
              style={{ marginLeft: i && me.campeones.length > 6 ? -Math.min(80, (me.campeones.length - 6) * 24) : undefined, zIndex: i }}>
              <Carta id={x.c.id} w={118} className={`${x.usado ? 'usado' : libre ? 'listo' : ''} ${sel.includes(x.c.uid) ? 'seleccionada' : ''}`}
                onClick={() => { if (arrastro.current) return; if (libre && !x.usado) hacer({ t: 'usar', uid: x.c.uid }); else if (atk) alternar(x.c.uid); }}
                titulo={libre && !x.usado ? `Usar ${def(x.c).nombre}: ${textoEf(def(x.c).ef)}` : undefined}><ChipAtk u={x.c.uid} /></Carta>
              {libre && !x.usado && <span className="cr-usar-chip">↻ Usar</span>}
              {libre && x.usado && (t.preparar ?? 0) > 0 && <button className="cr-preparar-chip" onClick={e => { e.stopPropagation(); hacer({ t: 'preparar', uid: x.c.uid }); }} title="Este campeón se puede usar otra vez">↻ Preparar</button>}
              {nuevas.has(x.c.uid) && <Aterriza color={colorDe(x.c.id)} fuerte guardia={def(x.c).guardia} />}
            </div>
          );
        })}
        {!me.campeones.length && <div className="cr-campo-vacio">Tus campeones se quedan aquí, turno tras turno</div>}
      </section>

      {/* Tu pueblo */}
      <section className={`cr-yo ${miTurno ? 'actual' : ''} ${miVida.golpe ? (miVida.golpe % 2 ? 'golpe-a' : 'golpe-b') : ''}`} style={{ ['--c' as string]: me.color }} data-obj={'p-' + yo} data-tut="yo">
        <Retrato p={me} tam={120} />
        {fxDe(yo)}
        <div className="cr-yo-info">
          <div className="cr-nombre-j">{me.nombre} <small>{personaje(me.personaje).nombre}</small></div>
          <button className="cr-destino" data-tut="destino" disabled={!libre || me.destinoUsado} onClick={() => hacer({ t: 'destino' })}
            title={`${personaje(me.personaje).destino.nombre}: ${textoEf(personaje(me.personaje).destino.ef)}`}>
            ★ {me.destinoUsado ? 'Destino usado' : `Destino: ${personaje(me.personaje).destino.nombre}`}
          </button>
        </div>
        <div className="cr-vida grande"><i>♥</i><b>{me.vida}</b>{miVida.nodos}</div>
      </section>

      {/* Tu mano */}
      <section className="cr-mano" aria-label={`Tu mano: ${n} cartas`} data-tut="mano">
        {me.mano.map((c, i) => (
          <div key={c.uid} className="cr-mano-carta" style={{ marginLeft: i && n > 6 ? -Math.min(90, (n - 6) * 28) : undefined, zIndex: i,
            ['--rot' as string]: `${(i - (n - 1) / 2) * 3.2}deg`, ['--dy' as string]: `${Math.pow(Math.abs(i - (n - 1) / 2), 2) * 3.5}px` }}>
            <Carta id={c.id} w={150} onClick={() => (libre ? hacer({ t: 'jugar', uid: c.uid }) : undefined)} className={libre ? 'jugable' : ''} />
          </div>
        ))}
      </section>

      <section className="cr-pilas" data-tut="pilas">
        <div className="cr-pila" title="Tu mazo"><div className="cr-dorso" style={{ backgroundImage: `url(${IMG('cartas/dorso-camino')}), var(--mola)` }} /><b>{nMazo(me)}</b><small>Mazo</small></div>
        <div className="cr-pila clic" title="Ver todas las cartas de tu descarte" onClick={() => setPila(me)} role="button">{me.descarte.length ? <Carta id={me.descarte[me.descarte.length - 1].id} w={104} compacta /> : <div className="cr-pila-vacia" />}<b>{me.descarte.length}</b><small>Descarte · ver</small></div>
      </section>

      <section className="cr-recursos" data-tut="recursos">
        <div className="cr-contador oro"><Ico id="oro" className="cr-cont-ico" /><b>{t.oro}</b><small>oro</small>{s.current === yo && oro.nodos}</div>
        <div className={`cr-contador combate ${libre && t.combate > 0 ? 'arrastrable' : ''} ${sel.includes(-1) ? 'seleccionada' : ''}`} data-obj="combate" onPointerDown={presionar(-2)}
          onClick={() => { if (arrastro.current || !libre || t.combate <= 0) return; if (suelto > 0) alternar(-1); }} title={libre && t.combate > 0 ? 'Arrastra desde aquí para atacar con todo tu combate' : undefined}>
          <Ico id="combate" className="cr-cont-ico" /><b>{t.combate}</b><small>combate</small>{s.current === yo && comb.nodos}
          {libre && suelto > 0 && <span className={`cr-atk ${sel.includes(-1) ? 'sel' : ''}`}>⚔ {suelto}</span>}
        </div>
        {miTurno ? (
          <div className="cr-botones" data-tut="fin">
            {t.combate > 0 && <button className="btn rojo" disabled={!libre} onClick={() => empezarApuntar(sel, 'clic')}>⚔ {sel.length ? `Atacar con ${poder}` : `Atacar (${t.combate})`}</button>}
            <button className="btn" disabled={!libre || !simples} onClick={() => hacer({ t: 'jugarTodo' })}>Jugar todo</button>
            <button className="btn rojo grande" disabled={!libre} onClick={() => hacer({ t: 'fin' })}>Terminar turno</button>
            {(t.preparar ?? 0) > 0 && <div className="cr-ayuda preparar">↻ Tienes {t.preparar} preparar: toca «Preparar» sobre un campeón usado cuando quieras</div>}
            {t.combate > 0 && <div className="cr-ayuda">{sel.length ? 'Arrastra hacia un rival o un campeón' : 'Toca tus cartas con ⚔ para elegir con cuáles atacar, o arrastra desde el combate'}</div>}
          </div>
        ) : <div className="cr-espera">{me.eliminado ? 'Quedaste fuera: sigue mirando' : `Juega ${actual.nombre}…`}</div>}
      </section>

      {/* Flecha de ataque y proyectiles */}
      <svg className="cr-flechas" viewBox={`0 0 ${W} ${H}`} width={W} height={H}>
        <defs><filter id="crBrillo" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="6" /></filter></defs>
        {apunta && <Flecha de={apunta.de} a={apunta.a} valido={esValido(hover)} n={poder} />}
        {rayos.map(r => <Proyectil key={r.id} r={r} />)}
      </svg>
      {golpes.map(g => <div key={g.id} className="cr-fx-pos libre" style={{ left: g.p.x, top: g.p.y }}><Fx atlas="impactos" fila={g.fila} alto={240} onFin={() => setGolpes(l => l.filter(x => x.id !== g.id))} /></div>)}
      {apunta && <div className="cr-apunta-aviso">{apunta.modo === 'clic' ? 'Toca un rival o un campeón para atacarlo · toca fuera para cancelar' : 'Suelta sobre un rival o un campeón'}</div>}

      {pnd && pnd.player === yo && (() => {
        const conCarta = pnd.options.filter(o => o.cartaId);
        const otras = pnd.options.filter(o => !o.cartaId && o.id !== 'no');
        const salida = pnd.options.find(o => o.id === 'no');
        return (
          <div className="cr-decision" role="dialog" aria-label={pnd.title}>
            <div className={`cr-decision-caja ${conCarta.length ? 'con-cartas' : ''}`}>
              <h2>{pnd.title}</h2>
              {pnd.text && <p className="cr-dec-texto">{pnd.text}</p>}
              {conCarta.length > 0 && (
                <div className="cr-dec-cartas">
                  {conCarta.map((o, k) => {
                    const trig = !!carta(o.cartaId!)?.alDescartar && (pnd.kind === 'descartar' || pnd.kind === 'cicla');
                    return (
                      <button key={o.id} className={`cr-dec-carta ${trig ? 'trig' : ''}`} style={{ ['--k' as string]: k }} onClick={() => hacer({ t: 'choose', id: o.id })}>
                        <Carta id={o.cartaId!} w={168} />
                        {trig && <span className="cr-dec-trig"><Ico id="al-descartar" /> Se activa al descartarla</span>}
                        {o.detail && !trig && <small>{o.detail}</small>}
                      </button>
                    );
                  })}
                </div>
              )}
              {otras.length > 0 && (
                <div className="cr-opciones">
                  {otras.map(o => (
                    <button key={o.id} className="cr-opcion" onClick={() => hacer({ t: 'choose', id: o.id })}>
                      {o.img ? <img src={IMG(o.img)} alt="" /> : null}
                      <span><b>{o.label}</b>{o.detail && <small>{o.detail}</small>}</span>
                    </button>
                  ))}
                </div>
              )}
              {salida && <button className="cr-dec-salida" onClick={() => hacer({ t: 'choose', id: 'no' })}>{salida.label}</button>}
            </div>
          </div>
        );
      })()}
      {pnd && pnd.player !== yo && <div className="cr-decide-otro">{s.players[pnd.player].nombre}: {pnd.title}</div>}

      {pila && (() => {
        const q = s.players[pila.id];
        const grupos: { id: string; n: number }[] = [];
        [...q.descarte].reverse().forEach(c => { const g = grupos.find(x => x.id === c.id); if (g) g.n++; else grupos.push({ id: c.id, n: 1 }); });
        return (
          <div className="cr-visor" onClick={() => setPila(null)}>
            <div className="cr-visor-caja" onClick={e => e.stopPropagation()} style={{ ['--c' as string]: q.color }}>
              <div className="cr-visor-cab">
                <Ico id="descarte" className="cr-visor-ico" />
                <div><h2>{q.id === yo ? 'Tu descarte' : `Descarte de ${q.nombre}`}</h2>
                  <p>{q.descarte.length} carta{q.descarte.length === 1 ? '' : 's'} · las más recientes primero · vuelven a tu mazo cuando se acaba</p></div>
                <button className="cr-visor-x" onClick={() => setPila(null)} aria-label="Cerrar">✕</button>
              </div>
              {grupos.length ? (
                <div className="cr-visor-grid">
                  {grupos.map(g => (
                    <div key={g.id} className="cr-visor-carta">
                      <Carta id={g.id} w={170} />
                      {g.n > 1 && <span className="cr-visor-n">×{g.n}</span>}
                    </div>
                  ))}
                </div>
              ) : <p className="cr-visor-vacio">Todavía no hay cartas en el descarte.</p>}
            </div>
          </div>
        );
      })()}

      {ver && <div className="cr-zoom" onClick={() => setVer(null)}><Carta id={ver} w={380} /><p>{carta(ver).frase ?? ''}</p></div>}

      {letrero && <div className="cr-letrero" key={letrero + s.current}>{letrero}</div>}

      {tuto && <Tutorial onCerrar={() => setTuto(false)} raiz={mesaRef} />}

      {s.winner !== null && (
        <div className="cr-fin">
          <div className="cr-fin-caja">
            <Img src={personaje(s.players[s.winner].personaje).img} temporal={personaje(s.players[s.winner].personaje).temporal} />
            <h1>{s.winner === yo ? '¡Ganaste el Camino Real!' : `¡Gana ${s.players[s.winner].nombre}!`}</h1>
            <p>Último arriero en pie con {s.players[s.winner].vida} de vida, en la ronda {s.turnoN}.</p>
            <button className="btn grande" onClick={onNueva}>Volver al inicio</button>
          </div>
        </div>
      )}
      {sala.soyHost && s.winner === null && s.players.some(q => !q.ia && q.conectado === false && !q.eliminado) && (
        <div className="cr-reemplazo">
          {s.players.filter(q => !q.ia && q.conectado === false && !q.eliminado).map(q => <button key={q.id} className="btn chico" onClick={() => convertirIA(q.id)}>{q.nombre} se desconectó: reemplazar por IA</button>)}
        </div>
      )}
    </div>
  );
}
export { FACCIONES };
