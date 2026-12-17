'use strict';

// Skins visuales. Cada una define su paleta (índices 1–7, como COLORS) y cómo
// se dibuja un bloque. drawBlock() de game.js delega en la skin activa.
// COLORS y highlightColor son globales de game.js: solo se usan al dibujar.

const SKIN_STORAGE_KEY = 'skin';

function roundedRectPath(context, x, y, w, h, radius) {
  context.beginPath();
  context.moveTo(x + radius, y);
  context.arcTo(x + w, y, x + w, y + h, radius);
  context.arcTo(x + w, y + h, x, y + h, radius);
  context.arcTo(x, y + h, x, y, radius);
  context.arcTo(x, y, x + w, y, radius);
  context.closePath();
}

const SKINS = {
  retro: {
    // Aspecto original: la paleta es COLORS y el brillo depende del tema
    get colors() { return COLORS; },
    draw(context, px, py, size, color) {
      context.fillStyle = color;
      context.fillRect(px + 1, py + 1, size - 2, size - 2);
      context.fillStyle = highlightColor;
      context.fillRect(px + 1, py + 1, size - 2, 4);
    },
  },

  neon: {
    colors: [null, '#00f0ff', '#ffe600', '#d94bff', '#39ff6a', '#ff3b5c', '#5b7cff', '#ff9a1f'],
    draw(context, px, py, size, color) {
      context.save(); // restaura shadowBlur y shadowColor tras cada bloque
      context.shadowColor = color;
      context.shadowBlur = 12;
      context.fillStyle = color;
      context.fillRect(px + 3, py + 3, size - 6, size - 6);
      context.shadowBlur = 0;
      context.fillStyle = 'rgba(0,0,0,0.55)';
      context.fillRect(px + 6, py + 6, size - 12, size - 12);
      context.restore();
    },
  },

  pastel: {
    colors: [null, '#a8dee8', '#fbe3a0', '#d6b8e8', '#b9e2bb', '#f4b6b6', '#bcc6f0', '#fbcfa0'],
    draw(context, px, py, size, color) {
      const radius = size / 4;
      context.fillStyle = color;
      roundedRectPath(context, px + 1.5, py + 1.5, size - 3, size - 3, radius);
      context.fill();
      // La pieza fantasma (alpha < 1) necesita un contorno más marcado para verse
      context.strokeStyle = context.globalAlpha < 1 ? '#5c5c78' : 'rgba(0,0,0,0.15)';
      context.lineWidth = 1;
      context.stroke();
      context.fillStyle = 'rgba(255,255,255,0.45)';
      roundedRectPath(context, px + 5, py + 4, size - 10, size / 5, size / 10);
      context.fill();
    },
  },

  pixel: {
    colors: [null, '#29b6c8', '#e8b923', '#9c4dcc', '#4caf50', '#d9453f', '#4a5fc1', '#ef7d1a'],
    draw(context, px, py, size, color) {
      const inner = size - 2;
      const p = inner / 7; // lado de cada "píxel" de la textura
      const x0 = px + 1;
      const y0 = py + 1;
      // [columna, fila, ancho, alto] en píxeles de textura
      const paint = (fill, rects) => {
        context.fillStyle = fill;
        for (const [c, r, w, h] of rects)
          context.fillRect(x0 + c * p, y0 + r * p, w * p, h * p);
      };
      paint(color, [[0, 0, 7, 7]]);
      paint('rgba(255,255,255,0.45)', [[0, 0, 6, 1], [0, 1, 1, 5], [2, 2, 1, 1], [3, 2, 1, 1], [2, 3, 1, 1]]);
      paint('rgba(0,0,0,0.35)', [[1, 6, 6, 1], [6, 1, 1, 5], [4, 3, 1, 1], [3, 4, 1, 1], [4, 4, 1, 1]]);
    },
  },
};

function isSkin(id) {
  return Object.prototype.hasOwnProperty.call(SKINS, id);
}

function loadSkin() {
  try {
    const saved = localStorage.getItem(SKIN_STORAGE_KEY);
    if (isSkin(saved)) return saved;
  } catch (e) {}
  return 'retro';
}

let activeSkin;

// data-skin en <html> permite que skins.css ajuste el fondo y la rejilla
function setSkin(id) {
  activeSkin = SKINS[id];
  document.documentElement.dataset.skin = id;
}

const skinSelect = document.getElementById('skin-select');

skinSelect.value = loadSkin();
setSkin(skinSelect.value);

skinSelect.addEventListener('change', () => {
  const id = skinSelect.value;
  setSkin(id);
  try { localStorage.setItem(SKIN_STORAGE_KEY, id); } catch (e) {}
  skinSelect.blur(); // que las flechas vuelvan a mover la pieza
  // applyTheme relee --grid y redibuja tablero y vista previa, también en pausa
  applyTheme(document.documentElement.dataset.theme, false);
});

// Si se usa con el ratón y el desplegable se cierra sin cambiar nada, el foco se
// queda en el select: la siguiente tecla lo suelta sin mover la selección y llega
// igualmente al juego. Si se llega con Tab, las teclas son del select y no del juego.
let skinOpenedByPointer = false;
skinSelect.addEventListener('pointerdown', () => { skinOpenedByPointer = true; });
skinSelect.addEventListener('blur', () => { skinOpenedByPointer = false; });

skinSelect.addEventListener('keydown', e => {
  if (['Tab', 'Shift'].includes(e.key) || e.ctrlKey || e.metaKey || e.altKey) return;
  if (skinOpenedByPointer) {
    e.preventDefault();
    skinSelect.blur();
  } else {
    e.stopPropagation();
  }
});
