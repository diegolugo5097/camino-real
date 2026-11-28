// Dibujo de las cartas de Camino Real (marco por facción, costo, arte, efectos, defensa).
import { useState } from 'react';
import { carta, CartaDef, Ef, FACCIONES, IMG, textoEf, Heroe } from '../game/data';

/** Disparadores: [campo, etiqueta, clase, ayuda] */
const TRIG = [
  ['entrada', 'Al entrar', 'entrar', 'Se activa cuando pones este campeón en juego'],
  ['alDescartar', 'Al descartarla', 'descartar', 'Se activa si la descartas de tu mano (porque un rival te obliga o porque tú decides)'],
  ['alDerribar', 'Al caer', 'caer', 'Última voluntad: se activa cuando un rival derriba este campeón'],
  ['alComprar', 'Al comprarla', 'comprar', 'Se activa en el momento en que la compras'],
] as const;
const TIPO: Record<CartaDef['tipo'], string> = { accion: 'Acción', objeto: 'Objeto', campeon: 'Campeón' };

/** Un efecto con iconos grandes para oro, combate y vida; el resto como texto. */
function UnEf({ e }: { e: Ef }) {
  if (e.k === 'oro') return <span className="ef-num oro"><b>+{e.n}</b><img src={IMG('objetos/oro')} alt="oro" /></span>;
  if (e.k === 'combate') return <span className="ef-num combate"><b>+{e.n}</b><img src={IMG('objetos/machete')} alt="combate" /></span>;
  if (e.k === 'vida') return <span className="ef-num vida"><b>+{e.n}</b><i>♥</i></span>;
  return <span className="ef-txt">{textoEf([e])}</span>;
}
export function Efectos({ ef }: { ef: Ef[] }) { return <>{ef.map((e, i) => <UnEf key={i} e={e} />)}</>; }

export function Carta({ id, w = 180, onClick, className, compacta, children, titulo }: {
  id: string; w?: number; onClick?: () => void; className?: string; compacta?: boolean; children?: React.ReactNode; titulo?: string;
}) {
  const d = carta(id);
  const [paso, setPaso] = useState(0); // 0 arte nuevo · 1 arte viejo · 2 medallón
  if (!d) return null;
  const f = d.faccion ? FACCIONES[d.faccion] : null;
  return (
    <div className="cr-carta-caja" style={{ width: w }}>
    <div className={`cr-carta t-${d.tipo} ${d.faccion ? 'f-' + d.faccion : 'f-neutra'} ${compacta ? 'compacta' : ''} ${onClick ? 'clic' : ''} ${className ?? ''}`}
      style={{ ['--fc' as string]: f?.color ?? '#8b6a43', ['--fcl' as string]: f?.claro ?? '#f1e2c4' }}
      onClick={onClick} role={onClick ? 'button' : undefined} title={titulo ?? `${d.nombre}: ${textoEf(d.ef)}${d.aliado ? ` · Aliado: ${textoEf(d.aliado)}` : ''}${d.sacrificio ? ` · Sacrificio: ${textoEf(d.sacrificio)}` : ''}${TRIG.map(([k, lab]) => (d[k] ? ` · ${lab}: ${textoEf(d[k]!)}` : '')).join('')}`}>
      <div className="cr-cab">
        {d.costo > 0 && <span className="cr-costo">{d.costo}</span>}
        <span className="cr-nombre">{d.nombre}</span>
      </div>
      <div className="cr-arte">
        {paso === 2 || (paso === 1 && !d.viejo)
          ? <div className="cr-arte-pendiente"><i>{f?.icono ?? '✦'}</i><span>{d.nombre}</span></div>
          : <img key={paso} className={paso === 1 ? 'viejo' : ''} src={IMG(paso === 0 ? d.img : d.viejo!)} alt="" loading="lazy" onError={() => setPaso(p => p + 1)} />}
      </div>
      {!compacta && (
        <>
          <div className="cr-tipo">{TIPO[d.tipo]}{f ? <> · <span>{f.icono} {f.nombre}</span></> : ''}</div>
          <div className="cr-texto">
            <div className="cr-ef">{d.tipo === 'campeon' && <span className="cr-usar" title="Úsalo una vez por turno">↻</span>}<Efectos ef={d.ef} /></div>
            {d.aliado && <div className="cr-aliado"><span className="cr-ico" title={`Aliado: otra carta de ${f?.nombre} en juego`}>{f?.icono}</span><Efectos ef={d.aliado} /></div>}
            {d.sacrificio && <div className="cr-sac"><span className="cr-ico" title="Sacrificio: la quitas del juego">✝</span><Efectos ef={d.sacrificio} /></div>}
            {TRIG.map(([k, lab, cls, ayuda]) => d[k] && <div key={k} className={`cr-trig ${cls}`} title={ayuda}><span className="cr-tag">{lab}</span><Efectos ef={d[k]!} /></div>)}
          </div>
        </>
      )}
      {d.tipo === 'campeon' && <div className={`cr-defensa ${d.guardia ? 'guardia' : ''}`} title={d.guardia ? 'Guardia: hay que derribarlo antes de atacar a su dueño' : 'Defensa'}>{d.defensa}</div>}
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
