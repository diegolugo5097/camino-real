// Doble clic (o doble toque) sobre una carta la muestra en grande con su descripción completa.
// Un toque en cualquier parte la cierra.
import { useEffect, useRef, useSyncExternalStore } from 'react';
import { createPortal } from 'react-dom';
import { carta, CartaDef, FACCIONES, textoEf } from '../game/data';
import { Carta } from './Carta';
import { Ico } from './Iconos';

const DOBLE = 320;   // dos clics en menos de este tiempo = doble clic
let abierta: string | null = null;
const oyentes = new Set<() => void>();
const avisar = () => oyentes.forEach(f => f());
const abrir = (id: string | null) => { abierta = id; avisar(); };

/**
 * Un clic hace la acción de la carta (jugar, comprar, usar…); doble clic la amplía.
 * Por eso el clic simple espera un instante: si llega un segundo clic, se amplía y no se juega.
 */
export function useDobleClic(id: string, onClick?: () => void) {
  const ultimo = useRef(0);
  const t = useRef<number | null>(null);
  useEffect(() => () => { if (t.current) clearTimeout(t.current); }, []);
  return {
    onClick: (e: React.MouseEvent) => {
      const ahora = Date.now();
      if (ahora - ultimo.current < DOBLE) {
        if (t.current) { clearTimeout(t.current); t.current = null; }
        ultimo.current = 0; e.stopPropagation(); abrir(id); return;
      }
      ultimo.current = ahora;
      if (onClick) { if (t.current) clearTimeout(t.current); t.current = window.setTimeout(() => { t.current = null; onClick(); }, DOBLE - 60); }
    },
    onDoubleClick: (e: React.MouseEvent) => e.preventDefault(),
    onContextMenu: (e: React.MouseEvent) => e.preventDefault(),
  };
}

const TIPO: Record<CartaDef['tipo'], string> = { accion: 'Acción: se juega y va al descarte al terminar el turno', objeto: 'Objeto: se juega y va al descarte al terminar el turno', campeon: 'Campeón: se queda en la mesa turno tras turno' };

/** Explicación en palabras de todo lo que hace la carta. */
function lineas(d: CartaDef): [string, string, string][] {
  const f = d.faccion ? FACCIONES[d.faccion] : null;
  const l: [string, string, string][] = [];
  l.push([d.tipo === 'campeon' ? 'usar' : 'tipo-' + d.tipo, d.tipo === 'campeon' ? 'Al usarlo (una vez por turno)' : 'Al jugarla', textoEf(d.ef)]);
  if (d.aliado) l.push([d.faccion ?? 'aliado', `Aliado: si tienes otra carta de ${f?.nombre} en juego`, textoEf(d.aliado)]);
  if (d.sacrificio) l.push(['sacrificio', 'Sacrificio: la quitas del juego', textoEf(d.sacrificio)]);
  if (d.entrada) l.push(['entrar', 'Al entrar en la mesa', textoEf(d.entrada)]);
  if (d.alDescartar) l.push(['al-descartar', 'Al descartarla de tu mano', textoEf(d.alDescartar)]);
  if (d.alDerribar) l.push(['caer', 'Al caer (cuando la derriban)', textoEf(d.alDerribar)]);
  if (d.alComprar) l.push(['comprar', 'Al comprarla', textoEf(d.alComprar)]);
  if (d.tipo === 'campeon') l.push([d.guardia ? 'guardia' : 'defensa', d.guardia ? `Defensa ${d.defensa} y guardia` : `Defensa ${d.defensa}`,
    d.guardia ? 'Hay que pagar ese combate para derribarlo, y protege a su dueño: hay que derribarlo antes de atacar al jugador.' : 'Hay que pagar ese combate para derribarlo.']);
  return l;
}

/** Va una sola vez en la app: muestra la carta ampliada mientras se mantiene presionada. */
export function Ampliada() {
  const id = useSyncExternalStore(f => { oyentes.add(f); return () => oyentes.delete(f); }, () => abierta, () => null);
  // Se cierra con un toque en cualquier parte o con Esc
  useEffect(() => {
    if (!id) return;
    const k = (e: KeyboardEvent) => { if (e.key === 'Escape') abrir(null); };
    addEventListener('keydown', k); return () => removeEventListener('keydown', k);
  }, [id]);
  if (!id) return null;
  const d = carta(id);
  if (!d) return null;
  const f = d.faccion ? FACCIONES[d.faccion] : null;
  return createPortal(
    <div className="amp" onClick={e => { e.stopPropagation(); abrir(null); }} style={{ ['--fc' as string]: f?.color ?? '#5b6390' }}>
      <div className="amp-carta"><Carta id={id} w={360} /></div>
      <div className="amp-info">
        <div className="amp-cab"><Ico id={d.faccion ?? 'mercado'} /><div><h2>{d.nombre}</h2><p>{f ? `Región ${f.nombre}` : 'Neutral'}{d.costo > 0 ? ` · cuesta ${d.costo} de oro` : ''}</p></div></div>
        <div className="amp-tipo"><Ico id={'tipo-' + d.tipo} />{TIPO[d.tipo]}</div>
        <ul>{lineas(d).map(([ico, t, txt], i) => <li key={i}><Ico id={ico} /><div><b>{t}</b><span>{txt}</span></div></li>)}</ul>
        {d.frase && <p className="amp-frase">«{d.frase}»</p>}
        <p className="amp-ayuda">Toca en cualquier parte para cerrar</p>
      </div>
    </div>,
    document.body,
  );
}
