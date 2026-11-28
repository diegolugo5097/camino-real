import { FACCIONES, IMG, REGIONES } from '../game/data';
import { Carta } from './Carta';
import { ControlSonido } from './Controles';
import { Ico } from './Iconos';

// Pantalla de inicio de Camino Real: título y menú a la izquierda, abanico de cartas a la derecha.
const ABANICO = ['palenquera', 'condor', 'a-wilson', 'florentino', 'jaguar'];

export function Inicio({ onCrear, onUnirse, onVolver, onReglas, onTutorial, hayPartida }: { onCrear: () => void; onUnirse: () => void; onVolver: () => void; onReglas: () => void; onTutorial: () => void; hayPartida: boolean }) {
  return (
    <div className="ini2">
      <div className="ini2-fondo" style={{ backgroundImage: `url(${IMG('escenarios/mesa-andina')})` }} />
      <div className="ini2-franja arriba" /><div className="ini2-franja abajo" />
      <div className="inicio-sonido"><ControlSonido /></div>

      <main className="ini2-izq">
        <div className="ini2-pre">Un viaje de cartas por Colombia</div>
        <h1 className="ini2-titulo">Camino <span>Real</span></h1>
        <div className="ini2-regiones" aria-label="Regiones">
          {[...REGIONES, 'arrieros' as const].map((k, i) => (
            <div key={k} className="ini2-reg" style={{ animationDelay: `${0.15 + i * 0.07}s` }} title={`${FACCIONES[k].nombre}: ${FACCIONES[k].lema}`}>
              <Ico id={k} /><span>{FACCIONES[k].nombre}</span>
            </div>
          ))}
        </div>

        <nav className="ini2-menu" aria-label="Menú principal">
          {hayPartida && <button className="ini2-btn volver" onClick={onVolver}><Ico id="reserva" /><span><b>Volver a mi partida</b><small>Sigue donde quedaste</small></span></button>}
          <button className="ini2-btn principal" onClick={onCrear}><Ico id="corona" /><span><b>Crear partida</b><small>Invita a tus amigos con un código o QR</small></span></button>
          <button className="ini2-btn" onClick={onUnirse}><Ico id="aliado" /><span><b>Unirme con código</b><small>Entra a la sala de un amigo</small></span></button>
          <div className="ini2-fila">
            <button className="ini2-btn chico verde" onClick={onTutorial}><Ico id="destino" /><span><b>Tutorial</b><small>Partida de práctica</small></span></button>
            <button className="ini2-btn chico" onClick={onReglas}><Ico id="ver" /><span><b>Cómo se juega</b><small>Reglas e íconos</small></span></button>
          </div>
          <a className="ini2-galeria" href="?galeria" target="_blank" rel="noreferrer"><Ico id="mazo" /> Ver todas las cartas</a>
        </nav>
      </main>

      <aside className="ini2-der" aria-hidden>
        <div className="ini2-abanico">
          {ABANICO.map((id, i) => (
            <div key={id} className="ini2-carta" style={{ ['--i' as string]: i - 2 }}><Carta id={id} w={230} /></div>
          ))}
        </div>
      </aside>

      <footer className="ini2-pie">De 2 a 4 jugadores · cada uno desde su celular o PC · de la familia de Arrieros y Cuchillos</footer>
    </div>
  );
}
