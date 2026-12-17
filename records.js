'use strict';

// Récords locales: top 5, mejor combo y máximo de líneas, guardados en localStorage.
// Se carga antes que game.js; sus globales (animId, loop, lines...) solo se usan
// dentro de funciones que se ejecutan cuando game.js ya está cargado.
(function () {
  const STORAGE_KEY = 'tetris-records';
  const MAX_ENTRIES = 5;
  const DEFAULT_NAME = 'Anónimo';

  const startScreen = document.getElementById('start-screen');
  const startRecords = document.getElementById('start-records');
  const playBtn = document.getElementById('play-btn');
  const overRecords = document.getElementById('overlay-records');
  const badge = document.getElementById('record-badge');
  const nameForm = document.getElementById('record-form');
  const nameInput = document.getElementById('record-name');
  const overTable = document.getElementById('overlay-table');

  let combo = 0;
  let pendingScore = null; // puntuación que entra en el top y aún no se ha guardado
  let savedIndex = -1;     // fila recién guardada, para resaltarla
  let unsaved = null;      // copia en memoria si localStorage no permite escribir

  // ---- Persistencia ----

  function emptyData() {
    return { top: [], bestCombo: 0, maxLines: 0 };
  }

  function toCount(value) {
    return Number.isFinite(value) && value > 0 ? Math.floor(value) : 0;
  }

  function load() {
    if (unsaved) return unsaved;
    try {
      const raw = JSON.parse(localStorage.getItem(STORAGE_KEY)) || {};
      const top = (Array.isArray(raw.top) ? raw.top : [])
        .filter(e => e && typeof e.name === 'string' && toCount(e.score))
        .map(e => ({ name: e.name, score: toCount(e.score) }))
        .sort((a, b) => b.score - a.score)
        .slice(0, MAX_ENTRIES);
      return { top, bestCombo: toCount(raw.bestCombo), maxLines: toCount(raw.maxLines) };
    } catch (e) {
      return emptyData();
    }
  }

  function save(data) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
      unsaved = null;
    } catch (e) {
      unsaved = data;
    }
  }

  // Posición (0-4) que ocuparía la puntuación, o -1 si no entra en el top.
  function rankFor(top, value) {
    if (value <= 0) return -1;
    let i = top.findIndex(e => value > e.score);
    if (i === -1) i = top.length;
    return i < MAX_ENTRIES ? i : -1;
  }

  function commitPending() {
    if (pendingScore === null) return;
    const data = load();
    const rank = rankFor(data.top, pendingScore);
    if (rank !== -1) {
      const name = nameInput.value.trim() || DEFAULT_NAME;
      data.top.splice(rank, 0, { name, score: pendingScore });
      data.top.length = Math.min(data.top.length, MAX_ENTRIES);
      save(data);
    }
    savedIndex = rank;
    pendingScore = null;
    nameForm.hidden = true;
  }

  // ---- Vista ----

  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  function renderTable(container) {
    const data = load();
    const rows = data.top.slice();
    let highlight = savedIndex;
    if (container === startRecords) highlight = -1;
    else if (pendingScore !== null) {
      highlight = rankFor(rows, pendingScore);
      if (highlight !== -1) rows.splice(highlight, 0, { name: 'Tú', score: pendingScore });
    }

    const list = el('ol', 'records-list');
    for (let i = 0; i < MAX_ENTRIES; i++) {
      const entry = rows[i];
      const item = el('li', i === highlight ? 'records-highlight' : '');
      item.append(
        el('span', 'records-pos', `${i + 1}.`),
        el('span', 'records-name', entry ? entry.name : '—'),
        el('span', 'records-score', entry ? entry.score.toLocaleString() : '')
      );
      list.append(item);
    }

    const stats = el('p', 'records-stats');
    stats.append(
      el('span', '', `Mejor combo: ${data.bestCombo}`),
      el('span', '', `Máx. líneas: ${data.maxLines}`)
    );

    container.replaceChildren(list, stats, resetControls());
  }

  // Botón de reset con confirmación dentro de la página.
  function resetControls() {
    const box = el('div', 'records-reset');
    const button = (text, className, onClick) => {
      const b = el('button', `records-btn ${className}`, text);
      b.type = 'button';
      b.addEventListener('click', onClick);
      return b;
    };
    const ask = () => {
      const cancel = button('Cancelar', '', () => idle().focus());
      box.replaceChildren(
        el('span', 'records-question', '¿Borrar récords?'),
        button('Sí, borrar', 'records-danger', resetRecords),
        cancel
      );
      cancel.focus();
    };
    const idle = () => {
      const reset = button('Resetear récords', '', ask);
      box.replaceChildren(reset);
      return reset;
    };
    idle();
    return box;
  }

  function resetRecords() {
    // La partida actual también se descarta: tras resetear la tabla queda vacía.
    pendingScore = null;
    savedIndex = -1;
    badge.hidden = true;
    nameForm.hidden = true;
    save(emptyData());
    renderTable(startRecords);
    renderTable(overTable);
  }

  // ---- API usada por game.js ----

  // Combo = piezas consecutivas que limpian líneas. Se llama antes de sumar `lines`.
  window.registerCombo = function (cleared) {
    if (!cleared) {
      combo = 0;
      return;
    }
    combo++;
    const data = load();
    const total = lines + cleared;
    if (combo > data.bestCombo || total > data.maxLines) {
      data.bestCombo = Math.max(data.bestCombo, combo);
      data.maxLines = Math.max(data.maxLines, total);
      save(data);
    }
  };

  window.recordsNewGame = function () {
    commitPending();
    combo = 0;
    savedIndex = -1;
    nameInput.value = '';
    overRecords.hidden = true;
  };

  window.recordsGameOver = function (finalScore) {
    const rank = rankFor(load().top, finalScore);
    pendingScore = rank === -1 ? null : finalScore;
    badge.hidden = rank === -1;
    badge.textContent = `¡Nuevo récord! Puesto ${rank + 1}`;
    nameForm.hidden = rank === -1;
    overRecords.hidden = false;
    renderTable(overTable);
    if (rank !== -1) nameInput.focus();
  };

  window.showStartScreen = function () {
    cancelAnimationFrame(animId);
    renderTable(startRecords);
    startScreen.classList.remove('hidden');
    playBtn.focus();
  };

  // ---- Eventos ----

  playBtn.addEventListener('click', () => {
    startScreen.classList.add('hidden');
    playBtn.blur();
    dropAccum = 0;
    lastTime = performance.now();
    animId = requestAnimationFrame(loop);
  });

  // Con la pantalla de inicio visible ninguna tecla llega al juego. No se usa
  // preventDefault para que Tab, Enter y Espacio sigan sirviendo en los botones.
  window.addEventListener('keydown', e => {
    if (!startScreen.classList.contains('hidden')) e.stopImmediatePropagation();
  }, true);

  nameForm.addEventListener('submit', e => {
    e.preventDefault();
    commitPending();
    renderTable(overTable);
  });

  // Lo que se escribe en el nombre no son controles del juego. Se ignora la
  // autorrepetición de una tecla que ya estaba pulsada al terminar la partida.
  nameInput.addEventListener('keydown', e => {
    e.stopPropagation();
    if (e.repeat && e.key.length === 1) e.preventDefault();
  });

  // Cerrar o recargar sin guardar tampoco pierde la puntuación.
  window.addEventListener('pagehide', () => {
    if (pendingScore === null) return;
    commitPending();
    renderTable(overTable);
  });
})();
