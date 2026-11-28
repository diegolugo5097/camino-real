import { useEffect, useRef, useState } from 'react';
import { pedirTutorial } from './components/Tutorial';
import { Inicio } from './components/Inicio';
import { Reglas } from './components/Modales';
import { SalaRed } from './components/Sala';
import { Juego } from './components/Juego';
import { pantallaCompleta, useAutoPantallaCompleta, BotonPantallaCompleta } from './components/Pantalla';
import { haySesionRed, useRed } from './net/red';
import { useSonidos } from './audio/useSonidos';

// Arrieros y Cuchillos: Camino Real — duelo de construcción de mazos para 2 a 4 jugadores en red.
type Pantalla = 'inicio' | 'crear' | 'unirse' | 'practica';

const esTactil = () => typeof window !== 'undefined' && matchMedia('(pointer: coarse)').matches;

export default function App() {
  const qs = new URLSearchParams(location.search);
  const inicial: Pantalla = haySesionRed() || qs.has('sala') ? 'unirse' : 'inicio';
  const [pantalla, setPantalla] = useState<Pantalla>(inicial);
  const [reglas, setReglas] = useState(false);
  const red = useRed(pantalla !== 'inicio');
  useAutoPantallaCompleta();
  // Partida de práctica: en cuanto haya conexión, se crea sola contra una IA y se abre el tutorial
  const practicaHecha = useRef(false);
  useEffect(() => {
    if (pantalla !== 'practica' || !red.conectado || practicaHecha.current) return;
    practicaHecha.current = true;
    const regiones = ['andina', 'caribe', 'pacifica', 'llanos', 'amazonia'];
    red.practica('Aprendiz', regiones[Math.floor(Math.random() * regiones.length)]);
  }, [pantalla, red.conectado]);

  const jugando = pantalla !== 'inicio' && !!red.sala?.enJuego && !!red.estado;
  useSonidos(jugando ? red.estado : null, true, jugando && red.sala ? red.estado?.players[red.sala.miAsiento]?.personaje : undefined);

  const alInicio = () => { setPantalla('inicio'); history.replaceState(null, '', location.pathname); };
  // En celulares, al entrar se pide pantalla completa en horizontal
  const conPantalla = (f: (...a: any[]) => Promise<string | null>) => (...a: any[]) => { if (esTactil()) pantallaCompleta(); return f(...a); };

  if (pantalla !== 'inicio') {
    if (jugando && red.sala) {
      return (
        <Juego s={red.estado!} yo={red.sala.miAsiento} sala={red.sala} dispatch={red.accion} chat={red.chat} enviarChat={t => red.emit('chat', t)}
          onSalir={() => { if (red.estado!.winner !== null) { red.salir(); alInicio(); } else if (confirm('¿Salir de la partida? Puedes volver a entrar desde este dispositivo mientras la partida exista.')) alInicio(); }}
          onNueva={() => { red.salir(); alInicio(); }}
          convertirIA={i => red.emit('convertirIA', { asiento: i })} />
      );
    }
    if (pantalla === 'practica' && !jugando) return <div className="cargando">{red.conectado ? 'Preparando tu partida de práctica…' : 'Conectando con el servidor…'}<small>Jugarás contra una IA con el tutorial abierto.</small><button className="btn sec" onClick={() => { red.salir(); alInicio(); }}>Cancelar</button></div>;
    if (!red.sala && haySesionRed()) {
      return <div className="cargando">{red.conectado ? 'Volviendo a tu partida…' : 'Conectando con el servidor…'}<small>Si el servidor estaba dormido, puede tardar hasta un minuto en despertar.</small><button className="btn sec" onClick={() => { red.salir(); alInicio(); }}>Cancelar</button></div>;
    }
    return <SalaRed conectado={red.conectado} sala={red.sala} chat={red.chat} aviso={red.aviso} limpiarAviso={() => red.setAviso(null)}
      unirse={conPantalla(red.unirse)} crear={conPantalla(red.crear)} modo={pantalla === 'crear' ? 'crear' : 'unirse'} emit={red.emit} salir={red.salir} volver={alInicio} />;
  }
  return (
    <>
      <Inicio onCrear={() => setPantalla('crear')} onUnirse={() => setPantalla('unirse')} onVolver={() => setPantalla('unirse')} onReglas={() => setReglas(true)} onTutorial={() => { pedirTutorial(); practicaHecha.current = false; if (esTactil()) pantallaCompleta(); setPantalla('practica'); }} hayPartida={haySesionRed()} />
      {reglas && <Reglas onCerrar={() => setReglas(false)} />}
      <BotonPantallaCompleta />
    </>
  );
}
