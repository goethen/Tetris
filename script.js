"use strict";

const COLS = 10;
const ROWS = 20;
const LINE_POINTS = [0, 100, 300, 500, 800];

// How quickly a held key or button repeats, in milliseconds.
// Bigger numbers make the controls less sensitive.
const HOLD_DELAY = 300;  // wait before repeating starts
const HOLD_REPEAT = 130; // gap between repeats
const ROTATE_GAP = 150;  // shortest time between two rotations

// Block themes: seven colours each for dark and light mode, plus a pattern.
const THEMES = {
  classic: {
    label: "Classic",
    dark: ["#5ec8b5", "#f2b84b", "#b79af0", "#8fcf6a", "#f0787a", "#6ea8f5", "#f09a5c"],
    light: ["#1f9482", "#d1930f", "#7d58c9", "#55983a", "#cf4549", "#2f6fc9", "#d56a22"],
  },
  beach: {
    label: "Beach",
    pattern: "wave",
    dark: ["#3fc6d8", "#f3d9a0", "#ff8f7a", "#7fe0c3", "#ffb454", "#4a90d9", "#f7a8b8"],
    light: ["#1593a6", "#c99a45", "#e0604a", "#2fa383", "#e08a14", "#2467b0", "#d3657f"],
  },
  mountains: {
    label: "Mountains",
    pattern: "peak",
    dark: ["#a9c7dc", "#e8eef2", "#8f86c4", "#6fa287", "#c98a76", "#5f87b8", "#c2ad8a"],
    light: ["#6f9ab8", "#8b98a3", "#6a5fa6", "#3f7a5c", "#a85f4a", "#345f94", "#927848"],
  },
  forest: {
    label: "Forest",
    pattern: "leaf",
    dark: ["#5fb87a", "#d9c25a", "#b56a8c", "#a5d05c", "#d9694f", "#4f9e9a", "#b98a5a"],
    light: ["#2f8a4c", "#b3940f", "#93446a", "#6f9a1f", "#bb4630", "#22736f", "#8a5c2c"],
  },
  space: {
    label: "Space",
    pattern: "star",
    dark: ["#58d5f7", "#ffe07a", "#b07cff", "#66e3a4", "#ff6f91", "#6c86ff", "#ff9e5e"],
    light: ["#1488ad", "#bf9206", "#7a3fd6", "#1f935a", "#d0345b", "#3f55d6", "#d2661b"],
  },
};

// Each number also picks the piece's colour from the current theme.
const SHAPES = [
  [[0, 0, 0, 0], [1, 1, 1, 1], [0, 0, 0, 0], [0, 0, 0, 0]],
  [[2, 2], [2, 2]],
  [[0, 3, 0], [3, 3, 3], [0, 0, 0]],
  [[0, 4, 4], [4, 4, 0], [0, 0, 0]],
  [[5, 5, 0], [0, 5, 5], [0, 0, 0]],
  [[6, 0, 0], [6, 6, 6], [0, 0, 0]],
  [[0, 0, 7], [7, 7, 7], [0, 0, 0]],
];

const $ = (id) => document.getElementById(id);
const boardCanvas = $("board");
const nextCanvas = $("next");

let grid = emptyGrid();
let piece = null;
let nextShape = null;
let bag = [];
let score = 0;
let lines = 0;
let level = 1;
let best = Number(load("stackfall-best")) || 0;
let state = "ready"; // ready, playing, paused, over
let lastFall = 0;
let colours = [];
let blockTheme = load("stackfall-blocks");
if (!Object.hasOwn(THEMES, blockTheme)) blockTheme = "classic";

/* ---------- Saved settings ---------- */
function load(key) {
  try { return localStorage.getItem(key); } catch { return null; }
}
function save(key, value) {
  try { localStorage.setItem(key, value); } catch { /* storage unavailable */ }
}

/* ---------- Dark mode: on unless the player has switched it off ---------- */
function setTheme(theme) {
  document.documentElement.dataset.theme = theme;
  $("themeBtn").setAttribute("aria-checked", String(theme === "dark"));
  const css = getComputedStyle(document.documentElement);
  const read = (name) => css.getPropertyValue(name).trim();
  colours = [read("--board"), ...THEMES[blockTheme][theme]];
  colours.grid = read("--grid");
  draw();
}

$("themeBtn").addEventListener("click", (e) => {
  const theme = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
  save("stackfall-theme", theme);
  setTheme(theme);
  if (e.detail) e.currentTarget.blur(); // keep Space free for hard drop
});

/* ---------- Block themes ---------- */
const picker = $("blockTheme");
for (const [id, theme] of Object.entries(THEMES)) picker.add(new Option(theme.label, id));
picker.value = blockTheme;
picker.addEventListener("change", () => {
  blockTheme = picker.value;
  save("stackfall-blocks", blockTheme);
  setTheme(document.documentElement.dataset.theme);
  picker.blur(); // give the arrow keys back to the game
});

/* ---------- Sound ---------- */
let soundOn = false;
let audio = null;
function beep(freq, length = 0.08) {
  if (!soundOn) return;
  const osc = audio.createOscillator();
  const gain = audio.createGain();
  osc.type = "triangle";
  osc.frequency.value = freq;
  gain.gain.setValueAtTime(0.12, audio.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + length);
  osc.connect(gain).connect(audio.destination);
  osc.start();
  osc.stop(audio.currentTime + length);
}
$("soundBtn").addEventListener("click", (e) => {
  soundOn = !soundOn;
  if (soundOn) {
    audio = audio || new AudioContext();
    audio.resume();
    beep(520);
  }
  e.currentTarget.textContent = soundOn ? "Sound on" : "Sound off";
  e.currentTarget.setAttribute("aria-pressed", String(soundOn));
  if (e.detail) e.currentTarget.blur();
});

/* ---------- Game rules ---------- */
function emptyGrid() {
  return Array.from({ length: ROWS }, () => Array(COLS).fill(0));
}

// Deal all seven pieces in a random order before repeating any.
function drawShape() {
  if (!bag.length) {
    bag = [...SHAPES];
    for (let i = bag.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [bag[i], bag[j]] = [bag[j], bag[i]];
    }
  }
  return bag.pop();
}

function spawn() {
  const cells = nextShape;
  nextShape = drawShape();
  const y = cells.length === 4 ? -1 : 0;
  piece = { cells, x: Math.floor((COLS - cells.length) / 2), y };
  if (!fits(piece.cells, piece.x, piece.y)) gameOver();
}

function fits(cells, x, y) {
  return cells.every((row, r) => row.every((v, c) => {
    if (!v) return true;
    const cx = x + c;
    const cy = y + r;
    return cx >= 0 && cx < COLS && cy < ROWS && (cy < 0 || !grid[cy][cx]);
  }));
}

function move(dx, dy) {
  if (!fits(piece.cells, piece.x + dx, piece.y + dy)) return false;
  piece.x += dx;
  piece.y += dy;
  return true;
}

function rotate() {
  const turned = piece.cells[0].map((_, c) => piece.cells.map((row) => row[c]).reverse());
  // If the turn is blocked, try nudging the piece sideways or up.
  for (const [dx, dy] of [[0, 0], [-1, 0], [1, 0], [0, -1], [-2, 0], [2, 0]]) {
    if (fits(turned, piece.x + dx, piece.y + dy)) {
      piece.cells = turned;
      piece.x += dx;
      piece.y += dy;
      beep(440, 0.05);
      return;
    }
  }
}

function lock() {
  let aboveTop = false;
  piece.cells.forEach((row, r) => row.forEach((v, c) => {
    if (!v) return;
    if (piece.y + r < 0) aboveTop = true;
    else grid[piece.y + r][piece.x + c] = v;
  }));
  if (aboveTop) return gameOver();

  const kept = grid.filter((row) => row.some((v) => !v));
  const cleared = ROWS - kept.length;
  if (cleared) {
    while (kept.length < ROWS) kept.unshift(Array(COLS).fill(0));
    grid = kept;
    score += LINE_POINTS[cleared] * level;
    lines += cleared;
    level = Math.floor(lines / 10) + 1;
    beep(500 + cleared * 120, 0.2);
  } else {
    beep(180, 0.06);
  }
  spawn();
}

function stepDown() {
  lastFall = performance.now();
  if (move(0, 1)) return true;
  lock();
  return false;
}

function landingY() {
  let y = piece.y;
  while (fits(piece.cells, piece.x, y + 1)) y++;
  return y;
}

function act(name) {
  if (state !== "playing") return;
  if (name === "left") move(-1, 0);
  if (name === "right") move(1, 0);
  if (name === "rotate") rotate();
  if (name === "down" && stepDown()) score += 1;
  if (name === "drop") {
    const y = landingY();
    score += (y - piece.y) * 2;
    piece.y = y;
    stepDown();
  }
  updateStats();
  draw();
}

/* ---------- Start, pause, game over ---------- */
function start() {
  grid = emptyGrid();
  bag = [];
  score = 0;
  lines = 0;
  level = 1;
  nextShape = drawShape();
  state = "playing";
  spawn();
  resumeLoop();
}

function resumeLoop() {
  state = "playing";
  $("overlay").hidden = true;
  $("pauseBtn").disabled = false;
  $("pauseBtn").textContent = "Pause";
  document.activeElement?.blur();
  lastFall = performance.now();
  updateStats();
  draw();
  requestAnimationFrame(loop);
}

function togglePause() {
  if (state === "playing") {
    state = "paused";
    $("pauseBtn").textContent = "Resume";
    showOverlay("Paused", "Your game is waiting.", "Resume");
  } else if (state === "paused") {
    resumeLoop();
  }
}

function gameOver() {
  state = "over";
  const isBest = score > best;
  if (isBest) {
    best = score;
    save("stackfall-best", best);
  }
  $("pauseBtn").disabled = true;
  beep(110, 0.5);
  showOverlay("Game over", isBest ? `New best: ${score}` : `You scored ${score}`, "Play again");
}

function showOverlay(title, text, button) {
  $("overlayTitle").textContent = title;
  $("overlayText").textContent = text;
  $("mainBtn").textContent = button;
  $("overlay").hidden = false;
}

function mainAction() {
  if (state === "paused") resumeLoop();
  else if (state !== "playing") start();
}

let frameId = 0;
function loop(now) {
  cancelAnimationFrame(frameId);
  if (state !== "playing") return;
  const delay = Math.max(80, 800 * 0.85 ** (level - 1));
  if (now - lastFall >= delay) {
    stepDown();
    updateStats();
    draw();
  }
  frameId = requestAnimationFrame(loop);
}

/* ---------- Drawing ---------- */
function updateStats() {
  $("score").textContent = score;
  $("level").textContent = level;
  $("lines").textContent = lines;
  $("best").textContent = Math.max(best, score);
}

// Match the canvas to its on-screen size so blocks stay sharp.
function prepare(canvas) {
  const ratio = window.devicePixelRatio || 1;
  const w = canvas.clientWidth;
  const h = canvas.clientHeight;
  canvas.width = Math.round(w * ratio);
  canvas.height = Math.round(h * ratio);
  const ctx = canvas.getContext("2d");
  ctx.scale(ratio, ratio);
  return { ctx, w, h };
}

function block(ctx, x, y, size, colour, ghost) {
  const gap = size * 0.05;
  ctx.beginPath();
  ctx.roundRect(x + gap, y + gap, size - gap * 2, size - gap * 2, size * 0.06);
  if (ghost) {
    ctx.globalAlpha = 0.28;
    ctx.fillStyle = colour;
    ctx.fill();
    ctx.globalAlpha = 1;
    return;
  }
  ctx.fillStyle = colour;
  ctx.fill();
  if (colour !== colours.grid) pattern(ctx, x, y, size);
}

// A simple darker shape on each block to match the theme.
function pattern(ctx, x, y, size) {
  const kind = THEMES[blockTheme].pattern;
  if (!kind) return;
  const px = (n) => x + n * size;
  const py = (n) => y + n * size;
  ctx.fillStyle = "rgba(0, 0, 0, 0.2)";
  ctx.beginPath();
  if (kind === "wave") {
    ctx.moveTo(px(0.05), py(0.6));
    ctx.bezierCurveTo(px(0.35), py(0.3), px(0.6), py(0.85), px(0.95), py(0.5));
    ctx.lineTo(px(0.95), py(0.95));
    ctx.lineTo(px(0.05), py(0.95));
  } else if (kind === "peak") {
    ctx.moveTo(px(0.05), py(0.95));
    ctx.lineTo(px(0.38), py(0.32));
    ctx.lineTo(px(0.58), py(0.68));
    ctx.lineTo(px(0.7), py(0.52));
    ctx.lineTo(px(0.95), py(0.95));
  } else if (kind === "leaf") {
    ctx.moveTo(px(0.24), py(0.76));
    ctx.quadraticCurveTo(px(0.2), py(0.24), px(0.76), py(0.24));
    ctx.quadraticCurveTo(px(0.8), py(0.8), px(0.24), py(0.76));
  } else if (kind === "star") {
    ctx.moveTo(px(0.5), py(0.18));
    ctx.quadraticCurveTo(px(0.56), py(0.44), px(0.82), py(0.5));
    ctx.quadraticCurveTo(px(0.56), py(0.56), px(0.5), py(0.82));
    ctx.quadraticCurveTo(px(0.44), py(0.56), px(0.18), py(0.5));
    ctx.quadraticCurveTo(px(0.44), py(0.44), px(0.5), py(0.18));
  }
  ctx.fill();
}

function draw() {
  const { ctx, w, h } = prepare(boardCanvas);
  const size = w / COLS;
  ctx.fillStyle = colours[0];
  ctx.fillRect(0, 0, w, h);
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      block(ctx, c * size, r * size, size, grid[r][c] ? colours[grid[r][c]] : colours.grid);
    }
  }
  if (piece && state !== "ready") {
    const paint = (top, ghost) => piece.cells.forEach((row, r) => row.forEach((v, c) => {
      if (v && top + r >= 0) block(ctx, (piece.x + c) * size, (top + r) * size, size, colours[v], ghost);
    }));
    if (state !== "over") paint(landingY(), true);
    paint(piece.y, false);
  }

  const n = prepare(nextCanvas);
  if (!nextShape) return;
  const rows = nextShape.filter((row) => row.some(Boolean));
  const s = Math.min(n.w / 4.4, n.h / 2.4);
  const left = (n.w - rows[0].length * s) / 2;
  const top = (n.h - rows.length * s) / 2;
  rows.forEach((row, r) => row.forEach((v, c) => {
    if (v) block(n.ctx, left + c * s, top + r * s, s, colours[v]);
  }));
}

/* ---------- Controls ---------- */
let holdTimer = 0;
let heldKey = null;
let lastRotate = 0;

// Act once straight away, then repeat at a steady pace while held.
function press(name) {
  release();
  if (name === "rotate") {
    const now = performance.now();
    if (now - lastRotate < ROTATE_GAP) return;
    lastRotate = now;
  }
  act(name);
  if (name === "rotate" || name === "drop") return;
  const current = piece;
  const repeat = () => {
    // A held soft drop stops when the piece lands, so the next one isn't rushed.
    if (state !== "playing" || (name === "down" && piece !== current)) return;
    act(name);
    holdTimer = setTimeout(repeat, HOLD_REPEAT);
  };
  holdTimer = setTimeout(repeat, HOLD_DELAY);
}

function release() {
  clearTimeout(holdTimer);
}

const KEYS = {
  ArrowLeft: "left", KeyA: "left",
  ArrowRight: "right", KeyD: "right",
  ArrowUp: "rotate", KeyW: "rotate",
  ArrowDown: "down", KeyS: "down",
  Space: "drop",
};

document.addEventListener("keydown", (e) => {
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  if (e.target instanceof HTMLSelectElement) return;
  const onButton = e.target instanceof HTMLButtonElement;
  if (onButton && (e.code === "Space" || e.code === "Enter")) return;
  if (e.code === "KeyP" || e.code === "Escape") {
    if (!e.repeat) togglePause();
    return;
  }
  if (e.code === "Enter") {
    mainAction();
    return;
  }
  const name = KEYS[e.code];
  if (!name) return;
  e.preventDefault(); // stop the page scrolling
  if (e.repeat) return; // press() does its own, slower repeating
  heldKey = e.code;
  press(name);
});

document.addEventListener("keyup", (e) => {
  if (e.code === heldKey) release();
});
window.addEventListener("blur", release);

// Touch buttons
document.querySelectorAll("[data-act]").forEach((btn) => {
  btn.addEventListener("pointerdown", (e) => {
    e.preventDefault();
    press(btn.dataset.act);
  });
  for (const type of ["pointerup", "pointerleave", "pointercancel"]) btn.addEventListener(type, release);
  btn.addEventListener("contextmenu", (e) => e.preventDefault());
  btn.addEventListener("click", (e) => { if (!e.detail) act(btn.dataset.act); }); // keyboard use
});

$("mainBtn").addEventListener("click", mainAction);
$("pauseBtn").addEventListener("click", togglePause);
window.addEventListener("resize", draw);
document.addEventListener("visibilitychange", () => {
  if (document.hidden && state === "playing") togglePause();
});

setTheme(load("stackfall-theme") === "light" ? "light" : "dark");
updateStats();
