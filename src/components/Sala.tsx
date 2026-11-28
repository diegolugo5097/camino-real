import { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import { useEnlace } from './Pantalla';
import { CharacterId, FACCIONES, PERSONAJES, textoEf } from '../game/data';
import { SalaInfo, Mensaje } from '../net/red';
import { Img } from './Carta';
import { Chat } from './Controles';

interface Props {
  conectado: boolean; sala: SalaInfo | null; chat: Mensaje[]; aviso: string | null; limpiarAviso: () => void;
  unirse: (codigo: string, nombre: string) => Promise<string | null>;
  crear: (nombre: string) => Promise<string | null>; modo: 'crear' | 'unirse';
  emit: (ev: string, data?: any) => void; salir: () => void; volver: () => void;
}

export function SalaRed({ conectado, sala, chat, aviso, limpiarAviso, unirse, crear, modo, emit, salir, volver }: Props) {
  const [nombre, setNombre] = useState(() => localStorage.getItem('camino-real:nombre') ?? '');
  const [codigo, setCodigo] = useState(() => new URLSearchParams(location.search).get('sala')?.toUpperCase() ?? '');
  const [error, setError] = useState<string | null>(null);
  const [copiado, setCopiado] = useState(false);
  useEffect(() => { try { localStorage.setItem('camino-real:nombre', nombre); } catch { /* */ } }, [nombre]);
  useEffect(() => { if (aviso) { setError(aviso); limpiarAviso(); } }, [aviso, limpiarAviso]);

  if (!sala) {
    const creando = modo === 'crear' && !new URLSearchParams(location.search).get('sala');
    return (
      <div className="cs-sala cs-entrar">
        <div className="cs-franja" />
        <div className="cs-tarjeta">
          <div className="cs-marca">Camino Real</div>
          <h1>{creando ? 'Crear partida' : 'Unirme a una partida'}</h1>
          <p className="nota">Duelo de cartas de 2 a 4 jugadores: cada uno juega desde su PC o celular (en horizontal). {conectado ? <b className="ok-txt">● Conectado al servidor</b> : <b className="err-txt">● Conectando al servidor…</b>}</p>
          <label className="campo">Tu nombre<input value={nombre} maxLength={18} onChange={e => setNombre(e.target.value)} placeholder="Ej: Diego" /></label>
          {creando ? (
            <div className="red-op solo">
              <h3>Serás el anfitrión</h3>
              <p className="nota">Después compartes el código, el QR o el enlace con los demás jugadores.</p>
              <button className="cs-btn grande listo" disabled={!conectado || !nombre.trim()} onClick={async () => setError(await crear(nombre.trim()))}>Crear la partida</button>
            </div>
          ) : (
            <div className="red-op solo">
              <h3>Código de la partida</h3>
              <p className="nota">Te lo comparte el anfitrión.</p>
              <input className="input-codigo" value={codigo} maxLength={4} onChange={e => setCodigo(e.target.value.toUpperCase())} placeholder="ABCD" />
              <button className="cs-btn grande listo" disabled={!conectado || !nombre.trim() || codigo.length !== 4} onClick={async () => setError(await unirse(codigo, nombre.trim()))}>Entrar a la partida</button>
            </div>
          )}
          {error && <p className="err-txt">{error}</p>}
          <div className="config-acciones"><button className="cs-btn claro" onClick={volver}>Volver</button></div>
        </div>
      </div>
    );
  }

  const yo = sala.asientos[sala.miAsiento];
  const enlace = `${location.origin}${location.pathname}?sala=${sala.codigo}`;
  const tomadoPor = (id: string) => sala.asientos.find(a => a.personaje === id)?.nombre;
  const esMesa = sala.modo === 'mesa';

  const faltan = esMesa ? Math.max(0, 2 - sala.asientos.filter(a => a.ia || a.ocupado).length) : sala.asientos.filter(a => !a.ia && !a.ocupado).length;
  const sinPj = sala.asientos.filter(a => !a.ia && a.ocupado && !a.personaje).length;
  const compartir = async () => {
    try { if (navigator.share) await navigator.share({ title: 'Camino Real', text: `Únete a mi partida: código ${sala.codigo}`, url: enlace }); else { await navigator.clipboard.writeText(enlace); setCopiado(true); setTimeout(() => setCopiado(false), 1500); } } catch { /* cancelado */ }
  };
  const ocupados = sala.asientos.filter(a => a.ia || a.ocupado).length;
  const listo = faltan === 0 && sinPj === 0;
  return (
    <div className="cs-sala">
      <div className="cs-franja" />
      <div className="cs-grid">
        {/* Columna izquierda: código e invitación */}
        <aside className="cs-invita">
          <div className="cs-marca">Camino Real</div>
          <div className="cs-tit">Sala de juego</div>
          <div className="cs-codigo" aria-label={`Código ${sala.codigo}`}>{sala.codigo.split('').map((l, k) => <span key={k}>{l}</span>)}</div>
          <div className={`cs-estado ${conectado ? 'ok' : 'mal'}`}>{conectado ? '● En línea' : '● Reconectando…'}</div>
          <Invitar codigo={sala.codigo} />
          <button className="cs-btn claro" onClick={compartir}>{copiado ? '¡Enlace copiado!' : '↗ Compartir enlace'}</button>
        </aside>

        {/* Centro: la mesa con los puestos en una fila */}
        <main className="cs-centro">
          <div className="cs-cab">
            <h1>Los viajeros del camino</h1>
            <p>{esMesa ? <>De <b>2 a 4 jugadores</b>. Los puestos vacíos se quitan al comenzar: con {Math.max(2, ocupados)} {ocupados >= 2 ? 'ya pueden jugar' : 'pueden jugar'}.</> : <>Partida de <b>{sala.n} jugadores</b>.</>}</p>
            {sala.soyHost && !esMesa && (
              <div className="cs-n">{[2, 3, 4].map(k => <button key={k} className={sala.n === k ? 'on' : ''} onClick={() => emit('sala:config', { n: k })}>{k}</button>)}<span>jugadores</span></div>
            )}
          </div>
          <div className={`cs-puestos n${sala.asientos.length}`}>
            {sala.asientos.map(a => {
              const pj = a.personaje ? PERSONAJES.find(p => p.id === a.personaje)! : null;
              const f = pj ? FACCIONES[pj.id] : null;
              const vacio = !a.ia && !a.ocupado;
              return (
                <div key={a.indice} className={`cs-puesto ${vacio ? 'vacio' : ''} ${a.indice === sala.miAsiento ? 'yo' : ''} ${pj ? 'con-region' : ''}`}
                  style={f ? { ['--rc' as string]: f.color, ['--rcl' as string]: f.claro } : undefined}>
                  <div className="cs-num">{a.indice + 1}</div>
                  <div className="cs-medallon">
                    {pj ? <Img src={pj.img} temporal={pj.temporal} /> : <span>{a.ia ? '🤖' : vacio ? '?' : '…'}</span>}
                  </div>
                  <div className="cs-nombre">{vacio ? 'Puesto libre' : a.nombre}</div>
                  <div className="cs-chips">
                    {a.host && <i>Anfitrión</i>}
                    {a.indice === sala.miAsiento && <i className="tu">Tú</i>}
                    {a.ia && <i>IA</i>}
                    {!a.ia && a.ocupado && <i className={a.conectado ? 'ok' : 'mal'}>{a.conectado ? 'conectado' : 'sin conexión'}</i>}
                  </div>
                  <div className="cs-region">{pj ? <>{f!.icono} {pj.nombre}</> : a.ia ? 'Región al azar' : a.ocupado ? 'Eligiendo región…' : 'Esperando que alguien entre'}</div>
                  {a.indice === sala.miAsiento && pj && <button className="cs-link" onClick={() => emit('sala:personaje', { personaje: null })}>cambiar región</button>}
                  {sala.soyHost && a.indice !== sala.miAsiento && (!a.ocupado || a.ia) && (
                    <div className="cs-toggle">
                      <button className={!a.ia ? 'on' : ''} onClick={() => emit('sala:config', { asiento: a.indice, ia: false })}>Persona</button>
                      <button className={a.ia ? 'on' : ''} onClick={() => emit('sala:config', { asiento: a.indice, ia: true })}>IA</button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {!yo.personaje ? (
            <div className="cs-elegir">
              <h2>Elige tu región</h2>
              <p>Cada una trae su carta propia, un descuento en sus cartas y un Destino que se usa una sola vez.</p>
              <div className="cs-regiones">
                {PERSONAJES.map(p => {
                  const f = FACCIONES[p.id]; const t = tomadoPor(p.id);
                  return (
                    <button key={p.id} className={`cs-reg ${t ? 'tomada' : ''}`} style={{ ['--rc' as string]: f.color, ['--rcl' as string]: f.claro }} disabled={!!t} onClick={() => emit('sala:personaje', { personaje: p.id })}>
                      <div className="cs-reg-img"><Img src={p.img} temporal={p.temporal} /></div>
                      <b>{f.icono} {p.nombre.replace('Región ', '')}</b>
                      <small className="cs-rol">{p.rol}</small>
                      <small>{f.lema}</small>
                      <div className="cs-poderes">
                        <div><span>Carta propia</span><b>{p.propia.nombre}</b>{textoEf(p.propia.ef)}</div>
                        <div><span>Bonificación</span>Tu primera carta de {f.nombre} en cada turno cuesta 1 oro menos.</div>
                        <div className="destino"><span>★ Destino · una vez</span><b>{p.destino.nombre}</b>{textoEf(p.destino.ef)}</div>
                      </div>
                      {t && <span className="cs-reg-tomada">La tiene {t}</span>}
                    </button>
                  );
                })}
              </div>
            </div>
          ) : (
            <div className="cs-mi-region" style={{ ['--rc' as string]: FACCIONES[yo.personaje as CharacterId].color }}>
              {(() => { const p = PERSONAJES.find(x => x.id === yo.personaje)!; const f = FACCIONES[p.id]; return <>
                <b>{f.icono} Juegas con {p.nombre} <small>· {p.rol}</small></b>
                <div className="cs-poderes fila">
                  <div><span>Carta propia</span><b>{p.propia.nombre}</b>{textoEf(p.propia.ef)}</div>
                  <div><span>Bonificación</span>Tu primera carta de {f.nombre} en cada turno cuesta 1 oro menos.</div>
                  <div className="destino"><span>★ Destino · una vez</span><b>{p.destino.nombre}</b>{textoEf(p.destino.ef)}</div>
                </div>
              </>; })()}
            </div>
          )}
        </main>
      </div>

      {/* Pie: chat y comenzar */}
      <footer className="cs-pie">
        <div className="cs-chat"><Chat chat={chat} enviar={t => emit('chat', t)} compacto /></div>
        <div className="cs-acciones">
          {sala.soyHost ? (
            <button className={`cs-btn grande ${listo ? 'listo' : ''}`} disabled={!listo} onClick={() => emit('sala:comenzar')}>
              {faltan > 0 ? `Falta${faltan > 1 ? 'n' : ''} ${faltan} jugador${faltan > 1 ? 'es' : ''}` : sinPj > 0 ? 'Esperando que elijan región' : '¡Comenzar el viaje!'}
            </button>
          ) : <p className="cs-espera">El anfitrión comenzará la partida.</p>}
          <button className="cs-btn claro" onClick={() => { salir(); volver(); }}>Salir de la sala</button>
          {error && <p className="err-txt">{error}</p>}
        </div>
      </footer>
    </div>
  );
}

/** QR, enlace y código para que los demás entren a la partida. */
function Invitar({ codigo }: { codigo: string }) {
  const url = useEnlace(codigo);
  const [qr, setQr] = useState('');
  useEffect(() => { if (url) QRCode.toDataURL(url, { margin: 1, width: 300, color: { dark: '#141b3d', light: '#fbf4e4' } }).then(setQr).catch(() => setQr('')); }, [url]);
  return (
    <div className="cs-qr">
      {qr && <img src={qr} alt="Código QR para unirse" />}
      <p>Escanea el QR, abre el enlace o escribe el código en el juego.</p>
      <div className="cs-enlace">{url}</div>
      <p className="cs-tip">Cada uno ve la mesa en su dispositivo. En celular, ponlo en horizontal.</p>
    </div>
  );
}
