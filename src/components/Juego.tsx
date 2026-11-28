import { GameState, Action } from '../game/engine';
import { SalaInfo, Mensaje } from '../net/red';
import { Escenario, BotonPantallaCompleta, GirarAviso } from './Pantalla';
import { Mesa } from './Mesa';

export function Juego(props: {
  s: GameState; yo: number; sala: SalaInfo; dispatch: (a: Action) => void; chat: Mensaje[]; enviarChat: (t: string) => void;
  onSalir: () => void; onNueva: () => void; convertirIA: (i: number) => void;
}) {
  return (
    <>
      <Escenario><Mesa {...props} /></Escenario>
      <BotonPantallaCompleta />
      <GirarAviso />
    </>
  );
}
