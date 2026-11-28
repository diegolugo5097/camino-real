// Simula partidas entre IAs para probar reglas y balance: npm run simular 500
import { crearPartida, aplicar, GameState } from '../src/game/engine';
import { aiAction } from '../src/game/ai';
import { PERSONAJES, CharacterId, MERCADO, carta } from '../src/game/data';

const N = Number(process.argv[2] ?? 300);
const gan: Record<string, number> = {}, jug: Record<string, number> = {}, esp: Record<string, number> = {};
const compras: Record<string, number> = {}, comprasGan: Record<string, number> = {};
let turnos = 0, atascos = 0, rechazos = 0;
const largos: number[] = [];
for (let g = 0; g < N; g++) {
  const n = 2 + (g % 3);
  const ids = [...PERSONAJES.map(p => p.id)].sort(() => Math.random() - 0.5).slice(0, n) as CharacterId[];
  let s: GameState = crearPartida(ids.map((id, i) => ({ nombre: 'IA' + i, personaje: id, ia: true })), 1000 + g + Number(process.env.OFF ?? 0));
  let pasos = 0;
  while (s.winner === null && pasos < 20000) {
    const a = aiAction(s); if (!a) { atascos++; break; }
    const ns = aplicar(s, a); if (ns === s) { rechazos++; console.log('rechazada', JSON.stringify(a), s.queue[0]?.kind); break; }
    s = ns; pasos++;
  }
  if (s.winner === null) { atascos++; continue; }
  turnos += s.turnoN; largos.push(s.turnoN);
  ids.forEach(id => { jug[id] = (jug[id] ?? 0) + 1; esp[id] = (esp[id] ?? 0) + 1 / n; });
  gan[s.players[s.winner].personaje] = (gan[s.players[s.winner].personaje] ?? 0) + 1;
  for (const l of s.log) { const m = l.t.match(/compra (.+?)( y la|\.$)/); if (m) { compras[m[1]] = (compras[m[1]] ?? 0) + 1; if (l.p === s.winner) comprasGan[m[1]] = (comprasGan[m[1]] ?? 0) + 1; } }
}
largos.sort((a, b) => a - b);
console.log(`Partidas ${N} · atascadas ${atascos} · rechazos ${rechazos} · rondas mediana ${largos[largos.length >> 1]} (min ${largos[0]}, max ${largos[largos.length - 1]})`);
console.log('Índice de victorias por héroe (1.00 = justo):');
for (const p of PERSONAJES) console.log(`  ${p.id.padEnd(12)} ${((gan[p.id] ?? 0) / (esp[p.id] || 1)).toFixed(2)}`);
const fac: Record<string, [number, number]> = {};
for (const d of MERCADO) { const f = d.faccion!; fac[f] ??= [0, 0]; fac[f][0] += compras[d.nombre] ?? 0; fac[f][1] += comprasGan[d.nombre] ?? 0; }
console.log('Compras por facción (total / del ganador):', Object.entries(fac).map(([f, [a, b]]) => `${f} ${a}/${b} (${(b / a).toFixed(2)})`).join(' · '));
void carta;
