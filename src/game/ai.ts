// IA de Camino Real: juega todo, usa campeones, compra lo mejor que pueda pagar y ataca con cabeza.
import { AGUARDIENTE, CartaDef, costoPara, Faccion } from './data';
import { Action, def, GameState, Player, rivales, tieneGuardia, valorCarta } from './engine';

/** Qué tanto quiere la IA una carta del mercado (más alto = mejor). */
function deseo(s: GameState, p: Player, d: CartaDef) {
  let v = d.costo * 1.6 + (d.tipo === 'campeon' ? 1.5 + (d.defensa ?? 0) * 0.25 : 0) + (d.guardia ? 0.8 : 0);
  // Prefiere facciones que ya tiene para activar aliados
  const todas = [...p.mazo, ...p.descarte, ...p.mano, ...p.juego, ...p.campeones.map(x => x.c)];
  const mias = todas.filter(c => def(c).faccion === d.faccion).length;
  if (d.faccion) v += Math.min(mias, 6) * 0.45 + (d.faccion === p.personaje ? 0.6 : 0);
  // Al principio vale más el oro; más adelante, el combate
  const oro = d.ef.reduce((a, e) => a + (e.k === 'oro' ? e.n : 0), 0);
  if (s.turnoN <= 4) v += oro * 0.6;
  // Desterrar adelgaza el mazo: útil al comienzo
  if (s.turnoN <= 5 && [...d.ef, ...(d.aliado ?? []), ...(d.sacrificio ?? [])].some(e => e.k === 'desterrar')) v += 1;
  // Disparadores: valen un poco más
  if (d.entrada) v += 0.8; if (d.alDerribar) v += 0.5; if (d.alDescartar) v += 0.4; if (d.alComprar) v += 0.3;
  return v;
}

export function aiAction(s: GameState): Action | null {
  if (s.winner !== null) return null;
  const pnd = s.queue[0];
  if (pnd) {
    const p = s.players[pnd.player];
    if (!p.ia) return null;
    return { t: 'choose', id: elegir(s, p, pnd) };
  }
  const p = s.players[s.current];
  if (!p.ia || p.eliminado) return null;
  const t = s.turn;

  // 1. Jugar cartas: primero campeones y acciones (todas suman)
  if (p.mano.length) {
    // Campeones primero; luego las cartas que piden descartar (así todavía hay cartas flojas en la mano)
    const prio = (c: { id: string; uid: number }) => (def(c).tipo === 'campeon' ? 2 : def(c).ef.some(e => e.k === 'descartar') ? 1 : 0);
    const orden = [...p.mano].sort((a, b) => prio(b) - prio(a));
    return { t: 'jugar', uid: orden[0].uid };
  }
  // 2. Usar campeones
  const libre = p.campeones.find(x => !x.usado);
  if (libre) return { t: 'usar', uid: libre.c.uid };
  // Preparar: el campeón usado más valioso vuelve a estar listo
  if ((t.preparar ?? 0) > 0) {
    const mejor = p.campeones.filter(x => x.usado).sort((a, b) => valorCarta(def(b.c)) - valorCarta(def(a.c)))[0];
    if (mejor) return { t: 'preparar', uid: mejor.c.uid };
  }
  // 3. Destino: cuando conviene (vida baja o para rematar o más adelante en la partida)
  if (!p.destinoUsado && (p.vida <= 22 || s.turnoN >= 9 || rivales(s, p.id).some(q => q.vida <= 8))) return { t: 'destino' };
  // 4. Sacrificar: aguardiente y similares si da combate útil o al final
  const sac = p.juego.find(c => def(c).sacrificio && (def(c).sacrificio!.some(e => e.k === 'combate') ? t.combate > 0 || rivales(s, p.id).some(q => q.vida <= 6) : s.turnoN >= 6));
  if (sac && (def(sac).id !== 'aguardiente' || s.turnoN >= 5)) return { t: 'sacrificar', uid: sac.uid };
  // 5. Comprar
  if (t.oro > 0) {
    let mejor = -1, mv = 0;
    s.mercado.forEach((c, i) => { if (c && costoPara(def(c), p.personaje, t.descuento) <= t.oro) { const v = deseo(s, p, def(c)); if (v > mv) { mv = v; mejor = i; } } });
    if (mejor >= 0) return { t: 'comprar', slot: mejor };
    if (t.oro >= AGUARDIENTE.costo && s.aguardientes > 0 && s.turnoN <= 8) return { t: 'comprarAguardiente' };
  }
  // 6. Atacar
  if (t.combate > 0) {
    const rs = rivales(s, p.id);
    // Rematar a quien se pueda
    const remate = rs.find(q => !tieneGuardia(q) && q.vida <= t.combate);
    if (remate) return { t: 'atacar', objetivo: remate.id };
    // Derribar guardias que estorban, o campeones que valen la pena
    for (const q of [...rs].sort((a, b) => a.vida - b.vida)) {
      const guard = q.campeones.filter(x => def(x.c).guardia && def(x.c).defensa! <= t.combate).sort((a, b) => def(b.c).defensa! - def(a.c).defensa!)[0];
      if (guard) return { t: 'derribarCampeon', uid: guard.c.uid };
    }
    const objetivo = rs.filter(q => !tieneGuardia(q)).sort((a, b) => puntaje(b) - puntaje(a))[0];
    if (objetivo) {
      // Si tiene un campeón valioso barato de derribar, primero ese
      const camp = objetivo.campeones.filter(x => def(x.c).defensa! <= t.combate && def(x.c).defensa! <= 4 && valorCarta(def(x.c)) >= 8)[0];
      if (camp && t.combate - def(camp.c).defensa! >= 0 && objetivo.vida > t.combate) return { t: 'derribarCampeon', uid: camp.c.uid };
      return { t: 'atacar', objetivo: objetivo.id };
    }
  }
  return { t: 'fin' };
}

/** A quién atacar: al que va ganando (más vida y campeones); si alguien está casi fuera, a rematarlo. */
function puntaje(q: Player) { return q.vida * 0.25 + q.campeones.length * 2.5 + (q.vida <= 12 ? 40 : 0) + Math.random() * 8; }

function elegir(s: GameState, p: Player, pnd: NonNullable<GameState['queue'][0]>): string {
  const ops = pnd.options;
  switch (pnd.kind) {
    case 'desterrar': {
      // Destierra pesos y cuchillos (al principio) para adelgazar el mazo
      const malo = ops.find(o => o.id[0] === 'd' && (o.cartaId === 'peso' || o.cartaId === 'cuchillo')) ?? ops.find(o => o.cartaId === 'peso' || o.cartaId === 'cuchillo');
      return malo && s.turnoN <= 10 ? malo.id : 'no';
    }
    case 'descartaRival': return ops.map(o => s.players[Number(o.id)]).sort((a, b) => b.mano.length - a.mano.length || a.vida - b.vida)[0].id.toString();
    case 'derribar': return [...ops].sort((a, b) => (def({ uid: 0, id: b.cartaId! }).defensa ?? 0) - (def({ uid: 0, id: a.cartaId! }).defensa ?? 0))[0].id;
    case 'gratis': {
      const c = ops.filter(o => o.id !== 'no').sort((a, b) => deseo(s, p, def({ uid: 0, id: b.cartaId! })) - deseo(s, p, def({ uid: 0, id: a.cartaId! })))[0];
      return c ? c.id : 'no';
    }
    case 'descartar': {
      const ops2 = ops.filter(o => o.id !== 'no');
      const con = ops2.find(o => def({ uid: 0, id: o.cartaId! }).alDescartar);
      const flojo = ops2.find(o => o.cartaId === 'peso' || o.cartaId === 'cuchillo' || o.cartaId === 'esmeralda');
      return (con ?? flojo)?.id ?? 'no';
    }
    case 'drenar': return ops.map(o => s.players[Number(o.id)]).sort((a, b) => a.vida - b.vida)[0].id.toString();
    case 'opcion': {
      // Vida si está en peligro; si no, combate (o lo que traiga la opción b)
      return p.vida <= 20 ? (ops[0].label.includes('vida') ? 'a' : 'b') : (ops[0].label.includes('combate') ? 'a' : 'b');
    }
    case 'cicla': { const peso = ops.find(o => o.cartaId === 'peso' || o.cartaId === 'cuchillo'); return peso ? peso.id : 'no'; }
    case 'rescatar': return [...ops].sort((a, b) => valorCarta(def({ uid: 0, id: b.cartaId! })) - valorCarta(def({ uid: 0, id: a.cartaId! })))[0].id;
    default: return ops[0].id;
  }
}
export type { Faccion };
