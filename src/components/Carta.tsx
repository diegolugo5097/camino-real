// Dibujo de las cartas de Camino Real (marco por facción, costo, arte, efectos, defensa).
import { useRef, useState } from 'react';
import { Ico } from './Iconos';
import { useDobleClic } from './Ampliada';
import { carta, CartaDef, Ef, FACCIONES, IMG, textoEf, Heroe } from '../game/data';

/** Disparadores: [campo, etiqueta, clase, ayuda] */
const TRIG = [
  ['entrada', 'Al entrar', 'entrar', 'Al entrar: se activa cuando pones este campeón en juego'],
  ['alDescartar', 'Al descartar', 'descartar', 'Al descartarla: se activa si la descartas de tu mano (porque un rival te obliga o porque tú decides)'],
  ['alDerribar', 'Al caer', 'caer', 'Al caer: última voluntad, se activa cuando un rival derriba este campeón'],
  ['alComprar', 'Al comprar', 'comprar', 'Al comprarla: se activa en el momento en que la compras'],
] as const;
const TIPO: Record<CartaDef['tipo'], string> = { accion: 'Acción', objeto: 'Objeto', campeon: 'Campeón' };
const ICO_TRIG: Record<string, string> = { entrar: 'entrar', descartar: 'al-descartar', caer: 'caer', comprar: 'comprar' };

/** Texto corto (sin el número) para los efectos que se muestran con ícono. */
function textoCorto(e: Ef): string {
  switch (e.k) {
    case 'robar': return e.n === 1 ? 'Roba 1 carta' : `Roba ${e.n} cartas`;
    case 'vidaXCampeon': return `+${e.n} vida por campeón`;
    case 'combateXCampeon': return `+${e.n} combate por campeón`;
    case 'preparar': return 'Prepara un campeón tuyo';
    default: return textoEf([e]);
  }
}
/** Un efecto: oro, combate y vida con su ícono grande y el número encima; el resto con ícono y texto. */
function UnEf({ e }: { e: Ef }) {
  if (e.k === 'oro' || e.k === 'combate' || e.k === 'vida')
    return <span className={`ef-gr ${e.k}`} title={textoEf([e])}><Ico id={e.k} /><b>{e.n}</b></span>;
  if (e.k === 'opcion')
    return <span className="ef-opcion"><span className="ef-lado"><Efectos ef={e.a} /></span><i>o</i><span className="ef-lado"><Efectos ef={e.b} /></span></span>;
  if (e.k === 'descartar')
    return <span className="ef-desc"><span className="ef-linea"><Ico id="descartar" /><span>Descarta 1 carta:</span></span><span className="ef-lado"><Efectos ef={e.luego} /></span></span>;
  const ico = e.k === 'vidaXCampeon' || e.k === 'combateXCampeon' ? 'porCampeon' : e.k;
  return <span className="ef-linea"><Ico id={ico} /><span className="ef-txt">{textoCorto(e)}</span></span>;
}
export function Efectos({ ef }: { ef: Ef[] }) { return <>{ef.map((e, i) => <UnEf key={i} e={e} />)}</>; }

export function Carta({ id, w = 180, onClick, className, compacta, children, titulo }: {
  id: string; w?: number; onClick?: () => void; className?: string; compacta?: boolean; children?: React.ReactNode; titulo?: string;
}) {
  const d = carta(id);
  const [paso, setPaso] = useState(0); // 0 arte nuevo · 1 arte viejo · 2 medallón
  const clic = useDobleClic(id, onClick);
  const caja = useRef<HTMLDivElement>(null);
  if (!d) return null;
  // Inclinación 3D al pasar el mouse (solo con mouse; en pantallas táctiles no hace nada)
  const inclinar = (e: React.PointerEvent) => {
    if (e.pointerType !== 'mouse' || !caja.current) return;
    const r = caja.current.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
    const st = caja.current.style;
    st.setProperty('--ry', `${(x - 0.5) * 16}deg`); st.setProperty('--rx', `${(0.5 - y) * 14}deg`);
    st.setProperty('--gx', `${x * 100}%`); st.setProperty('--gy', `${y * 100}%`);
    caja.current.classList.add('inclinada');
  };
  const soltar = () => { const c = caja.current; if (!c) return; c.classList.remove('inclinada'); c.style.removeProperty('--rx'); c.style.removeProperty('--ry'); };
  const f = d.faccion ? FACCIONES[d.faccion] : null;
  return (
    <div ref={caja} className="cr-carta-caja" style={{ width: w }} onPointerMove={inclinar} onPointerLeave={soltar}>
    <div className={`cr-carta t-${d.tipo} ${d.faccion ? 'f-' + d.faccion : 'f-neutra'} ${compacta ? 'compacta' : ''} ${onClick ? 'clic' : ''} ${className ?? ''}`}
      style={{ ['--fc' as string]: f?.color ?? '#5b6390', ['--fcl' as string]: f?.claro ?? '#dfe3f7' }}
      {...clic} role={onClick ? 'button' : undefined} title={titulo ?? `${d.nombre}: ${textoEf(d.ef)}${d.aliado ? ` · Aliado: ${textoEf(d.aliado)}` : ''}${d.sacrificio ? ` · Sacrificio: ${textoEf(d.sacrificio)}` : ''}${TRIG.map(([k, lab]) => (d[k] ? ` · ${lab}: ${textoEf(d[k]!)}` : '')).join('')}`}>
      <div className="cr-arte">
        {paso === 2 || (paso === 1 && !d.viejo)
          ? <div className="cr-arte-pendiente"><i>{f?.icono ?? '✦'}</i><span>{d.nombre}</span></div>
          : <>
              <img key={'f' + paso} className="cr-arte-fondo" src={IMG(paso === 0 ? d.img : d.viejo!)} alt="" loading="lazy" draggable={false} aria-hidden />
              <img key={paso} className={`cr-arte-img ${paso === 1 ? 'viejo' : ''}`} src={IMG(paso === 0 ? d.img : d.viejo!)} alt="" loading="lazy" draggable={false} onError={() => setPaso(p => p + 1)} />
            </>}
      </div>
      <div className="cr-cab">
        <span className="cr-emblema" title={f?.nombre ?? 'Neutral'}><Ico id={d.faccion ?? 'mercado'} /></span>
        <span className="cr-nombre">{d.nombre}</span>
      </div>
      {d.costo > 0 && <span className="cr-costo" title={`Cuesta ${d.costo} de oro`}><b>{d.costo}</b></span>}
      {!compacta && (
        <>
          <div className="cr-tipo"><Ico id={'tipo-' + d.tipo} />{TIPO[d.tipo]}{f ? ` · ${f.nombre}` : ''}</div>
          <div className="cr-texto">
            <div className="cr-ef">{d.tipo === 'campeon' && <span className="cr-usar" title="Úsalo una vez por turno"><Ico id="usar" /></span>}<Efectos ef={d.ef} /></div>
            {d.aliado && <div className="cr-aliado" title={`Aliado: si tienes otra carta de ${f?.nombre} en juego`}><span className="cr-ico"><Ico id={d.faccion ?? 'aliado'} /></span><div className="cr-fila-ef"><Efectos ef={d.aliado} /></div></div>}
            {d.sacrificio && <div className="cr-sac" title="Sacrificio: la quitas del juego para ganar esto"><span className="cr-ico"><Ico id="sacrificio" /></span><div className="cr-fila-ef"><Efectos ef={d.sacrificio} /></div></div>}
            {TRIG.map(([k, lab, cls, ayuda]) => d[k] && <div key={k} className={`cr-trig ${cls}`} title={ayuda}><span className="cr-tag"><Ico id={ICO_TRIG[cls]} />{lab}</span><div className="cr-fila-ef"><Efectos ef={d[k]!} /></div></div>)}
          </div>
        </>
      )}
      {d.tipo === 'campeon' && <div className={`cr-defensa ${d.guardia ? 'guardia' : ''}`} title={d.guardia ? 'Guardia: hay que derribarlo antes de atacar a su dueño' : 'Defensa'}><b>{d.defensa}</b>{d.guardia && !compacta && <small>guardia</small>}</div>}
      {children}
    </div>
    </div>
  );
}

/** Imagen con respaldo: si el arte nuevo todavía no existe, muestra el provisional. */
export function Img({ src, alt = '', temporal, ...r }: { src: string; alt?: string; temporal: string } & React.ImgHTMLAttributes<HTMLImageElement>) {
  return <img src={IMG(src)} alt={alt} onError={e => { const t = e.target as HTMLImageElement; if (!t.dataset.r) { t.dataset.r = '1'; t.src = IMG(temporal); } }} {...r} />;
}

/** Carta de región para la sala: líder, carta propia, Destino y bonificación. */
export function HeroeCarta({ h, w = 210, onClick, tomado }: { h: Heroe; w?: number; onClick?: () => void; tomado?: string }) {
  const f = FACCIONES[h.id];
  return (
    <div className={`cr-heroe ${tomado ? 'tomado' : ''} ${onClick && !tomado ? 'clic' : ''}`} style={{ width: w, ['--fc' as string]: f.color, ['--fcl' as string]: f.claro }} onClick={tomado ? undefined : onClick} role="button" aria-disabled={!!tomado}>
      <div className="cr-heroe-banda"><i>{f.icono}</i>{h.nombre}</div>
      <div className="cr-heroe-arte"><Img src={h.img} temporal={h.temporal} /></div>
      <div className="cr-heroe-nombre">{h.rol}<small>{f.lema}</small></div>
      <div className="cr-heroe-linea"><b>Carta propia:</b> {h.propia.nombre} — {textoEf(h.propia.ef)}</div>
      <div className="cr-heroe-linea"><b>Bonificación:</b> tu primera carta de la región {f.nombre} en cada turno cuesta 1 oro menos.</div>
      <div className="cr-heroe-linea destino"><b>Destino «{h.destino.nombre}»:</b> {textoEf(h.destino.ef)} <i>(una vez)</i></div>
      {tomado && <div className="cr-heroe-tomado">La eligió {tomado}</div>}
    </div>
  );
}
