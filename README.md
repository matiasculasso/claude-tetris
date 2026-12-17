# Tetris

Implementación del clásico **Tetris** en JavaScript vanilla, usando HTML5 Canvas y CSS. Sin dependencias externas, sin frameworks, sin proceso de build: solo abrir y jugar.

![Tech](https://img.shields.io/badge/HTML5-Canvas-orange)
![Tech](https://img.shields.io/badge/CSS3-blueviolet)
![Tech](https://img.shields.io/badge/JavaScript-Vanilla-yellow)

---

## Tabla de contenidos

- [Tetris](#tetris)
  - [Tabla de contenidos](#tabla-de-contenidos)
  - [Qué hace el proyecto](#qué-hace-el-proyecto)
  - [Cómo ejecutar el juego](#cómo-ejecutar-el-juego)
    - [Opción 1: abrir el archivo directamente](#opción-1-abrir-el-archivo-directamente)
    - [Opción 2: servidor local (recomendado)](#opción-2-servidor-local-recomendado)
  - [Controles](#controles)
  - [Cómo funciona](#cómo-funciona)
    - [1. `index.html`](#1-indexhtml)
    - [2. `style.css`](#2-stylecss)
    - [3. `game.js`](#3-gamejs)
    - [Flujo del juego](#flujo-del-juego)
  - [Tecnologías](#tecnologías)
  - [Estructura del proyecto](#estructura-del-proyecto)
  - [Personalización](#personalización)
  - [Licencia](#licencia)

---

## Qué hace el proyecto

Es una versión jugable del Tetris clásico con todas las mecánicas que esperarías:

- Tablero de **10 × 20** celdas.
- Las **7 piezas estándar** (I, O, T, S, Z, J, L) con colores diferenciados.
- **Rotación** con _wall kicks_ básicos (pequeños desplazamientos para que la pieza pueda rotar pegada a la pared).
- **Soft drop** (bajada acelerada) y **hard drop** (caída instantánea).
- **Pieza fantasma** (_ghost piece_): muestra dónde aterrizará la pieza actual.
- **Vista previa** de la siguiente pieza.
- **Sistema de puntuación** clásico de Tetris (100 / 300 / 500 / 800 multiplicado por nivel).
- **Niveles** que aumentan cada 10 líneas y aceleran la caída.
- **Menú de pausa** con reanudar, reiniciar, lista de controles y selector de nivel inicial (1–10).
- **Game Over** con opción de reinicio.
- **Skins visuales** (Retro, Neon, Pastel y Pixel art) seleccionables desde el panel lateral, sin recargar; la elección se recuerda en `localStorage` y es compatible con el tema claro/oscuro.
- **Pantalla de inicio** con los récords y el botón **Jugar**.
- **Récords locales** (en `localStorage`): top 5 con nombre del jugador, mejor combo (piezas consecutivas que limpian líneas) y máximo de líneas en una partida. Si la puntuación entra en el top, se resalta y se pide el nombre (si no se guarda, queda como «Anónimo»). Se pueden borrar con **Resetear récords**, previa confirmación.

---

## Cómo ejecutar el juego

No hay nada que instalar ni compilar. Tienes dos opciones:

### Opción 1: abrir el archivo directamente

```bash
open index.html        # macOS
xdg-open index.html    # Linux
start index.html       # Windows
```

### Opción 2: servidor local (recomendado)

Cualquier servidor estático funciona. Algunos ejemplos:

```bash
# Con Python 3
python3 -m http.server 8000

# Con Node.js (npx)
npx serve .

# Con PHP
php -S localhost:8000
```

Después abre `http://localhost:8000` en el navegador.

---

## Controles

| Tecla     | Acción                            |
| --------- | --------------------------------- |
| `←` / `→` | Mover la pieza horizontalmente    |
| `↑` o `X` | Rotar la pieza en sentido horario |
| `↓`       | Soft drop (bajar más rápido)      |
| `Espacio` | Hard drop (caída instantánea)     |
| `P` o `Esc` | Abrir / cerrar el menú de pausa |

### Menú de pausa

Mientras está abierto, las teclas de juego no hacen nada. Opciones:

- **Reanudar**: vuelve a la partida.
- **Reiniciar**: empieza una partida nueva sin recargar la página.
- **Ver controles**: muestra la lista de teclas.
- **Nivel inicial** (1–10): se aplica a partir de la siguiente partida (no se conserva al recargar).

En la pantalla de inicio las teclas del juego no hacen nada: se empieza con el botón **Jugar**.

---

## Cómo funciona

El juego se compone de estos archivos, que cooperan:

### 1. `index.html`

Define la estructura visual:

- Un `<canvas id="board">` de **300 × 600** píxeles donde se renderiza el tablero.
- Un panel lateral con `SCORE`, `LINES`, `LEVEL`, vista de la siguiente pieza, selector de skin y la lista de controles.
- Un overlay para **GAME OVER** y otro para el menú de **PAUSA**.
- La pantalla de inicio (`#start-screen`).

### 2. `style.css`

Aporta el aspecto visual con estética _dark / retro arcade_: fondo oscuro, tipografía monoespaciada para los marcadores y _backdrop blur_ en los overlays.

### 3. `game.js`

Contiene toda la lógica del juego. A grandes rasgos:

- **Modelo del tablero**: una matriz `ROWS × COLS` donde cada celda guarda `0` (vacía) o un índice de color (1–7) que identifica la pieza.
- **Piezas**: definidas como matrices cuadradas. Para rotar se calcula la transposición + reverso de filas (`rotateCW`).
- **Detección de colisiones** (`collide`): comprueba que ninguna celda de la pieza salga del tablero ni se solape con bloques ya fijados.
- **Wall kicks** (`tryRotate`): si la rotación choca, intenta desplazar la pieza ±1 y ±2 columnas antes de descartar el giro.
- **Game loop** (`loop`): basado en `requestAnimationFrame`, acumula el tiempo transcurrido y baja la pieza una fila cuando se supera `dropInterval`.
- **Limpieza de líneas** (`clearLines`): recorre el tablero de abajo hacia arriba; cada fila completa se elimina y se inserta una vacía en la cima.
- **Puntuación**: usa la tabla clásica `[0, 100, 300, 500, 800]` multiplicada por el nivel actual; el hard drop suma 2 puntos por celda recorrida y el soft drop 1 punto por fila.
- **Nivel y velocidad**: la partida empieza en el nivel inicial elegido y sube uno cada 10 líneas; la velocidad de caída se calcula como `max(100, 1000 − (level − 1) × 90)` milisegundos.
- **Ghost piece** (`ghostY`): proyecta la posición final de la pieza actual hacia abajo y la dibuja con `globalAlpha = 0.2`.

### 4. `skins.js` y `skins.css`

Cada skin de `SKINS` define su paleta (`colors`, índices 1–7) y su función `draw`; `drawBlock` delega en la skin activa, tanto en el tablero como en la vista previa:

| Skin      | Aspecto                                                   |
| --------- | --------------------------------------------------------- |
| Retro     | Bloques cuadrados de color plano (por defecto)            |
| Neon      | Tablero negro y bloques con resplandor (`shadowBlur`)     |
| Pastel    | Colores suaves y esquinas redondeadas                     |
| Pixel art | Textura de píxeles con bisel sobre cada bloque            |

La skin activa se marca con `data-skin` en `<html>`, que `skins.css` usa para el fondo y la rejilla de Neon.

### 5. `pause.js` y `pause.css`

Lógica y estilos del menú de pausa. `pause.js` se carga antes que `game.js` y guarda la preferencia de nivel inicial (`startLevel`).

### 6. `records.js` y `records.css`

Gestionan la pantalla de inicio y los récords: se guardan bajo la clave `tetris-records` de `localStorage`. `records.js` se carga antes que `game.js`, que lo avisa al empezar partida, al fijar cada pieza y al terminar.

### Flujo del juego

```
init()
  ├─ createBoard()                  → matriz vacía
  ├─ next = randomPiece()
  ├─ spawn()                        → mueve next a current y genera nueva next
  └─ requestAnimationFrame(loop)
showStartScreen()                   → detiene el bucle hasta pulsar Jugar
        ↓
   loop(timestamp)
     ├─ acumula dt
     ├─ si dt ≥ dropInterval → baja la pieza o llama a lockPiece()
     ├─ draw()  (grid + tablero + ghost + pieza actual)
     └─ requestAnimationFrame(loop)

   keydown → mover / rotar / soft-drop / hard-drop / pausa
```

Cuando una pieza recién generada ya colisiona al aparecer (`spawn`), se dispara `endGame()` y se muestra el overlay de **Game Over**.

---

## Tecnologías

- **HTML5** — marcado y dos elementos `<canvas>` (tablero y vista previa).
- **CSS3** — _flexbox_, variables de color, `backdrop-filter` y `box-shadow`.
- **JavaScript (ES6+) vanilla** — `const`/`let`, _arrow functions_, _spread operator_, `Array.from`, _template literals_…
- **Canvas 2D API** — para todo el renderizado del juego.
- **`requestAnimationFrame`** — para el bucle de juego sincronizado con el navegador.

**Sin dependencias.** No hay `package.json`, ni bundler, ni transpilador.

---

## Estructura del proyecto

```
03-tetris/
├── index.html      # Estructura del DOM y canvas
├── style.css       # Estilos del juego (temas claro y oscuro)
├── skins.css       # Estilos del selector y de las skins
├── skins.js        # Definición de las skins y su selector
├── game.js         # Lógica del Tetris
├── pause.js        # Menú de pausa
├── pause.css       # Estilos del menú de pausa
├── records.js      # Pantalla de inicio y récords locales
├── records.css     # Estilos de la pantalla de inicio y los récords
└── README.md
```

---

## Personalización

Algunos parámetros fáciles de tunear en `game.js`:

| Constante      | Significado                              | Por defecto           |
| -------------- | ---------------------------------------- | --------------------- |
| `COLS`         | Columnas del tablero                     | `10`                  |
| `ROWS`         | Filas del tablero                        | `20`                  |
| `BLOCK`        | Tamaño en píxeles de cada celda          | `30`                  |
| `COLORS`       | Paleta de la skin Retro por tipo de pieza | 7 colores             |
| `LINE_SCORES`  | Puntos por 1, 2, 3 o 4 líneas eliminadas | `[0,100,300,500,800]` |
| `startLevel`   | Nivel inicial (en `pause.js`)            | `1`                   |
| `speedForLevel` | Fórmula de la velocidad de caída en ms (`1000` en nivel 1) | `max(100, 1000 − (level − 1) × 90)` |

Para añadir una skin, agrega una entrada a `SKINS` en `skins.js` (con `colors` y `draw`) y su `<option>` en `index.html`. Al añadir una pieza, agrega también su color a la lista `colors` de cada skin.

> Si cambias `COLS`, `ROWS` o `BLOCK`, recuerda ajustar también `width` y `height` del `<canvas id="board">` en `index.html` para que coincida (`COLS × BLOCK` × `ROWS × BLOCK`).

---

## Licencia

Proyecto de uso libre con fines educativos y de práctica.
