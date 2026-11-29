import { FACCIONES, IMG } from '../game/data';
import { Ico, LEYENDA } from './Iconos';

export function Reglas({ onCerrar }: { onCerrar: () => void }) {
  return (
    <div className="cr-decision" onClick={onCerrar}>
      <div className="cr-decision-caja reglas" onClick={e => e.stopPropagation()}>
        <h2>Cómo se juega Camino Real</h2>
        <p><b>El viaje:</b> cada jugador elige una región de Colombia y recorre el Camino Real. Cada carta es de una región, con sus mitos, animales, comidas y costumbres. Tu región te da su carta propia, un Destino y un descuento: tu primera carta de tu región en cada turno cuesta 1 oro menos.</p>
        <p><b>Objetivo:</b> dejar a los demás arrieros sin vida. Todos empiezan con 50. Gana el último en pie (de 2 a 4 jugadores).</p>
        <p><b>Tu mazo:</b> empiezas con 10 cartas: 7 Pesos de oro, 1 Esmeralda, 1 Cuchillo y la carta propia de tu región. Cada turno juegas tu mano de 5 cartas.</p>
        <p><b>En tu turno</b>, en el orden que quieras:</p>
        <ul>
          <li><b>Juega cartas</b> de tu mano: dan <Ico id="oro" /> oro, <Ico id="combate" /> combate, <Ico id="vida" /> vida y otros efectos (abajo está qué significa cada ícono).</li>
          <li><b>Compra</b> cartas del Mercado del Camino con tu oro. Van a tu descarte y saldrán más adelante: así tu mazo se vuelve más fuerte.</li>
          <li><b>Aguardiente:</b> cuesta 2 y siempre está a la venta, aunque el mercado no te sirva. Al jugarla da 2 de oro; si la sacrificas da 3 de combate y sale de tu mazo. Es la compra segura para no perder oro y un buen golpe final.</li>
          <li><b>Ataca</b> con tu combate: a un rival (le quitas vida) o a sus campeones (los derribas pagando su defensa). Si un rival tiene un campeón con <b>guardia</b> <Ico id="guardia" />, debes derribarlo primero.</li>
          <li><b>Campeones:</b> se quedan en la mesa turno tras turno. Tócalos una vez por turno para usar su efecto <Ico id="usar" />.</li>
          <li><b>Aliados:</b> si tienes en juego otra carta de la misma facción, se activa su efecto de aliado.</li>
          <li><b>Sacrificio <Ico id="sacrificio" />:</b> algunas cartas se pueden quitar del juego para un efecto fuerte.</li>
          <li><b>Destino <Ico id="destino" />:</b> cada región tiene un poder especial que usa una sola vez en la partida.</li>
          <li><b>Ver una carta en grande:</b> haz doble clic (o dos toques) sobre cualquier carta. Con un solo clic la juegas, la compras o la usas.</li>
          <li><b>Atacar:</b> cada carta que te dio combate muestra <Ico id="ataque" /> y su número. Toca las que quieras y arrastra la flecha hacia un rival o un campeón. Desde el contador de combate atacas con todo.</li>
          <li><b>Disparadores:</b> <i>Al entrar</i> (al poner el campeón), <i>Al descartarla</i> (si la descartas de tu mano), <i>Al caer</i> (cuando derriban al campeón) y <i>Al comprarla</i>. El oro o combate que ganes fuera de tu turno se guarda para tu próximo turno.</li>
          <li><b>Los Arrieros <Ico id="arrieros" />:</b> los personajes de Arrieros y Cuchillos aparecen como campeones; se ayudan entre ellos como aliados.</li>
        </ul>
        <p>Al terminar el turno, el oro y el combate que no usaste se pierden, todo lo jugado va al descarte y robas 5 cartas nuevas. Cuando se acaba tu mazo, barajas el descarte.</p>
        <h3 className="reglas-sub">Qué significa cada ícono</h3>
        <div className="reglas-iconos">
          {LEYENDA.map(g => (
            <section key={g.grupo}>
              <h4>{g.grupo}</h4>
              <div className="reglas-iconos-grid">
                {g.items.map(([id, nombre, txt]) => (
                  <div key={id} className="reglas-ico"><Ico id={id} /><div><b>{nombre}</b><span>{txt}</span></div></div>
                ))}
              </div>
            </section>
          ))}
        </div>
        <div className="reglas-facciones">
          {Object.values(FACCIONES).map(f => <div key={f.nombre} style={{ borderColor: f.color }}><b style={{ color: f.color }}>{f.icono} {f.nombre}</b><span>{f.lema}</span></div>)}
        </div>
        <button className="btn grande" onClick={onCerrar}>¡A jugar!</button>
      </div>
    </div>
  );
}
