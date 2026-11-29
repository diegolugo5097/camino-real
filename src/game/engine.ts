// Motor de reglas de Camino Real. Función pura: aplicar(estado, acción) → estado nuevo.
// El servidor es la autoridad y usa este mismo motor; el cliente solo dibuja.
import {
  AGUARDIENTE, CharacterId, COLORES, carta, costoPara, CartaDef, Ef, Faccion, INICIALES, MERCADO, PERSONAJES, personaje, textoEf, VIDA_INICIAL,
} from './data';

export interface Carta { uid: number; id: string }
export interface Campeon { c: Carta; usado: boolean }
export interface Player {
  id: number; nombre: string; personaje: CharacterId; color: string; ia: boolean; conectado?: boolean;
  vida: number; mazo: Carta[]; mano: Carta[]; descarte: Carta[];
  juego: Carta[];            // acciones y objetos jugados este turno
  campeones: Campeon[];
  destinoUsado: boolean; eliminado: boolean;
  /** Oro y combate ganados fuera de tu turno (por disparadores): llegan al empezar tu próximo turno. */
  reserva?: { oro: number; combate: number };
  /** Solo en la vista para los demás: cuántas cartas tiene. */
  nMano?: number; nMazo?: number;
}
export interface Opcion { id: string; label: string; detail?: string; img?: string; cartaId?: string }
export interface Pending { kind: string; player: number; title: string; text?: string; options: Opcion[]; restante?: number; ef?: Ef; fuente?: number }
export interface LogLine { t: string; p?: number; n?: number }
export interface Turno { oro: number; combate: number; aliadosHechos: number[]; alTope: boolean; compras: number; descuento?: boolean;
  /** Preparaciones pendientes: el jugador elige cuándo y a cuál campeón usado se las aplica. */
  preparar?: number;
  /** Combate que aportó cada carta (uid) este turno; '0' = combate sin carta (Destino, lo guardado). */
  fuentes?: Record<string, number> }
export interface GameState {
  players: Player[]; current: number; turnoN: number;
  mercado: (Carta | null)[]; camino: Carta[]; caminoCount?: number; aguardientes: number; desterradas: Carta[];
  turn: Turno; queue: Pending[]; log: LogLine[]; logN: number; winner: number | null; paso: number; seed: number;
  anuncio: { titulo: string; texto: string; img?: string } | null;
}
export type Action =
  | { t: 'jugar'; uid: number } | { t: 'jugarTodo' } | { t: 'usar'; uid: number } | { t: 'sacrificar'; uid: number }
  | { t: 'comprar'; slot: number } | { t: 'comprarAguardiente' }
  | { t: 'atacar'; objetivo: number; n?: number; fuentes?: number[] } | { t: 'derribarCampeon'; uid: number; fuentes?: number[] }
  | { t: 'destino' } | { t: 'fin' } | { t: 'choose'; id: string } | { t: 'cerrarAnuncio' }
  | { t: 'preparar'; uid: number };

// ---------------- utilidades ----------------
function rnd(s: GameState) { s.seed = (s.seed * 1103515245 + 12345) & 0x7fffffff; return s.seed / 0x7fffffff; }
function barajar<T>(s: GameState, a: T[]) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd(s) * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
let uidSig = 1;
const nueva = (id: string): Carta => ({ uid: uidSig++, id });
/** Carta que está generando efectos ahora mismo (para saber de dónde sale cada punto de combate). */
let fuente = 0;
function sumarCombate(s: GameState, n: number) {
  if (n <= 0) return;
  s.turn.combate += n; s.turn.fuentes = s.turn.fuentes ?? {};
  s.turn.fuentes[fuente] = (s.turn.fuentes[fuente] ?? 0) + n;
}
/** Combate que tiene disponible una carta (o el combate suelto si uid = 0). */
export const combateDe = (s: GameState, uid: number) => s.turn.fuentes?.[uid] ?? 0;
/** Gasta n de combate: primero de las cartas indicadas (o de cualquiera). */
function gastarCombate(s: GameState, n: number, de?: number[]) {
  s.turn.combate = Math.max(0, s.turn.combate - n);
  const f = s.turn.fuentes = s.turn.fuentes ?? {};
  const orden = de ? de.map(String) : Object.keys(f);
  for (const k of orden) { if (n <= 0) break; const q = Math.min(f[k] ?? 0, n); f[k] = (f[k] ?? 0) - q; n -= q; if (!f[k]) delete f[k]; }
  // Si queda algo (estados viejos sin fuentes), se descuenta del resto
  for (const k of Object.keys(f)) { if (n <= 0) break; const q = Math.min(f[k], n); f[k] -= q; n -= q; if (!f[k]) delete f[k]; }
}
const sumaFuentes = (s: GameState, de: number[]) => [...new Set(de)].reduce((a, u) => a + combateDe(s, u), 0);
function log(s: GameState, t: string, p?: number) { s.logN++; s.log.push({ t, p, n: s.logN }); if (s.log.length > 120) s.log.shift(); }
export const def = (c: Carta): CartaDef => carta(c.id);
export const vivos = (s: GameState) => s.players.filter(p => !p.eliminado);
export const rivales = (s: GameState, i: number) => s.players.filter(p => !p.eliminado && p.id !== i);
export const pendiente = (s: GameState) => s.queue[0] ?? null;
const nombreC = (c: Carta) => def(c).nombre;

function robar(s: GameState, p: Player, n: number) {
  let robadas = 0;
  for (let k = 0; k < n; k++) {
    if (!p.mazo.length) {
      if (!p.descarte.length) break;
      p.mazo = barajar(s, p.descarte); p.descarte = [];
      log(s, `${p.nombre} baraja su descarte: es su nuevo mazo.`, p.id);
    }
    p.mano.push(p.mazo.pop()!); robadas++;
  }
  return robadas;
}

export function crearPartida(jug: { nombre: string; personaje: CharacterId; ia: boolean }[], seed = Date.now() % 2147483647): GameState {
  const s: GameState = {
    players: [], current: 0, turnoN: 1, mercado: [], camino: [], aguardientes: AGUARDIENTE.copias, desterradas: [],
    turn: { oro: 0, combate: 0, aliadosHechos: [], alTope: false, compras: 0, fuentes: {} }, queue: [], log: [], logN: 0, winner: null, paso: 0, seed: seed || 1, anuncio: null,
  };
  s.players = jug.map((j, i) => {
    const h = personaje(j.personaje);
    const mazo = [...Array(7)].map(() => nueva('peso'));
    mazo.push(nueva('esmeralda'), nueva('cuchillo'), nueva(h.propia.id));
    return { id: i, nombre: j.nombre, personaje: j.personaje, color: COLORES[i], ia: j.ia, vida: VIDA_INICIAL, mazo: barajar(s, mazo), mano: [], descarte: [], juego: [], campeones: [], destinoUsado: false, eliminado: false };
  });
  s.camino = barajar(s, MERCADO.flatMap(d => [...Array(d.copias)].map(() => nueva(d.id))));
  for (let i = 0; i < 5; i++) s.mercado.push(s.camino.pop() ?? null);
  // El que empieza roba 3, el segundo 4 y los demás 5 (compensa la ventaja de empezar)
  const orden = barajar(s, s.players.map(p => p.id));
  s.current = orden[0];
  const n = s.players.length;
  for (let k = 0; k < n; k++) {
    const p = s.players[(s.current + k) % n];
    robar(s, p, k === 0 ? 3 : k === 1 && n > 2 ? 4 : 5);
  }
  log(s, `Comienza el Camino Real. Empieza ${s.players[s.current].nombre}.`);
  log(s, `— Turno de ${s.players[s.current].nombre} —`, s.current);
  return s;
}

// ---------------- efectos ----------------
function faccionesEnJuego(p: Player): Faccion[] {
  return [...p.juego.map(c => def(c).faccion), ...p.campeones.map(x => def(x.c).faccion)].filter(Boolean) as Faccion[];
}
/** Aliados: si hay otra carta de la misma facción en juego, se activa la habilidad de aliado (una vez por turno). */
function revisarAliados(s: GameState, p: Player) {
  let cambio = true;
  while (cambio) {
    cambio = false;
    const f = faccionesEnJuego(p);
    for (const c of [...p.juego, ...p.campeones.map(x => x.c)]) {
      const d = def(c);
      if (!d.aliado || !d.faccion || s.turn.aliadosHechos.includes(c.uid)) continue;
      if (f.filter(x => x === d.faccion).length >= 2) {
        s.turn.aliadosHechos.push(c.uid); fuente = c.uid;
        log(s, `Aliado (${nombreC(c)}): ${textoEf(d.aliado)}.`, p.id);
        aplicarEfectos(s, p, d.aliado);
        cambio = true;
      }
    }
  }
}

function aplicarEfectos(s: GameState, p: Player, efs: Ef[]) {
  for (const e of efs) { const n = s.queue.length; aplicarEf(s, p, e); for (let i = n; i < s.queue.length; i++) s.queue[i].fuente ??= fuente; }
}

function cartaMasFloja(p: Player): number {
  // Para descartes automáticos: la carta que menos le duele perder
  let mejor = -1, valor = 1e9;
  p.mano.forEach((c, i) => { const v = valorCarta(def(c)) - (def(c).alDescartar ? 7 : 0); if (v < valor) { valor = v; mejor = i; } });
  return mejor;
}
export function valorCarta(d: CartaDef) { return d.costo * 2 + (d.tipo === 'campeon' ? 2 : 0) + (d.id === 'peso' ? -1 : 0); }

function descartarDe(s: GameState, q: Player) {
  const i = cartaMasFloja(q);
  if (i < 0) return;
  descartarCarta(s, q, i);
}
/** Saca una carta de la mano al descarte y activa su efecto «al descartarla», si tiene. */
function descartarCarta(s: GameState, q: Player, i: number, texto?: string) {
  const [c] = q.mano.splice(i, 1); q.descarte.push(c);
  log(s, texto ?? `${q.nombre} descarta ${nombreC(c)}.`, q.id);
  const d = def(c);
  if (d.alDescartar) { log(s, `Al descartarla (${d.nombre}): ${textoEf(d.alDescartar)}.`, q.id); aplicarEfectos(s, q, d.alDescartar); }
}
/** Derriba un campeón: va al descarte de su dueño y se activa su última voluntad. */
function derribo(s: GameState, p: Player, q: Player, k: number) {
  const [x] = q.campeones.splice(k, 1); q.descarte.push(x.c);
  const d = def(x.c);
  log(s, `${p.nombre} derriba a ${d.nombre} de ${q.nombre}.`, p.id);
  if (d.alDerribar) { log(s, `Al caer (${d.nombre}): ${textoEf(d.alDerribar)}.`, q.id); aplicarEfectos(s, q, d.alDerribar); }
}

function aplicarEf(s: GameState, p: Player, e: Ef) {
  switch (e.k) {
    case 'oro': if (p.id === s.current) s.turn.oro += e.n; else guardar(s, p, 'oro', e.n); break;
    case 'combate': if (p.id === s.current) sumarCombate(s, e.n); else guardar(s, p, 'combate', e.n); break;
    case 'vida': p.vida += e.n; log(s, `${p.nombre} gana ${e.n} de vida.`, p.id); break;
    case 'vidaXCampeon': { const n = e.n * p.campeones.length; if (n) { p.vida += n; log(s, `${p.nombre} gana ${n} de vida.`, p.id); } break; }
    case 'combateXCampeon': if (p.id === s.current) sumarCombate(s, e.n * p.campeones.length); break;
    case 'robar': robar(s, p, e.n); break;
    case 'cadaRival': for (const q of rivales(s, p.id)) danar(s, p, q, e.n); break;
    case 'todosDescartan': for (const q of rivales(s, p.id)) descartarDe(s, q); break;
    case 'descartaRival': {
      const rs = rivales(s, p.id).filter(q => q.mano.length);
      if (rs.length === 1) descartarDe(s, rs[0]);
      else if (rs.length > 1) s.queue.push({ kind: 'descartaRival', player: p.id, title: '¿Qué rival descarta 1 carta?', options: rs.map(q => ({ id: String(q.id), label: q.nombre, detail: `${q.mano.length} cartas en la mano`, img: personaje(q.personaje).img })) });
      break;
    }
    case 'desterrar': pedirDesterrar(s, p, e.n, e.de); break;
    case 'derribar': {
      const ops = rivales(s, p.id).flatMap(q => q.campeones.map(x => ({ id: String(x.c.uid), label: nombreC(x.c), detail: `de ${q.nombre} · defensa ${def(x.c).defensa}`, img: def(x.c).img, cartaId: x.c.id })));
      if (ops.length) s.queue.push({ kind: 'derribar', player: p.id, title: 'Derriba un campeón rival', options: ops });
      break;
    }
    case 'preparar':
      // Queda pendiente: el jugador elige cuál campeón usado preparar y cuándo, durante su turno
      if (p.id === s.current) { s.turn.preparar = (s.turn.preparar ?? 0) + 1; log(s, `${p.nombre} puede preparar un campeón este turno (elige cuál y cuándo).`, p.id); }
      break;
    case 'alTope': s.turn.alTope = true; break;
    case 'gratis': {
      const ops = s.mercado.map((c, i) => ({ c, i })).filter(x => x.c && def(x.c).costo <= e.max).map(x => ({ id: String(x.i), label: nombreC(x.c!), detail: `costo ${def(x.c!).costo}`, img: def(x.c!).img, cartaId: x.c!.id }));
      if (ops.length) s.queue.push({ kind: 'gratis', player: p.id, title: `Toma gratis una carta de costo ${e.max} o menos`, options: [...ops, { id: 'no', label: 'No tomar nada' }] });
      break;
    }
    case 'cicla': if (p.mano.length) s.queue.push({ kind: 'cicla', player: p.id, title: '¿Descartas 1 carta para robar 1?', options: [...p.mano.map(c => ({ id: String(c.uid), label: nombreC(c), img: def(c).img, cartaId: c.id })), { id: 'no', label: 'No, me quedo así' }] }); break;
    case 'rescatar': if (p.descarte.length) s.queue.push({ kind: 'rescatar', player: p.id, title: 'Pon en tu mano una carta de tu descarte', options: dedup(p.descarte).map(c => ({ id: String(c.uid), label: nombreC(c), img: def(c).img, cartaId: c.id })) }); break;
    case 'opcion': s.queue.push({ kind: 'opcion', player: p.id, title: 'Elige un efecto', options: [{ id: 'a', label: textoEf(e.a) }, { id: 'b', label: textoEf(e.b) }], ef: e }); break;
    case 'descartar':
      if (p.mano.length) s.queue.push({ kind: 'descartar', player: p.id, title: `¿Descartas 1 carta para ganar ${textoEf(e.luego)}?`, text: 'Si la carta tiene efecto «al descartarla», también se activa.', options: [...p.mano.map(c => ({ id: String(c.uid), label: nombreC(c), detail: def(c).alDescartar ? `Al descartarla: ${textoEf(def(c).alDescartar!)}` : undefined, img: def(c).img, cartaId: c.id })), { id: 'no', label: 'No descartar' }], ef: e });
      break;
    case 'drenar': {
      const rs = rivales(s, p.id);
      if (rs.length === 1) drenar(s, p, rs[0], e.n);
      else if (rs.length > 1) s.queue.push({ kind: 'drenar', player: p.id, title: `¿A quién le quitas ${e.n} de vida?`, text: `Tú ganas ${e.n} de vida.`, options: rs.map(q => ({ id: String(q.id), label: q.nombre, detail: `${q.vida} de vida`, img: personaje(q.personaje).img })), ef: e });
      break;
    }
  }
}
function guardar(s: GameState, p: Player, k: 'oro' | 'combate', n: number) {
  p.reserva = p.reserva ?? { oro: 0, combate: 0 };
  p.reserva[k] += n;
  log(s, `${p.nombre} guarda ${n} de ${k} para su próximo turno.`, p.id);
}
function drenar(s: GameState, p: Player, q: Player, n: number) {
  danar(s, p, q, n);
  p.vida += n; log(s, `${p.nombre} gana ${n} de vida.`, p.id);
}
/** Una opción por cada carta distinta (para no llenar la lista de pesos repetidos). */
function dedup(l: Carta[]) { const vistos = new Set<string>(); return l.filter(c => (vistos.has(c.id) ? false : (vistos.add(c.id), true))); }

function pedirDesterrar(s: GameState, p: Player, n: number, de: 'mano' | 'descarte' | 'ambos') {
  const ops: Opcion[] = [];
  if (de !== 'descarte') dedup(p.mano).forEach(c => ops.push({ id: 'm' + c.uid, label: nombreC(c), detail: 'de tu mano', img: def(c).img, cartaId: c.id }));
  if (de !== 'mano') dedup(p.descarte).forEach(c => ops.push({ id: 'd' + c.uid, label: nombreC(c), detail: 'de tu descarte', img: def(c).img, cartaId: c.id }));
  if (!ops.length) return;
  s.queue.push({ kind: 'desterrar', player: p.id, title: n > 1 ? `Destierra hasta ${n} cartas (quedan fuera del juego)` : 'Destierra 1 carta (queda fuera del juego)', options: [...ops, { id: 'no', label: 'No desterrar' }], restante: n, ef: { k: 'desterrar', n, de } });
}

function danar(s: GameState, de: Player, q: Player, n: number) {
  if (n <= 0 || q.eliminado) return;
  q.vida -= n;
  log(s, `${de.nombre} le quita ${n} de vida a ${q.nombre}.`, de.id);
  if (q.vida <= 0) eliminar(s, q);
}
function eliminar(s: GameState, q: Player) {
  q.vida = 0; q.eliminado = true;
  q.campeones = []; q.mano = []; q.juego = [];
  log(s, `¡${q.nombre} queda fuera del Camino Real!`, q.id);
  const v = vivos(s);
  if (v.length === 1) { s.winner = v[0].id; s.queue = []; log(s, `¡${v[0].nombre} gana la partida!`, v[0].id); s.anuncio = { titulo: '¡Fin del camino!', texto: `${v[0].nombre} es el último arriero en pie.`, img: personaje(v[0].personaje).img }; }
}

export function tieneGuardia(q: Player) { return q.campeones.some(x => def(x.c).guardia); }

// ---------------- acciones ----------------
export function aplicar(prev: GameState, a: Action): GameState {
  if (a.t === 'cerrarAnuncio') { if (!prev.anuncio) return prev; const s = structuredClone(prev); s.anuncio = null; return s; }
  if (prev.winner !== null) return prev;
  const s = structuredClone(prev);
  const p = s.players[s.current];
  const pnd = s.queue[0];
  if (pnd) {
    if (a.t !== 'choose' || !pnd.options.some(o => o.id === a.id)) return prev;
    resolver(s, pnd, a.id);
  } else {
    if (a.t === 'choose') return prev;
    if (!accion(s, p, a)) return prev;
  }
  s.paso++;
  return s;
}

function jugarCarta(s: GameState, p: Player, uid: number) {
  const i = p.mano.findIndex(c => c.uid === uid); if (i < 0) return false;
  const [c] = p.mano.splice(i, 1);
  const d = def(c); fuente = c.uid;
  if (d.tipo === 'campeon') {
    p.campeones.push({ c, usado: false }); log(s, `${p.nombre} pone en juego a ${d.nombre} (defensa ${d.defensa}${d.guardia ? ', guardia' : ''}).`, p.id);
    if (d.entrada) { fuente = c.uid; log(s, `Al entrar (${d.nombre}): ${textoEf(d.entrada)}.`, p.id); aplicarEfectos(s, p, d.entrada); }
  }
  else { p.juego.push(c); log(s, `${p.nombre} juega ${d.nombre}.`, p.id); aplicarEfectos(s, p, d.ef); }
  revisarAliados(s, p);
  return true;
}

function accion(s: GameState, p: Player, a: Action): boolean {
  switch (a.t) {
    case 'jugar': return jugarCarta(s, p, a.uid);
    case 'jugarTodo': {
      // Juega primero las cartas sin decisiones (oro, combate, vida) para no interrumpir
      const simples = p.mano.filter(c => { const d = def(c); return d.tipo !== 'campeon' && d.ef.every(e => ['oro', 'combate', 'vida'].includes(e.k)); });
      if (!simples.length) return false;
      for (const c of simples) { jugarCarta(s, p, c.uid); if (s.queue.length) break; }
      return true;
    }
    case 'preparar': {
      const x = p.campeones.find(y => y.c.uid === a.uid);
      if (!x || !x.usado || !(s.turn.preparar! > 0)) return false;
      x.usado = false; s.turn.preparar!--;
      log(s, `${p.nombre} prepara a ${nombreC(x.c)}: lo puede usar otra vez.`, p.id);
      return true;
    }
    case 'usar': {
      const x = p.campeones.find(y => y.c.uid === a.uid); if (!x || x.usado) return false;
      x.usado = true; fuente = x.c.uid;
      log(s, `${p.nombre} usa a ${nombreC(x.c)}: ${textoEf(def(x.c).ef)}.`, p.id);
      aplicarEfectos(s, p, def(x.c).ef);
      revisarAliados(s, p);
      return true;
    }
    case 'sacrificar': {
      const i = p.juego.findIndex(c => c.uid === a.uid); if (i < 0) return false;
      const d = def(p.juego[i]); if (!d.sacrificio) return false;
      const [c] = p.juego.splice(i, 1); fuente = c.uid;
      if (c.id !== 'aguardiente') s.desterradas.push(c); else s.aguardientes++;
      log(s, `${p.nombre} sacrifica ${d.nombre}: ${textoEf(d.sacrificio)}.`, p.id);
      aplicarEfectos(s, p, d.sacrificio);
      return true;
    }
    case 'comprar': {
      const c = s.mercado[a.slot]; if (!c) return false;
      const d = def(c); const k = costoPara(d, p.personaje, s.turn.descuento); if (s.turn.oro < k) return false;
      s.turn.oro -= k; s.mercado[a.slot] = s.camino.pop() ?? null;
      const conDescuento = k < d.costo; if (conDescuento) s.turn.descuento = true;
      if (conDescuento) log(s, `Descuento de región: ${d.nombre} le cuesta ${k} oro.`, p.id);
      recibir(s, p, c, 'compra');
      return true;
    }
    case 'comprarAguardiente': {
      if (s.aguardientes <= 0 || s.turn.oro < AGUARDIENTE.costo) return false;
      s.turn.oro -= AGUARDIENTE.costo; s.aguardientes--;
      recibir(s, p, nueva('aguardiente'), 'compra');
      return true;
    }
    case 'atacar': {
      const q = s.players[a.objetivo]; if (!q || q.eliminado || q.id === p.id || s.turn.combate <= 0) return false;
      if (tieneGuardia(q)) return false;
      const disp = a.fuentes?.length ? sumaFuentes(s, a.fuentes) : s.turn.combate;
      if (disp <= 0) return false;
      const n = Math.max(1, Math.min(disp, a.n ?? disp));
      gastarCombate(s, n, a.fuentes);
      danar(s, p, q, n);
      return true;
    }
    case 'derribarCampeon': {
      for (const q of rivales(s, p.id)) {
        const k = q.campeones.findIndex(x => x.c.uid === a.uid); if (k < 0) continue;
        const d = def(q.campeones[k].c);
        const disp = a.fuentes?.length ? sumaFuentes(s, a.fuentes) : s.turn.combate;
        if (disp < d.defensa! || (!d.guardia && tieneGuardia(q))) return false;
        gastarCombate(s, d.defensa!, a.fuentes);
        derribo(s, p, q, k);
        return true;
      }
      return false;
    }
    case 'destino': {
      if (p.destinoUsado) return false;
      p.destinoUsado = true; fuente = 0;
      const h = personaje(p.personaje);
      log(s, `${p.nombre} usa su Destino «${h.destino.nombre}»: ${textoEf(h.destino.ef)}.`, p.id);
      aplicarEfectos(s, p, h.destino.ef);
      return true;
    }
    case 'fin': finTurno(s, p); return true;
  }
  return false;
}

function recibir(s: GameState, p: Player, c: Carta, como: 'compra' | 'gratis') {
  const d = def(c);
  if (s.turn.alTope) { p.mazo.push(c); s.turn.alTope = false; log(s, `${p.nombre} ${como === 'compra' ? 'compra' : 'toma gratis'} ${d.nombre} y la pone encima de su mazo.`, p.id); }
  else { p.descarte.push(c); log(s, `${p.nombre} ${como === 'compra' ? `compra ${d.nombre}` : `toma gratis ${d.nombre}`}.`, p.id); }
  s.turn.compras++;
  if (d.alComprar) { log(s, `Al comprarla (${d.nombre}): ${textoEf(d.alComprar)}.`, p.id); aplicarEfectos(s, p, d.alComprar); }
}

function resolver(s: GameState, pnd: Pending, id: string) {
  const p = s.players[pnd.player];
  s.queue.shift(); fuente = pnd.fuente ?? 0;
  switch (pnd.kind) {
    case 'descartaRival': descartarDe(s, s.players[Number(id)]); break;
    case 'derribar': {
      for (const q of rivales(s, p.id)) {
        const k = q.campeones.findIndex(x => String(x.c.uid) === id);
        if (k >= 0) derribo(s, p, q, k);
      }
      break;
    }
    case 'preparar': { const x = p.campeones.find(y => String(y.c.uid) === id); if (x) { x.usado = false; log(s, `${p.nombre} prepara a ${nombreC(x.c)}.`, p.id); } break; }
    case 'gratis': if (id !== 'no') { const k = Number(id); const c = s.mercado[k]; if (c) { s.mercado[k] = s.camino.pop() ?? null; recibir(s, p, c, 'gratis'); } } break;
    case 'cicla': if (id !== 'no') { const i = p.mano.findIndex(c => String(c.uid) === id); if (i >= 0) { descartarCarta(s, p, i, `${p.nombre} cambia ${nombreC(p.mano[i])} por una carta nueva.`); robar(s, p, 1); } } break;
    case 'descartar': if (id !== 'no') { const i = p.mano.findIndex(c => String(c.uid) === id); if (i >= 0) { descartarCarta(s, p, i); aplicarEfectos(s, p, (pnd.ef as Extract<Ef, { k: 'descartar' }>).luego); } } break;
    case 'drenar': drenar(s, p, s.players[Number(id)], (pnd.ef as Extract<Ef, { k: 'drenar' }>).n); break;
    case 'rescatar': { const i = p.descarte.findIndex(c => String(c.uid) === id); if (i >= 0) { const [c] = p.descarte.splice(i, 1); p.mano.push(c); log(s, `${p.nombre} recupera ${nombreC(c)} de su descarte.`, p.id); } break; }
    case 'opcion': { const e = pnd.ef as Extract<Ef, { k: 'opcion' }>; aplicarEfectos(s, p, id === 'a' ? e.a : e.b); break; }
    case 'desterrar': {
      if (id === 'no') break;
      const lista = id[0] === 'm' ? p.mano : p.descarte;
      const i = lista.findIndex(c => String(c.uid) === id.slice(1));
      if (i >= 0) { const [c] = lista.splice(i, 1); s.desterradas.push(c); log(s, `${p.nombre} destierra ${nombreC(c)}.`, p.id); }
      const e = pnd.ef as Extract<Ef, { k: 'desterrar' }>;
      if ((pnd.restante ?? 1) > 1) {
        const antes = s.queue.splice(0);
        pedirDesterrar(s, p, (pnd.restante ?? 1) - 1, e.de);
        if (s.queue[0]) s.queue[0].restante = (pnd.restante ?? 1) - 1;
        s.queue.push(...antes);
      }
      break;
    }
  }
  revisarAliados(s, s.players[s.current]);
}

function finTurno(s: GameState, p: Player) {
  p.descarte.push(...p.juego, ...p.mano); p.juego = []; p.mano = [];
  for (const x of p.campeones) x.usado = false;
  robar(s, p, 5);
  if (s.turn.combate > 0 || s.turn.oro > 0) log(s, `${p.nombre} termina su turno.`, p.id);
  s.turn = { oro: 0, combate: 0, aliadosHechos: [], alTope: false, compras: 0, fuentes: {} };
  const n = s.players.length;
  let k = s.current;
  do { k = (k + 1) % n; } while (s.players[k].eliminado);
  if (k <= s.current) s.turnoN++;
  s.current = k;
  log(s, `— Turno de ${s.players[k].nombre} —`, k);
  const r = s.players[k].reserva;
  if (r && (r.oro || r.combate)) {
    s.turn.oro += r.oro; fuente = 0; sumarCombate(s, r.combate);
    log(s, `${s.players[k].nombre} recibe lo guardado: ${[r.oro && `+${r.oro} oro`, r.combate && `+${r.combate} combate`].filter(Boolean).join(' y ')}.`, k);
    s.players[k].reserva = undefined;
  }
  // El camino se hace largo: desde la ronda 25, cada turno cuesta vida (evita partidas eternas)
  if (s.turnoN > 25) { const q = s.players[k]; const n = s.turnoN - 25; q.vida -= n; log(s, `El camino se hace largo: ${q.nombre} pierde ${n} de vida.`, k); if (q.vida <= 0) { eliminar(s, q); if (s.winner === null) finTurno(s, q); } }
}

// ---------------- vista para cada jugador (oculta manos y mazos ajenos) ----------------
export function vistaPara(s: GameState, yo: number | null): GameState {
  const v = structuredClone(s);
  v.caminoCount = v.camino.length; v.camino = [];
  v.players.forEach(p => {
    p.nMazo = p.mazo.length; p.mazo = [];
    if (p.id !== yo) { p.nMano = p.mano.length; p.mano = []; }
  });
  v.queue = v.queue.map(q => (q.player === yo ? q : { ...q, options: q.options.map(o => ({ id: o.id, label: o.label })) }));
  return v;
}
export const restaurar = (s: GameState) => s;
export const nMano = (p: Player) => p.nMano ?? p.mano.length;
export const nMazo = (p: Player) => p.nMazo ?? p.mazo.length;
/** Combate y oro disponibles (para la interfaz). */
export const turno = (s: GameState) => s.turn;
export const heroe = (p: Player) => PERSONAJES.find(h => h.id === p.personaje)!;
export const INICIAL_IDS = INICIALES.map(c => c.id);
