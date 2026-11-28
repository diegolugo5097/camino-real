// Utilidades de pantalla: escenario escalado, pantalla completa, aviso para girar y enlace de invitación.
import { createContext, useEffect, useMemo, useState } from 'react';
import { SERVIDOR } from '../net/red';

export const EscenarioCtx = createContext({ ex: 0, ey: 0 });

/** Escenario de base 1920×1080 que llena toda la pantalla (se estira en la dirección que sobra). */
export function Escenario({ children }: { children: React.ReactNode }) {
  const [e, setE] = useState({ k: 1, w: 1920, h: 1080 });
  useEffect(() => {
    const f = () => {
      const W = window.innerWidth, H = window.innerHeight;
      const ancho = W / H >= 1920 / 1080;
      const k = ancho ? H / 1080 : W / 1920;
      setE({ k, w: ancho ? W / k : 1920, h: ancho ? 1080 : H / k });
    };
    f(); window.addEventListener('resize', f); return () => window.removeEventListener('resize', f);
  }, []);
  const esc = useMemo(() => ({ ex: e.w - 1920, ey: e.h - 1080 }), [e.w, e.h]);
  return (
    <div className="mesa-fondo">
      <EscenarioCtx.Provider value={esc}>
        <div className="mesa-escenario" style={{ width: e.w, height: e.h, transform: `translate(-50%, -50%) scale(${e.k})` }}>{children}</div>
      </EscenarioCtx.Provider>
    </div>
  );
}

export function useEnlace(codigo: string) {
  const [url, setUrl] = useState('');
  useEffect(() => {
    let vivo = true;
    const base = (host: string) => `${location.protocol}//${host}${location.port ? ':' + location.port : ''}${location.pathname}?sala=${codigo}`;
    const local = ['localhost', '127.0.0.1', '::1'].includes(location.hostname);
    if (!local) { setUrl(base(location.hostname)); return; }
    fetch(`${SERVIDOR}/api/info`).then(r => r.json()).then(d => { if (vivo) setUrl(base(d.ips?.[0] ?? location.hostname)); }).catch(() => vivo && setUrl(base(location.hostname)));
    return () => { vivo = false; };
  }, [codigo]);
  return url;
}

export function useCuentaRegresiva(hasta?: number | null) {
  const [ahora, setAhora] = useState(Date.now());
  useEffect(() => { if (!hasta) return; const id = setInterval(() => setAhora(Date.now()), 250); return () => clearInterval(id); }, [hasta]);
  return hasta ? Math.max(0, Math.ceil((hasta - ahora) / 1000)) : null;
}

const esTactil = () => typeof window !== 'undefined' && matchMedia('(pointer: coarse)').matches;
export const enPantallaCompleta = () => !!(document.fullscreenElement || (document as any).webkitFullscreenElement) || matchMedia('(display-mode: fullscreen), (display-mode: standalone)').matches || (navigator as any).standalone === true;
export const puedePantallaCompleta = () => !!(document.documentElement.requestFullscreen || (document.documentElement as any).webkitRequestFullscreen);
export function pantallaCompleta() {
  try {
    const el = document.documentElement as any;
    const p = el.requestFullscreen?.() ?? el.webkitRequestFullscreen?.();
    Promise.resolve(p).then(() => (screen.orientation as any)?.lock?.('landscape')).catch(() => { /* no soportado */ });
  } catch { /* no soportado */ }
}
export function useAutoPantallaCompleta() {
  useEffect(() => {
    if (!esTactil() || !puedePantallaCompleta()) return;
    const f = () => { if (!enPantallaCompleta()) pantallaCompleta(); };
    document.addEventListener('pointerup', f, true);
    return () => document.removeEventListener('pointerup', f, true);
  }, []);
}
export function BotonPantallaCompleta() {
  const [activa, setActiva] = useState(enPantallaCompleta());
  useEffect(() => {
    const f = () => setActiva(enPantallaCompleta());
    document.addEventListener('fullscreenchange', f); document.addEventListener('webkitfullscreenchange', f);
    return () => { document.removeEventListener('fullscreenchange', f); document.removeEventListener('webkitfullscreenchange', f); };
  }, []);
  if (activa || !puedePantallaCompleta()) return null;
  return <button className="boton-completa" onClick={pantallaCompleta} aria-label="Pantalla completa" title="Pantalla completa">⛶</button>;
}
export function GirarAviso() {
  return (
    <div className="girar-aviso" role="alert">
      <div className="girar-icono" aria-hidden="true">📱</div>
      <b>Gira tu celular</b>
      <span>Camino Real se juega en horizontal.</span>
      {puedePantallaCompleta() && <button className="btn" onClick={pantallaCompleta}>Pantalla completa</button>}
    </div>
  );
}
