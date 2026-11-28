# Camino Real (de la familia de Arrieros y Cuchillos)

Juego de cartas de construcción de mazos en red para 2 a 4 jugadores (personas o IA). Cada jugador elige una
región de Colombia; las cartas son mitos, animales, comidas y costumbres de cada región.

## Cómo correrlo
```
npm install
npm run dev        # desarrollo (Vite + servidor)
npm run jugar      # compila y abre en http://localhost:3000
npm run simular 500  # simula partidas entre IAs y muestra el balance de héroes
```
Se publica en Render igual que Arrieros y Cuchillos: Build `npm install && npm run build`, Start `npm start`.

## Reglas en corto
- Todos empiezan con 50 de vida y un mazo de 10 cartas: 7 Pesos, 1 Esmeralda, 1 Cuchillo y la carta propia de su región.
- En tu turno juegas cartas, usas campeones, compras del Mercado del Camino (5 cartas) o Aguardiente, y atacas.
- **Aliado:** otra carta de la misma facción en juego activa un efecto extra.
- **Sacrificio ✝:** quitas la carta del juego para un efecto fuerte.
- **Campeones:** se quedan en la mesa y se usan una vez por turno. Los que tienen **guardia** 🛡 deben derribarse primero.
- **Región:** la primera carta de tu región en cada turno cuesta 1 oro menos.
- **Destino ★:** poder de tu región, una vez por partida.
- Desde la ronda 25, cada turno cuesta vida («el camino se hace largo»).
- Gana el último en pie.

## Regiones
- ⛰ **Andina:** vida y guardianes.
- ☀ **Caribe:** oro y robar cartas.
- ☾ **Pacífica:** desterrar y hacer descartar.
- ♞ **Orinoquía:** combate y derribar campeones.
- ❦ **Amazonía:** campeones que se fortalecen entre sí.

## Dónde está cada cosa
- `src/game/data.ts`: todas las cartas y regiones. Para cambiar números, edita aquí.
- `src/game/engine.ts`: reglas.
- `src/game/ai.ts`: IA.
- `src/components/Mesa.tsx`: la mesa.
- `PROMPTS.md`: prompts para generar el arte nuevo con ChatGPT.

## Novedades de la expansión
- 31 cartas nuevas: 4 por región con disparadores (Al entrar, Al descartarla, Al caer, Al comprarla, "descarta para…", drenar vida) y los 11 personajes de Arrieros y Cuchillos como campeones (grupo ✪ Arrieros).
- Ataque estilo Arena: cada carta con combate es un atacante; eliges cuáles y arrastras la flecha hacia un rival o un campeón.
- Campo de batalla: los campeones de cada jugador se quedan visibles en su campo.
- Efectos al poner cartas en la mesa (caída, onda del color de la región, chispas, escudo de guardia).
- Tutorial guiado (primera partida, botón «?» y «Tutorial: partida de práctica» en el inicio).
- Prompts de las cartas nuevas en PROMPTS.md, sección 7.
