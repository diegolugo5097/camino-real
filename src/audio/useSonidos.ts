import { useEffect, useRef } from 'react';
import { GameState } from '../game/engine';
import { sonido } from './sonido';

/** Sonido según cada línea nueva de la crónica (los nombres son los archivos de public/sonidos/). */
function efectoDeLog(t: string): string | null {
  if (t.includes('gana la partida')) return 'victoria';
  if (t.startsWith('— Turno')) return 'turno';
  if (t.includes('queda fuera')) return 'eliminado';
  if (t.includes(' le quita ')) return 'golpe';
  if (t.includes(' derriba ')) return 'derribar';
  if (t.includes(' Destino ')) return 'destino';
  if (t.startsWith('Aliado')) return 'aliado';
  if (t.includes(' pone en juego ')) return 'campeon';
  if (t.includes(' sacrifica ') || t.includes(' destierra ')) return 'desterrar';
  if (/ (compra|toma gratis)/.test(t)) return 'comprar';
  if (t.includes(' baraja su descarte')) return 'barajar';
  if (t.includes(' descarta ')) return 'descartar';
  if (t.includes(' de vida.') && t.includes(' gana ')) return 'curar';
  if (t.includes(' usa a ') || t.includes(' prepara a ')) return 'usar';
  if (t.includes(' juega ')) return 'carta';
  return null;
}

export function useSonidos(s: GameState | null, musica = true, region?: string) {
  const ultimo = useRef<number>(-1);
  useEffect(() => {
    if (!s) { if (musica) sonido.setAmbiente('inicio'); ultimo.current = -1; return; }
    // En la partida suena la canción de la región de tu mesa (andina.mp3, caribe.mp3…)
    if (musica) sonido.setAmbiente(s.winner !== null ? null : region ?? 'inicio');
    const n = s.logN ?? 0;
    if (ultimo.current < 0) { ultimo.current = n; return; }
    const nuevas = s.log.filter(l => (l.n ?? 0) > ultimo.current);
    ultimo.current = n;
    const efectos: string[] = [];
    for (const l of nuevas) { const e = efectoDeLog(l.t); if (e && !efectos.includes(e)) efectos.push(e); }
    efectos.slice(0, 3).forEach((e, i) => setTimeout(() => sonido.efecto(e), i * 220));
  }, [s, musica]);

  useEffect(() => {
    const f = (ev: Event) => {
      sonido.despertar();
      const t = ev.target as HTMLElement;
      if (t.closest('button, .clic')) sonido.efecto('clic');
    };
    window.addEventListener('pointerdown', f);
    return () => window.removeEventListener('pointerdown', f);
  }, []);
}
