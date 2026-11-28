import { FACCIONES, REGIONES } from '../game/data';
import { ControlSonido } from './Controles';

// Pantalla de inicio de Camino Real: identidad propia, con las cinco regiones de Colombia.
export function Inicio({ onCrear, onUnirse, onVolver, onReglas, onTutorial, hayPartida }: { onCrear: () => void; onUnirse: () => void; onVolver: () => void; onReglas: () => void; onTutorial: () => void; hayPartida: boolean }) {
  return (
    <div className="ini">
      <div className="ini-patron" />
      <div className="inicio-sonido"><ControlSonido /></div>
      <header className="ini-titulo">
        <div className="ini-pre">Un viaje de cartas por Colombia</div>
        <h1>Camino <span>Real</span></h1>
        <div className="ini-mola" />
      </header>
      <div className="ini-regiones">
        {Object.entries(FACCIONES).map(([k, f], i) => (
          <div key={k} className="ini-region" style={{ ['--c' as string]: f.color, animationDelay: `${0.2 + i * 0.08}s` }}>
            <i>{f.icono}</i><b>{f.nombre}</b>
          </div>
        ))}
      </div>
      <nav className="ini-menu" aria-label="Menú principal">
        {hayPartida && <button className="ini-btn verde" onClick={onVolver}>Volver a mi partida</button>}
        <button className="ini-btn" onClick={onCrear}>Crear partida</button>
        <button className="ini-btn" onClick={onUnirse}>Unirme con código</button>
        <button className="ini-btn verde" onClick={onTutorial}>Tutorial: partida de práctica</button>
        <button className="ini-btn claro" onClick={onReglas}>Cómo se juega</button>
      </nav>
      <footer className="ini-pie">De 2 a 4 jugadores · cada uno desde su celular o PC · de la familia de Arrieros y Cuchillos</footer>
    </div>
  );
}
