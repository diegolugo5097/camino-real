// Mantener presionada una carta la muestra en grande con su descripción completa.
// Al soltar se cierra, y ese toque no cuenta como clic (no la juega ni la compra).
import { useEffect, useRef, useSyncExternalStore } from 'react';
import { createPortal } from 'react-dom';
import { carta, CartaDef, FACCIONES, textoEf } from '../game/data';
import { Carta } from './Carta';
import { Ico } from './Iconos';

const ESPERA = 420; // milisegundos que hay que mantener presionado
let abierta: string | null = null;
const oyentes = new Set<() => void>();
const avisar = () => oyentes.forEach(f => f());
const abrir = (id: string | null) => { abierta = id; avisar(); };

/** Evita que el clic que sigue a soltar una carta ampliada la juegue. */
let tragando = false;
function tragarClic() {
  if (tragando) return;
  tragando = true; setTimeout(() => { tragando = false; }, 400);
  const f = (e: Event) => { e.stopPropagation(); e.preventDefault(); };
  window.addEventListener('click', f, { capture: true, once: true });
  setTimeout(() => window.removeEventListener('click', f, { capture: true }), 400);
}

/** Props para poner en una carta: al mantenerla presionada se amplía. */
export function useMantener(id: string) {
  const t = useRef<number | null>(null);
  const ini = useRef<{ x: number; y: number } | null>(null);
  const cancelar = () => { if (t.current) { clearTimeout(t.current); t.current = null; } };
  useEffect(() => cancelar, []);
  return {
    onPointerDown: (e: React.PointerEvent) => {
      if (e.button !== 0) return;
      ini.current = { x: e.clientX, y: e.clientY };
      cancelar();
      t.current = window.setTimeout(() => { t.current = null; abrir(id); }, ESPERA);
    },
    onPointerMove: (e: React.PointerEvent) => {
      // Si se arrastra (por ejemplo, para atacar), no se amplía
      if (ini.current && t.current && Math.hypot(e.clientX - ini.current.x, e.clientY - ini.current.y) > 10) cancelar();
    },
    onPointerUp: () => { cancelar(); if (abierta) { tragarClic(); abrir(null); } },
    onPointerLeave: () => cancelar(),
    onPointerCancel: () => { cancelar(); if (abierta) abrir(null); },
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
  useEffect(() => { const f = () => abrir(null); addEventListener('blur', f); return () => removeEventListener('blur', f); }, []);
  // La vista ampliada tapa la pantalla: se cierra al soltar en cualquier parte
  useEffect(() => {
    if (!id) return;
    const soltar = () => { tragarClic(); abrir(null); };
    addEventListener('pointerup', soltar); addEventListener('pointercancel', soltar);
    return () => { removeEventListener('pointerup', soltar); removeEventListener('pointercancel', soltar); };
  }, [id]);
  if (!id) return null;
  const d = carta(id);
  if (!d) return null;
  const f = d.faccion ? FACCIONES[d.faccion] : null;
  return createPortal(
    <div className="amp" style={{ ['--fc' as string]: f?.color ?? '#5b6390' }}>
      <div className="amp-carta"><Carta id={id} w={360} /></div>
      <div className="amp-info">
        <div className="amp-cab"><Ico id={d.faccion ?? 'mercado'} /><div><h2>{d.nombre}</h2><p>{f ? `Región ${f.nombre}` : 'Neutral'}{d.costo > 0 ? ` · cuesta ${d.costo} de oro` : ''}</p></div></div>
        <div className="amp-tipo"><Ico id={'tipo-' + d.tipo} />{TIPO[d.tipo]}</div>
        <ul>{lineas(d).map(([ico, t, txt], i) => <li key={i}><Ico id={ico} /><div><b>{t}</b><span>{txt}</span></div></li>)}</ul>
        {d.frase && <p className="amp-frase">«{d.frase}»</p>}
        <p className="amp-ayuda">Suelta para cerrar</p>
      </div>
    </div>,
    document.body,
  );
}
