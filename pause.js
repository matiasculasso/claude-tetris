'use strict';

// Menú de pausa. Se carga antes que game.js: los globales del juego
// (togglePause, init) solo se usan dentro de handlers.

// Preferencia elegida en el menú; init() no la reinicia y la aplica al empezar partida.
let startLevel = 1;

const pauseMenu = document.getElementById('pause-menu');
const resumeBtn = document.getElementById('resume-btn');
const pauseRestartBtn = document.getElementById('pause-restart-btn');
const pauseControlsBtn = document.getElementById('pause-controls-btn');
const pauseControls = document.getElementById('pause-controls');
const startLevelSelect = document.getElementById('start-level');

function showPauseControls(show) {
  pauseControls.classList.toggle('hidden', !show);
  pauseControlsBtn.setAttribute('aria-expanded', String(show));
  pauseControlsBtn.textContent = show ? 'Ocultar controles' : 'Ver controles';
}

function openPauseMenu() {
  showPauseControls(false);
  startLevelSelect.value = String(startLevel);
  pauseMenu.classList.remove('hidden');
}

function closePauseMenu() {
  // Sin foco en el menú, Space y las flechas no activan botones ni el selector
  if (pauseMenu.contains(document.activeElement)) document.activeElement.blur();
  pauseMenu.classList.add('hidden');
}

for (let n = 1; n <= 10; n++) startLevelSelect.add(new Option(n, n));

resumeBtn.addEventListener('click', () => togglePause());
pauseRestartBtn.addEventListener('click', () => init());
pauseControlsBtn.addEventListener('click', () => {
  showPauseControls(pauseControls.classList.contains('hidden'));
});
startLevelSelect.addEventListener('change', () => {
  startLevel = Number(startLevelSelect.value);
});
