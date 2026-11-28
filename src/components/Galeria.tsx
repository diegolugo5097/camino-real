// Galería de todas las cartas (se abre con ?galeria en la dirección). Útil para revisar el arte y el diseño.
import { AGUARDIENTE, FACCIONES, INICIALES, MERCADO, PERSONAJES } from '../game/data';
import { Carta } from './Carta';

export function Galeria() {
  const grupos = [
    ...(['andina', 'caribe', 'pacifica', 'llanos', 'amazonia', 'arrieros'] as const).map(f => ({ t: `${FACCIONES[f].icono} ${FACCIONES[f].nombre}`, cs: MERCADO.filter(c => c.faccion === f).map(c => c.id) })),
    { t: 'Neutrales e iniciales', cs: [AGUARDIENTE.id, ...INICIALES.map(c => c.id), ...MERCADO.filter(c => !c.faccion).map(c => c.id)] },
    { t: 'Cartas propias de cada región', cs: PERSONAJES.map(p => p.propia.id) },
  ];
  return (
    <div className="cs-sala galeria">
      <div className="cs-franja" />
      <h1 className="gal-tit">Todas las cartas de Camino Real</h1>
      {grupos.map(g => (
        <section key={g.t}>
          <h2 className="gal-sub">{g.t} <small>({g.cs.length})</small></h2>
          <div className="gal-grid">{g.cs.map(id => <Carta key={id} id={id} w={210} />)}</div>
        </section>
      ))}
    </div>
  );
}
