"use strict";

/* All the zine artwork: theme colours, block stamps and the page background.
   Each theme has:
     paper  - the colour of the copy paper, in light and dark mode
     inks   - the two spot colours used for the background picture
     blocks - [colour, stamp] for each of the seven pieces */
const THEMES = {
  classic: {
    label: "Classic",
    paper: { light: "#f5cf4f", dark: "#201c33" },
    inks: ["#ff5a4f", "#3fb8af"],
    blocks: [["#ff5a4f", "dots"], ["#ffd23f", "cross"], ["#3fb8af", "stripes"], ["#ff8fc2", "zigzag"], ["#5b8def", "check"], ["#9ad14b", "ring"], ["#f28f3b", "star"]],
  },
  beach: {
    label: "Beach",
    paper: { light: "#f9b8c4", dark: "#12293b" },
    inks: ["#ff7058", "#2ec4d6"],
    blocks: [["#2ec4d6", "wave"], ["#ffd166", "sun"], ["#ff7058", "stripes"], ["#8fe0c8", "palm"], ["#ff9e3d", "starfish"], ["#5c98ec", "fish"], ["#ff9ebb", "dots"]],
  },
  mountains: {
    label: "Mountains",
    paper: { light: "#b7d6e8", dark: "#1b2039" },
    inks: ["#ef7d5a", "#8478d8"],
    blocks: [["#8fc1e3", "snow"], ["#f1eee4", "peak"], ["#a58fe0", "zigzag"], ["#6fb58f", "tree"], ["#ef7d5a", "sun"], ["#6d9add", "moon"], ["#e3bd6a", "dots"]],
  },
  forest: {
    label: "Forest",
    paper: { light: "#bfdba8", dark: "#14291f" },
    inks: ["#e8603c", "#4fae6a"],
    blocks: [["#4fae6a", "tree"], ["#f0cf4a", "sun"], ["#e07fa6", "mushroom"], ["#b5d94c", "leaf"], ["#ec6a47", "dots"], ["#4bb0a8", "moon"], ["#cf9355", "ring"]],
  },
  space: {
    label: "Space",
    paper: { light: "#c9b9f0", dark: "#17122e" },
    inks: ["#ff5f8f", "#4fd8f5"],
    blocks: [["#4fd8f5", "planet"], ["#ffe45c", "star"], ["#b583ff", "ring"], ["#5fe0a0", "ufo"], ["#ff6f9a", "dots"], ["#8c9fff", "moon"], ["#ff9447", "sun"]],
  },
  city: {
    label: "City",
    paper: { light: "#f6b26b", dark: "#1d1b2e" },
    inks: ["#e94f64", "#4a9fd8"],
    blocks: [["#4a9fd8", "tower"], ["#ffd84d", "taxi"], ["#e9657a", "check"], ["#7fd1ae", "stripes"], ["#f58a42", "bolt"], ["#a993ea", "moon"], ["#f4a6c0", "dots"]],
  },
  desert: {
    label: "Desert",
    paper: { light: "#f3d08b", dark: "#2e1a2b" },
    inks: ["#e8643c", "#3fa796"],
    blocks: [["#3fb39f", "cactus"], ["#f7c948", "sun"], ["#e8714a", "zigzag"], ["#d98cc0", "skull"], ["#f2a65a", "peak"], ["#7da7e0", "moon"], ["#c9b27c", "dots"]],
  },
  deepsea: {
    label: "Deep Sea",
    paper: { light: "#8fd6cf", dark: "#0c2233" },
    inks: ["#ff7a59", "#4d8fe0"],
    blocks: [["#5a9cee", "wave"], ["#ffc94d", "fish"], ["#ff8566", "starfish"], ["#c79bf2", "jelly"], ["#4fc9b5", "bubbles"], ["#ff9cc0", "ring"], ["#b9d95a", "anchor"]],
  },
  spooky: {
    label: "Spooky",
    paper: { light: "#f79a4b", dark: "#1a1226" },
    inks: ["#ff7a1f", "#8a5fd6"],
    blocks: [["#a27cf0", "bat"], ["#ff8c33", "pumpkin"], ["#f2efe2", "ghost"], ["#9bd64f", "skull"], ["#ffd23f", "moon"], ["#f0607c", "bolt"], ["#58c4c0", "web"]],
  },
  sweets: {
    label: "Sweets",
    paper: { light: "#ffc2dc", dark: "#2d1730" },
    inks: ["#ff5f9e", "#4fc4b8"],
    blocks: [["#ff8fbc", "donut"], ["#ffe07a", "cone"], ["#5fd0c2", "candy"], ["#ff6b6b", "cherry"], ["#b79bf5", "dots"], ["#ffa861", "stripes"], ["#8ec5ff", "star"]],
  },
};

const INK = { light: "#17141a", dark: "#f3efe4" };
const TAU = Math.PI * 2;

/* ---------- Block stamps ----------
   Drawn in black on a 1 x 1 square, then scaled to the block. */
function poly(ctx, points) {
  ctx.beginPath();
  points.forEach(([x, y]) => ctx.lineTo(x, y));
  ctx.closePath();
  ctx.fill();
}
function disc(ctx, x, y, r) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, TAU);
  ctx.fill();
}
function burst(ctx, x, y, points, outer, inner) {
  const p = [];
  for (let i = 0; i < points * 2; i++) {
    const a = (i / (points * 2)) * TAU - TAU / 4;
    const r = i % 2 ? inner : outer;
    p.push([x + Math.cos(a) * r, y + Math.sin(a) * r]);
  }
  poly(ctx, p);
}
function strokeLine(ctx, points, width) {
  ctx.lineWidth = width;
  ctx.beginPath();
  points.forEach(([x, y]) => ctx.lineTo(x, y));
  ctx.stroke();
}

// Cut a shape back out of a stamp, so the block's colour shows through.
function cut(ctx, drawHole) {
  ctx.globalCompositeOperation = "destination-out";
  drawHole();
  ctx.globalCompositeOperation = "source-over";
}

const STAMPS = {
  dots(ctx) {
    // Halftone: dots grow from top to bottom.
    for (let r = 0; r < 4; r++) {
      for (let c = 0; c < 4; c++) disc(ctx, 0.17 + c * 0.22, 0.17 + r * 0.22, 0.03 + r * 0.022);
    }
  },
  cross(ctx) {
    ctx.fillRect(0.41, 0.2, 0.18, 0.6);
    ctx.fillRect(0.2, 0.41, 0.6, 0.18);
  },
  stripes(ctx) {
    for (const x of [0.16, 0.42, 0.68]) ctx.fillRect(x, 0, 0.15, 1);
  },
  zigzag(ctx) {
    for (const y of [0.22, 0.5, 0.78]) {
      strokeLine(ctx, [[0, y + 0.08], [0.25, y - 0.08], [0.5, y + 0.08], [0.75, y - 0.08], [1, y + 0.08]], 0.09);
    }
  },
  check(ctx) {
    for (let r = 0; r < 4; r++) for (let c = r % 2; c < 4; c += 2) ctx.fillRect(c / 4, r / 4, 0.25, 0.25);
  },
  ring(ctx) {
    ctx.lineWidth = 0.09;
    for (const r of [0.16, 0.34]) {
      ctx.beginPath();
      ctx.arc(0.5, 0.5, r, 0, TAU);
      ctx.stroke();
    }
  },
  star(ctx) { burst(ctx, 0.5, 0.52, 5, 0.38, 0.16); },
  starfish(ctx) { burst(ctx, 0.5, 0.52, 5, 0.4, 0.12); disc(ctx, 0.5, 0.52, 0.17); },
  sun(ctx) {
    burst(ctx, 0.5, 0.5, 10, 0.4, 0.25);
    ctx.globalCompositeOperation = "destination-out";
    disc(ctx, 0.5, 0.5, 0.16);
    ctx.globalCompositeOperation = "source-over";
  },
  wave(ctx) {
    ctx.lineWidth = 0.09;
    for (const y of [0.27, 0.52, 0.77]) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.bezierCurveTo(0.17, y - 0.2, 0.33, y + 0.2, 0.5, y);
      ctx.bezierCurveTo(0.67, y - 0.2, 0.83, y + 0.2, 1, y);
      ctx.stroke();
    }
  },
  palm(ctx) {
    ctx.lineWidth = 0.09;
    ctx.beginPath();
    ctx.moveTo(0.42, 0.9);
    ctx.quadraticCurveTo(0.44, 0.6, 0.53, 0.4);
    ctx.stroke();
    for (const [x, y] of [[0.12, 0.5], [0.22, 0.17], [0.56, 0.1], [0.86, 0.24], [0.9, 0.56]]) {
      ctx.beginPath();
      ctx.moveTo(0.53, 0.42);
      ctx.quadraticCurveTo((x + 0.53) / 2, Math.min(y, 0.42) - 0.12, x, y);
      ctx.quadraticCurveTo((x + 0.53) / 2, Math.min(y, 0.42) + 0.08, 0.53, 0.42);
      ctx.fill();
    }
  },
  fish(ctx) {
    ctx.beginPath();
    ctx.moveTo(0.1, 0.5);
    ctx.quadraticCurveTo(0.38, 0.12, 0.68, 0.5);
    ctx.quadraticCurveTo(0.38, 0.88, 0.1, 0.5);
    ctx.fill();
    poly(ctx, [[0.6, 0.5], [0.9, 0.26], [0.9, 0.74]]);
    ctx.globalCompositeOperation = "destination-out";
    disc(ctx, 0.27, 0.45, 0.05);
    ctx.globalCompositeOperation = "source-over";
  },
  peak(ctx) {
    poly(ctx, [[0, 0.88], [0.36, 0.18], [0.72, 0.88]]);
    poly(ctx, [[0.62, 0.62], [0.72, 0.42], [1, 0.88], [0.76, 0.88]]);
    ctx.globalCompositeOperation = "destination-out";
    poly(ctx, [[0.36, 0.28], [0.25, 0.5], [0.33, 0.44], [0.38, 0.54], [0.42, 0.44], [0.48, 0.5]]);
    ctx.globalCompositeOperation = "source-over";
  },
  snow(ctx) {
    for (let i = 0; i < 3; i++) {
      const a = (i / 3) * Math.PI + Math.PI / 6;
      const x = Math.cos(a);
      const y = Math.sin(a);
      strokeLine(ctx, [[0.5 - x * 0.38, 0.5 - y * 0.38], [0.5 + x * 0.38, 0.5 + y * 0.38]], 0.08);
      for (const s of [-1, 1]) disc(ctx, 0.5 + x * 0.34 * s, 0.5 + y * 0.34 * s, 0.075);
    }
  },
  tree(ctx) {
    poly(ctx, [[0.5, 0.08], [0.72, 0.38], [0.28, 0.38]]);
    poly(ctx, [[0.5, 0.26], [0.78, 0.6], [0.22, 0.6]]);
    poly(ctx, [[0.5, 0.46], [0.84, 0.8], [0.16, 0.8]]);
    ctx.fillRect(0.44, 0.78, 0.12, 0.14);
  },
  moon(ctx) {
    ctx.beginPath();
    ctx.arc(0.48, 0.5, 0.36, 0.7, TAU - 0.7);
    ctx.quadraticCurveTo(0.42, 0.5, 0.48 + 0.36 * Math.cos(0.7), 0.5 + 0.36 * Math.sin(0.7));
    ctx.fill();
  },
  leaf(ctx) {
    ctx.beginPath();
    ctx.moveTo(0.18, 0.82);
    ctx.quadraticCurveTo(0.1, 0.16, 0.84, 0.16);
    ctx.quadraticCurveTo(0.86, 0.86, 0.18, 0.82);
    ctx.fill();
    ctx.globalCompositeOperation = "destination-out";
    strokeLine(ctx, [[0.2, 0.8], [0.7, 0.3]], 0.06);
    ctx.globalCompositeOperation = "source-over";
  },
  mushroom(ctx) {
    ctx.beginPath();
    ctx.arc(0.5, 0.52, 0.38, Math.PI, 0);
    ctx.fill();
    ctx.fillRect(0.4, 0.5, 0.2, 0.36);
    ctx.globalCompositeOperation = "destination-out";
    disc(ctx, 0.34, 0.4, 0.07);
    disc(ctx, 0.56, 0.29, 0.07);
    disc(ctx, 0.71, 0.43, 0.05);
    ctx.globalCompositeOperation = "source-over";
  },
  planet(ctx) {
    disc(ctx, 0.5, 0.5, 0.25);
    ctx.lineWidth = 0.07;
    ctx.beginPath();
    ctx.ellipse(0.5, 0.5, 0.43, 0.13, -0.4, 0, TAU);
    ctx.stroke();
  },
  ufo(ctx) {
    ctx.beginPath();
    ctx.arc(0.5, 0.45, 0.2, Math.PI, 0);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(0.5, 0.54, 0.42, 0.14, 0, 0, TAU);
    ctx.fill();
    for (const x of [0.28, 0.5, 0.72]) disc(ctx, x, 0.79, 0.05);
  },
  tower(ctx) {
    ctx.fillRect(0.12, 0.4, 0.3, 0.52);
    ctx.fillRect(0.46, 0.14, 0.42, 0.78);
    cut(ctx, () => {
      for (const y of [0.24, 0.42, 0.6]) for (const x of [0.54, 0.7]) ctx.fillRect(x, y, 0.1, 0.1);
      for (const y of [0.5, 0.68]) ctx.fillRect(0.22, y, 0.1, 0.09);
    });
  },
  taxi(ctx) {
    poly(ctx, [[0.08, 0.7], [0.08, 0.5], [0.24, 0.47], [0.34, 0.27], [0.68, 0.27], [0.79, 0.47], [0.92, 0.52], [0.92, 0.7]]);
    ctx.fillRect(0.43, 0.17, 0.16, 0.08);
    for (const x of [0.28, 0.72]) disc(ctx, x, 0.72, 0.11);
    cut(ctx, () => {
      poly(ctx, [[0.33, 0.46], [0.39, 0.34], [0.48, 0.34], [0.48, 0.46]]);
      poly(ctx, [[0.54, 0.46], [0.54, 0.34], [0.64, 0.34], [0.7, 0.46]]);
      for (const x of [0.28, 0.72]) disc(ctx, x, 0.72, 0.045);
    });
  },
  bolt(ctx) { poly(ctx, [[0.6, 0.06], [0.2, 0.56], [0.46, 0.56], [0.36, 0.94], [0.8, 0.4], [0.53, 0.4]]); },
  cactus(ctx) {
    ctx.lineCap = ctx.lineJoin = "round";
    strokeLine(ctx, [[0.5, 0.9], [0.5, 0.2]], 0.2);
    strokeLine(ctx, [[0.5, 0.64], [0.22, 0.64], [0.22, 0.42]], 0.12);
    strokeLine(ctx, [[0.5, 0.54], [0.78, 0.54], [0.78, 0.3]], 0.12);
  },
  skull(ctx) {
    disc(ctx, 0.5, 0.42, 0.32);
    ctx.fillRect(0.33, 0.62, 0.34, 0.24);
    cut(ctx, () => {
      disc(ctx, 0.37, 0.45, 0.09);
      disc(ctx, 0.63, 0.45, 0.09);
      poly(ctx, [[0.5, 0.54], [0.56, 0.64], [0.44, 0.64]]);
      for (const x of [0.42, 0.53]) ctx.fillRect(x, 0.74, 0.05, 0.12);
    });
  },
  jelly(ctx) {
    ctx.beginPath();
    ctx.arc(0.5, 0.46, 0.33, Math.PI, 0);
    ctx.fill();
    ctx.lineWidth = 0.07;
    for (const x of [0.24, 0.41, 0.59, 0.76]) {
      ctx.beginPath();
      ctx.moveTo(x, 0.44);
      ctx.bezierCurveTo(x + 0.1, 0.6, x - 0.1, 0.74, x, 0.9);
      ctx.stroke();
    }
  },
  bubbles(ctx) {
    ctx.lineWidth = 0.07;
    for (const [x, y, r] of [[0.36, 0.64, 0.24], [0.7, 0.34, 0.16], [0.32, 0.2, 0.09], [0.78, 0.76, 0.1]]) {
      ctx.beginPath();
      ctx.arc(x, y, r, 0, TAU);
      ctx.stroke();
    }
  },
  anchor(ctx) {
    ctx.lineWidth = 0.09;
    ctx.beginPath();
    ctx.arc(0.5, 0.2, 0.1, 0, TAU);
    ctx.stroke();
    strokeLine(ctx, [[0.5, 0.3], [0.5, 0.86]], 0.1);
    strokeLine(ctx, [[0.3, 0.42], [0.7, 0.42]], 0.09);
    ctx.beginPath();
    ctx.arc(0.5, 0.52, 0.34, 0.25, Math.PI - 0.25);
    ctx.stroke();
    poly(ctx, [[0.05, 0.66], [0.17, 0.46], [0.3, 0.66]]);
    poly(ctx, [[0.95, 0.66], [0.83, 0.46], [0.7, 0.66]]);
  },
  bat(ctx) {
    ctx.beginPath();
    ctx.moveTo(0.5, 0.78);
    ctx.quadraticCurveTo(0.4, 0.56, 0.29, 0.66);
    ctx.quadraticCurveTo(0.2, 0.54, 0.03, 0.6);
    ctx.quadraticCurveTo(0.1, 0.3, 0.32, 0.3);
    ctx.quadraticCurveTo(0.34, 0.42, 0.42, 0.4);
    for (const [x, y] of [[0.42, 0.24], [0.48, 0.33], [0.52, 0.33], [0.58, 0.24], [0.58, 0.4]]) ctx.lineTo(x, y);
    ctx.quadraticCurveTo(0.66, 0.42, 0.68, 0.3);
    ctx.quadraticCurveTo(0.9, 0.3, 0.97, 0.6);
    ctx.quadraticCurveTo(0.8, 0.54, 0.71, 0.66);
    ctx.quadraticCurveTo(0.6, 0.56, 0.5, 0.78);
    ctx.fill();
  },
  pumpkin(ctx) {
    for (const [x, r] of [[0.32, 0.23], [0.5, 0.25], [0.68, 0.23]]) {
      ctx.beginPath();
      ctx.ellipse(x, 0.57, r, 0.31, 0, 0, TAU);
      ctx.fill();
    }
    ctx.fillRect(0.45, 0.12, 0.11, 0.2);
    cut(ctx, () => {
      poly(ctx, [[0.24, 0.54], [0.33, 0.4], [0.42, 0.54]]);
      poly(ctx, [[0.58, 0.54], [0.67, 0.4], [0.76, 0.54]]);
      poly(ctx, [[0.22, 0.63], [0.38, 0.68], [0.46, 0.63], [0.54, 0.68], [0.62, 0.63], [0.78, 0.63], [0.62, 0.79], [0.38, 0.79]]);
    });
  },
  ghost(ctx) {
    ctx.beginPath();
    ctx.arc(0.5, 0.42, 0.32, Math.PI, 0);
    for (const [x, y] of [[0.82, 0.9], [0.71, 0.78], [0.61, 0.9], [0.5, 0.78], [0.39, 0.9], [0.29, 0.78], [0.18, 0.9]]) ctx.lineTo(x, y);
    ctx.fill();
    cut(ctx, () => {
      disc(ctx, 0.39, 0.42, 0.065);
      disc(ctx, 0.61, 0.42, 0.065);
      disc(ctx, 0.5, 0.59, 0.075);
    });
  },
  web(ctx) {
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * Math.PI;
      const [x, y] = [Math.cos(a) * 0.46, Math.sin(a) * 0.46];
      strokeLine(ctx, [[0.5 - x, 0.5 - y], [0.5 + x, 0.5 + y]], 0.05);
    }
    for (const r of [0.19, 0.36]) {
      const p = [];
      for (let i = 0; i <= 8; i++) p.push([0.5 + Math.cos((i / 8) * TAU) * r, 0.5 + Math.sin((i / 8) * TAU) * r]);
      strokeLine(ctx, p, 0.05);
    }
  },
  donut(ctx) {
    disc(ctx, 0.5, 0.5, 0.39);
    cut(ctx, () => {
      disc(ctx, 0.5, 0.5, 0.13);
      for (let i = 0; i < 7; i++) {
        const a = (i / 7) * TAU;
        const [x, y] = [0.5 + Math.cos(a) * 0.26, 0.5 + Math.sin(a) * 0.26];
        strokeLine(ctx, [[x - 0.04, y - 0.03 * (i % 2 ? 1 : -1)], [x + 0.04, y + 0.03 * (i % 2 ? 1 : -1)]], 0.05);
      }
    });
  },
  cone(ctx) {
    disc(ctx, 0.5, 0.33, 0.25);
    for (const x of [0.3, 0.5, 0.7]) disc(ctx, x, 0.45, 0.1);
    poly(ctx, [[0.29, 0.58], [0.71, 0.58], [0.5, 0.95]]);
    cut(ctx, () => disc(ctx, 0.41, 0.25, 0.05));
  },
  candy(ctx) {
    disc(ctx, 0.5, 0.5, 0.23);
    poly(ctx, [[0.3, 0.5], [0.06, 0.28], [0.06, 0.72]]);
    poly(ctx, [[0.7, 0.5], [0.94, 0.28], [0.94, 0.72]]);
    cut(ctx, () => strokeLine(ctx, [[0.4, 0.66], [0.6, 0.34]], 0.08));
  },
  cherry(ctx) {
    disc(ctx, 0.3, 0.7, 0.19);
    disc(ctx, 0.7, 0.66, 0.19);
    strokeLine(ctx, [[0.3, 0.6], [0.56, 0.13], [0.7, 0.56]], 0.07);
    ctx.beginPath();
    ctx.ellipse(0.72, 0.17, 0.17, 0.08, 0.2, 0, TAU);
    ctx.fill();
  },
};

// Stamps are kept as small pictures so the game only draws each one once.
const stampCache = new Map();
function stampImage(name, pixels) {
  const key = `${name}-${pixels}`;
  if (!stampCache.has(key)) {
    const c = document.createElement("canvas");
    c.width = c.height = pixels;
    const ctx = c.getContext("2d");
    ctx.scale(pixels, pixels);
    ctx.fillStyle = ctx.strokeStyle = "#17141a";
    STAMPS[name](ctx);
    stampCache.set(key, c);
  }
  return stampCache.get(key);
}

/* ---------- Page background ---------- */
// Same "random" picture every time, so it doesn't jump about on resize.
function seeded(seed) {
  return () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
}

// Print one shape the way a cheap two-colour press would: the ink slips
// slightly off the outline, and shading is made of dots.
function printShape(s, path, colour, { dots = null, line = 3 } = {}) {
  const { ctx, ink } = s;
  ctx.save();
  ctx.translate(7, 6);
  ctx.fillStyle = colour;
  ctx.fill(path);
  ctx.restore();
  if (dots) {
    ctx.save();
    ctx.clip(path);
    halftone(s, dots);
    ctx.restore();
  }
  ctx.strokeStyle = ink;
  ctx.lineWidth = line;
  ctx.lineJoin = "round";
  ctx.stroke(path);
}

// Dots that grow from the top (y0) to the bottom (y1) of a box.
function halftone({ ctx, ink }, { x0, y0, x1, y1, step = 11, max = 0.55, colour = ink }) {
  ctx.fillStyle = colour;
  ctx.beginPath();
  let row = 0;
  for (let y = y0; y <= y1; y += step / 2, row++) {
    const r = ((y - y0) / (y1 - y0)) * step * max;
    if (r < 0.5) continue;
    for (let x = x0 + (row % 2) * (step / 2); x <= x1; x += step) {
      ctx.moveTo(x + r, y);
      ctx.arc(x, y, r, 0, TAU);
    }
  }
  ctx.fill();
}

const circle = (x, y, r) => {
  const p = new Path2D();
  p.arc(x, y, r, 0, TAU);
  return p;
};
const shape = (points) => {
  const p = new Path2D();
  points.forEach(([x, y]) => p.lineTo(x, y));
  p.closePath();
  return p;
};
const box = (x, y, r) => ({ x0: x - r, y0: y - r * 0.4, x1: x + r, y1: y + r, max: 0.42 });

function rays({ ctx }, x, y, inner, outer, colour) {
  ctx.fillStyle = colour;
  for (let i = 0; i < 20; i++) {
    const a = (i / 20) * TAU;
    ctx.beginPath();
    ctx.moveTo(x + Math.cos(a - 0.07) * inner, y + Math.sin(a - 0.07) * inner);
    ctx.lineTo(x + Math.cos(a - 0.09) * outer, y + Math.sin(a - 0.09) * outer);
    ctx.lineTo(x + Math.cos(a + 0.09) * outer, y + Math.sin(a + 0.09) * outer);
    ctx.lineTo(x + Math.cos(a + 0.07) * inner, y + Math.sin(a + 0.07) * inner);
    ctx.fill();
  }
}

const SCENES = {
  classic(s) {
    const { w, h, u, inks, rand } = s;
    const shapes = [
      [[1, 0], [0, 1], [1, 1], [2, 1]], [[0, 0], [0, 1], [0, 2], [1, 2]],
      [[0, 0], [1, 0], [1, 1], [2, 1]], [[0, 0], [1, 0], [0, 1], [1, 1]],
    ];
    const spots = [[0.03, 0.08], [0.85, 0.05], [0.14, 0.42], [0.8, 0.4], [0.02, 0.72], [0.88, 0.72]];
    spots.forEach(([fx, fy], i) => {
      const size = u * 0.075;
      s.ctx.save();
      s.ctx.translate(fx * w + size, fy * h + size);
      s.ctx.rotate((rand() - 0.5) * 0.9);
      for (const [c, r] of shapes[i % shapes.length]) {
        const x = (c - 1) * size;
        const y = (r - 1) * size;
        printShape(s, shape([[x, y], [x + size, y], [x + size, y + size], [x, y + size]]), inks[i % 2],
          { dots: { x0: x, y0: y, x1: x + size, y1: y + size, max: 0.4 } });
      }
      s.ctx.restore();
    });
  },

  beach(s) {
    const { ctx, w, h, u, inks, ink } = s;
    const [sx, sy, sr] = [w * 0.13, h * 0.25, u * 0.15];
    rays(s, sx, sy, sr * 1.2, sr * 1.75, inks[0]);
    printShape(s, circle(sx, sy, sr), inks[0], { dots: box(sx, sy, sr) });
    // Sea
    for (let i = 0; i < 4; i++) {
      const y = h * (0.7 + i * 0.085);
      const len = u * 0.2;
      const p = new Path2D();
      p.moveTo(-len, h + 20);
      p.lineTo(-len, y);
      for (let x = -len + (i % 2) * -len * 0.5; x < w + len; x += len) {
        p.bezierCurveTo(x + len * 0.35, y - u * 0.05, x + len * 0.65, y + u * 0.05, x + len, y);
      }
      p.lineTo(w + len, h + 20);
      p.closePath();
      printShape(s, p, i % 2 ? s.paper : inks[1], { dots: i % 2 ? null : { x0: 0, y0: y - 10, x1: w, y1: y + h * 0.12, max: 0.35 } });
    }
    // Palm tree
    const [px, py] = [w * 0.88, h * 0.34];
    const t = u * 0.022;
    const trunk = new Path2D();
    trunk.moveTo(px - t, py);
    trunk.quadraticCurveTo(px - t, h * 0.6, px + u * 0.05, (h + 20));
    trunk.lineTo(px + u * 0.05 + t * 2.6, (h + 20));
    trunk.quadraticCurveTo(px + t * 1.5, h * 0.6, px + t, py);
    trunk.closePath();
    printShape(s, trunk, inks[0], { dots: { x0: px - u * 0.1, y0: py, x1: px + u * 0.15, y1: (h + 20), max: 0.3 } });
    for (const [dx, dy] of [[-0.24, 0.12], [-0.25, -0.05], [-0.11, -0.17], [0.09, -0.18], [0.23, -0.06], [0.22, 0.12]]) {
      const [x, y] = [px + dx * u, py + dy * u];
      const mx = (px + x) / 2;
      const top = Math.min(py, y) - u * 0.07;
      const leaf = new Path2D();
      leaf.moveTo(px, py);
      leaf.quadraticCurveTo(mx, top, x, y);
      leaf.quadraticCurveTo(mx, top + u * 0.1, px, py);
      printShape(s, leaf, inks[1], { dots: { x0: Math.min(px, x), y0: top, x1: Math.max(px, x), y1: top + u * 0.2, max: 0.35 } });
    }
    // Gulls
    ctx.strokeStyle = ink;
    ctx.lineWidth = 4;
    for (const [fx, fy] of [[0.05, 0.6], [0.12, 0.56], [0.76, 0.52]]) {
      const [x, y, g] = [fx * w, fy * h, u * 0.03];
      ctx.beginPath();
      ctx.moveTo(x - g, y);
      ctx.quadraticCurveTo(x - g / 2, y - g, x, y);
      ctx.quadraticCurveTo(x + g / 2, y - g, x + g, y);
      ctx.stroke();
    }
  },

  mountains(s) {
    const { w, h, u, inks, paper } = s;
    const [sx, sy, sr] = [w * 0.85, h * 0.2, u * 0.12];
    printShape(s, circle(sx, sy, sr), inks[0], { dots: box(sx, sy, sr) });
    const peaks = [
      [0.1, 0.3, 0.3, 1], [0.92, 0.42, 0.26, 1], [0.5, 0.5, 0.34, 1],
      [0.26, 0.6, 0.24, 0], [0.76, 0.62, 0.24, 0], [0.0, 0.7, 0.2, 0], [1.0, 0.74, 0.18, 0],
    ];
    for (const [fx, fy, fw, c] of peaks) {
      const [x, y] = [fx * w, fy * h];
      const half = Math.max(fw * w, u * 0.3);
      const base = h + 20;
      const at = (side, k) => [x + side * half * k, y + (base - y) * k];
      printShape(s, shape([[x, y], at(1, 1), at(-1, 1)]), inks[c], { dots: { x0: x - half, y0: y, x1: x + half, y1: base, max: 0.45 } });
      // Snowy top
      const [lx, ly] = at(-1, 0.24);
      const [rx, ry] = at(1, 0.24);
      const d = (base - y) * 0.07;
      printShape(s, shape([[x, y], [rx, ry], [x + (rx - x) * 0.5, ry - d], [x + (rx - x) * 0.1, ry + d * 0.6], [x + (lx - x) * 0.4, ly - d], [lx, ly]]), paper);
    }
  },

  forest(s) {
    const { w, h, u, inks, paper, rand } = s;
    const [mx, my, mr] = [w * 0.86, h * 0.18, u * 0.11];
    printShape(s, circle(mx, my, mr), inks[0], { dots: box(mx, my, mr) });
    for (let layer = 0; layer < 3; layer++) {
      const gap = u * (0.17 + layer * 0.03);
      const size = u * (0.34 + layer * 0.06);
      for (let x = -gap * rand(); x < w + gap; x += gap) {
        const base = h * (0.72 + layer * 0.17) + rand() * u * 0.05;
        const tall = size * (0.8 + rand() * 0.5);
        const wide = size * 0.24;
        printShape(s, shape([[x - 6, base - 4], [x + 6, base - 4], [x + 6, base + u * 0.05], [x - 6, base + u * 0.05]]), inks[0]);
        const pts = (side) => [[0, 0], [0.55, 0.4], [0.25, 0.4], [0.8, 0.7], [0.4, 0.7], [1, 1]].map(([a, b]) => [x + side * a * wide, base - tall + b * tall]);
        printShape(s, shape([...pts(1), ...pts(-1).reverse()]), layer === 1 ? paper : inks[1],
          { dots: { x0: x - wide, y0: base - tall, x1: x + wide, y1: base, max: 0.45, step: 9 } });
      }
    }
    // Toadstools
    for (const [fx, k] of [[0.08, 1], [0.19, 0.6], [0.9, 0.85]]) {
      const [x, y, r] = [fx * w, h * 0.93, u * 0.09 * k];
      printShape(s, shape([[x - r * 0.25, y - 4], [x + r * 0.25, y - 4], [x + r * 0.35, y + r], [x - r * 0.35, y + r]]), paper);
      const cap = new Path2D();
      cap.arc(x, y, r, Math.PI, 0);
      cap.closePath();
      printShape(s, cap, inks[0]);
      for (const [a, b, c] of [[-0.45, -0.35, 0.16], [0.1, -0.65, 0.17], [0.5, -0.28, 0.14]]) printShape(s, circle(x + a * r, y + b * r, c * r), paper, { line: 2 });
    }
  },

  space(s) {
    const { ctx, w, h, u, inks, ink, rand } = s;
    ctx.fillStyle = ink;
    for (let i = 0; i < 90; i++) {
      const [x, y] = [rand() * w, rand() * h];
      if (i % 6) disc(ctx, x, y, 1 + rand() * 2);
      else burst(ctx, x, y, 4, 8 + rand() * 12, 3);
    }
    // Ringed planet
    const [x, y, r] = [w * 0.12, h * 0.3, u * 0.15];
    const ring = (from, to) => {
      const p = new Path2D();
      p.ellipse(x, y, r * 1.75, r * 0.5, -0.35, from, to);
      p.ellipse(x, y, r * 1.35, r * 0.3, -0.35, to, from, true);
      p.closePath();
      return p;
    };
    printShape(s, ring(Math.PI, TAU), inks[1]);
    printShape(s, circle(x, y, r), inks[0], { dots: box(x, y, r) });
    printShape(s, ring(0, Math.PI), inks[1]);
    // Cratered moon in the corner
    const [bx, by, br] = [w * 0.95, h * 0.98, u * 0.38];
    printShape(s, circle(bx, by, br), inks[1], { dots: box(bx, by, br) });
    for (const [a, b, c] of [[-0.45, -0.5, 0.15], [-0.05, -0.72, 0.1], [-0.72, -0.1, 0.1], [-0.15, -0.35, 0.08]]) {
      printShape(s, circle(bx + a * br, by + b * br, c * br), inks[0]);
    }
    // Rocket
    ctx.save();
    ctx.translate(w * 0.87, h * 0.27);
    ctx.rotate(0.5);
    const k = u * 0.06;
    printShape(s, shape([[-k * 0.5, k * 1.4], [0, k * 2.9], [k * 0.5, k * 1.4]]), inks[0]);
    printShape(s, shape([[-k * 0.6, k * 0.3], [-k * 1.3, k * 1.6], [k * 1.3, k * 1.6], [k * 0.6, k * 0.3]]), inks[0]);
    const body = new Path2D();
    body.moveTo(0, -k * 2.2);
    body.quadraticCurveTo(k * 1.2, -k * 0.5, k * 0.65, k * 1.5);
    body.lineTo(-k * 0.65, k * 1.5);
    body.quadraticCurveTo(-k * 1.2, -k * 0.5, 0, -k * 2.2);
    printShape(s, body, s.paper, { dots: { x0: -k, y0: -k * 2, x1: k, y1: k * 1.6, max: 0.3, step: 8 } });
    printShape(s, circle(0, -k * 0.4, k * 0.35), inks[1]);
    ctx.restore();
  },
  city(s) {
    const { ctx, w, h, u, inks, ink, paper, rand } = s;
    const [sx, sy, sr] = [w * 0.13, h * 0.24, u * 0.13];
    rays(s, sx, sy, sr * 1.2, sr * 1.6, inks[0]);
    printShape(s, circle(sx, sy, sr), inks[0], { dots: box(sx, sy, sr) });
    // Two rows of buildings
    for (let layer = 0; layer < 2; layer++) {
      let i = 0;
      for (let x = -u * 0.05; x < w; i++) {
        const wide = u * (0.12 + rand() * 0.08);
        const y = h * (layer ? 0.66 : 0.42) + rand() * h * 0.2;
        const roof = i % 3 === 0 ? [[x, y], [x + wide / 2, y - u * 0.09], [x + wide, y]]
          : i % 3 === 1 ? [[x, y], [x + wide * 0.25, y], [x + wide * 0.25, y - u * 0.04], [x + wide * 0.75, y - u * 0.04], [x + wide * 0.75, y], [x + wide, y]]
            : [[x, y], [x + wide, y]];
        printShape(s, shape([...roof, [x + wide, h + 20], [x, h + 20]]), layer ? [inks[0], paper, inks[1]][i % 3] : inks[1],
          { dots: { x0: x, y0: y, x1: x + wide, y1: h + 20, max: layer ? 0.3 : 0.5 } });
        if (layer) {
          for (let wy = y + u * 0.04; wy < h; wy += u * 0.055) {
            for (let k = 0; k < 3; k++) {
              ctx.fillStyle = rand() > 0.35 ? ink : paper;
              ctx.fillRect(x + wide * (0.16 + k * 0.26), wy, wide * 0.16, u * 0.028);
            }
          }
        }
        x += wide + (layer ? u * 0.02 : 0);
      }
    }
  },

  desert(s) {
    const { w, h, u, inks, paper } = s;
    const [sx, sy, sr] = [w * 0.86, h * 0.22, u * 0.14];
    rays(s, sx, sy, sr * 1.2, sr * 1.65, inks[0]);
    printShape(s, circle(sx, sy, sr), inks[0], { dots: box(sx, sy, sr) });
    // Flat-topped rocks
    for (const [fx, fy, k] of [[0.04, 0.5, 1], [0.72, 0.56, 0.7], [0.97, 0.48, 0.9]]) {
      const [x, y, r] = [fx * w, fy * h, u * 0.2 * k];
      printShape(s, shape([[x - r * 0.7, y], [x + r * 0.7, y], [x + r * 0.8, y + r * 0.5], [x + r * 1.2, h * 0.85], [x - r * 1.2, h * 0.85], [x - r * 0.8, y + r * 0.5]]), inks[0],
        { dots: { x0: x - r * 1.2, y0: y, x1: x + r * 1.2, y1: h * 0.85, max: 0.4 } });
    }
    // Dunes
    [[0.74, paper], [0.86, inks[0]]].forEach(([fy, colour], i) => {
      const y = h * fy;
      const p = new Path2D();
      p.moveTo(-20, h + 20);
      p.lineTo(-20, y);
      p.bezierCurveTo(w * 0.25, y - h * 0.12, w * 0.35, y + h * 0.1, w * 0.6, y);
      p.bezierCurveTo(w * 0.8, y - h * 0.08, w * 0.9, y + h * 0.05, w + 20, y - h * 0.03);
      p.lineTo(w + 20, h + 20);
      p.closePath();
      printShape(s, p, colour, { dots: { x0: 0, y0: y - h * 0.08, x1: w, y1: h + 20, max: i ? 0.35 : 0.25 } });
    });
    // Cacti
    for (const [fx, fy, k] of [[0.16, 0.92, 1], [0.87, 0.95, 1.15], [0.03, 0.97, 0.6]]) {
      const [x, y, t] = [fx * w, fy * h, u * 0.045 * k];
      const arm = (side, top, bend) => {
        const p = new Path2D();
        p.moveTo(x, y - t * bend);
        p.lineTo(x + side * t * 2.4, y - t * bend);
        p.quadraticCurveTo(x + side * t * 3.4, y - t * bend, x + side * t * 3.4, y - t * (bend + 1));
        p.lineTo(x + side * t * 3.4, y - t * top);
        p.quadraticCurveTo(x + side * t * 2.8, y - t * (top + 0.9), x + side * t * 2.2, y - t * top);
        p.lineTo(x + side * t * 2.2, y - t * (bend + 1.2));
        p.lineTo(x, y - t * (bend + 1.2));
        p.closePath();
        printShape(s, p, inks[1], { dots: { x0: x - t * 4, y0: y - t * 7, x1: x + t * 4, y1: y, max: 0.35, step: 9 } });
      };
      arm(-1, 5.4, 2.6);
      arm(1, 6.6, 3.6);
      const body = new Path2D();
      body.moveTo(x - t, y);
      body.lineTo(x - t, y - t * 8);
      body.quadraticCurveTo(x, y - t * 9.6, x + t, y - t * 8);
      body.lineTo(x + t, y);
      body.closePath();
      printShape(s, body, inks[1], { dots: { x0: x - t, y0: y - t * 9, x1: x + t, y1: y, max: 0.45, step: 9 } });
    }
  },

  deepsea(s) {
    const { ctx, w, h, u, inks, ink, paper, rand } = s;
    ctx.strokeStyle = ink;
    ctx.lineWidth = 3;
    for (let i = 0; i < 34; i++) {
      ctx.beginPath();
      ctx.arc(rand() * w, rand() * h * 0.85, 4 + rand() * 14, 0, TAU);
      ctx.stroke();
    }
    // Jellyfish
    for (const [fx, fy, k, c] of [[0.13, 0.24, 1, 0], [0.9, 0.5, 0.7, 1]]) {
      const [x, y, r] = [fx * w, fy * h, u * 0.13 * k];
      for (let i = 0; i < 5; i++) {
        const tx = x + (i - 2) * r * 0.38;
        const p = new Path2D();
        p.moveTo(tx - r * 0.09, y);
        p.bezierCurveTo(tx + r * 0.3, y + r * 0.8, tx - r * 0.4, y + r * 1.3, tx, y + r * (2 + (i % 2) * 0.5));
        p.bezierCurveTo(tx - r * 0.2, y + r * 1.3, tx + r * 0.5, y + r * 0.8, tx + r * 0.09, y);
        p.closePath();
        printShape(s, p, inks[1 - c]);
      }
      const bell = new Path2D();
      bell.arc(x, y, r, Math.PI, 0);
      for (let i = 0; i < 4; i++) bell.quadraticCurveTo(x + r * (0.75 - i * 0.5), y + r * 0.3, x + r * (0.5 - i * 0.5), y);
      bell.closePath();
      printShape(s, bell, inks[c], { dots: { x0: x - r, y0: y - r, x1: x + r, y1: y + r * 0.2, max: 0.4 } });
    }
    // Fish
    for (const [fx, fy, k, d, c] of [[0.86, 0.2, 1, -1, 0], [0.09, 0.68, 0.75, 1, 0], [0.2, 0.8, 0.5, 1, 1], [0.76, 0.76, 0.6, -1, 0]]) {
      const [x, y, r] = [fx * w, fy * h, u * 0.12 * k];
      printShape(s, shape([[x - d * r * 0.7, y], [x - d * r * 1.5, y - r * 0.55], [x - d * r * 1.25, y], [x - d * r * 1.5, y + r * 0.55]]), inks[1 - c]);
      const body = new Path2D();
      body.moveTo(x + d * r, y);
      body.quadraticCurveTo(x, y - r * 1.15, x - d * r * 0.9, y);
      body.quadraticCurveTo(x, y + r * 1.15, x + d * r, y);
      body.closePath();
      printShape(s, body, inks[c], { dots: { x0: x - r, y0: y - r * 0.5, x1: x + r, y1: y + r * 0.6, max: 0.45, step: 9 } });
      printShape(s, circle(x + d * r * 0.5, y - r * 0.12, r * 0.13), paper);
      ctx.fillStyle = ink;
      disc(ctx, x + d * r * 0.53, y - r * 0.12, r * 0.05);
    }
    // Seaweed
    for (let x = u * 0.03; x < w; x += u * (0.07 + rand() * 0.07)) {
      const tall = u * (0.12 + rand() * 0.18);
      const t = u * 0.018;
      const p = new Path2D();
      p.moveTo(x - t, h + 20);
      p.bezierCurveTo(x - t * 3, h - tall * 0.4, x + t * 2, h - tall * 0.6, x, h - tall);
      p.bezierCurveTo(x + t * 5, h - tall * 0.6, x, h - tall * 0.4, x + t, h + 20);
      p.closePath();
      printShape(s, p, rand() > 0.4 ? inks[1] : inks[0], { dots: { x0: x - t * 4, y0: h - tall, x1: x + t * 5, y1: h, max: 0.45, step: 8 } });
    }
  },

  spooky(s) {
    const { ctx, w, h, u, inks, ink, paper } = s;
    const [mx, my, mr] = [w * 0.13, h * 0.26, u * 0.17];
    printShape(s, circle(mx, my, mr), inks[0], { dots: box(mx, my, mr) });
    // Bats reuse the block stamp's outline
    for (const [fx, fy, k] of [[0.17, 0.17, 0.17], [0.03, 0.46, 0.1], [0.75, 0.12, 0.12], [0.94, 0.3, 0.09]]) {
      const size = u * k;
      ctx.save();
      ctx.translate(fx * w - size / 2, fy * h - size / 2);
      ctx.scale(size, size);
      ctx.fillStyle = ink;
      STAMPS.bat(ctx);
      ctx.restore();
    }
    // Hills
    [[0.72, inks[1]], [0.88, paper]].forEach(([fy, colour]) => {
      const y = h * fy;
      const p = new Path2D();
      p.moveTo(-20, h + 20);
      p.lineTo(-20, y);
      p.quadraticCurveTo(w * 0.2, y - h * 0.12, w * 0.5, y + h * 0.03);
      p.quadraticCurveTo(w * 0.85, y - h * 0.16, w + 20, y);
      p.lineTo(w + 20, h + 20);
      p.closePath();
      printShape(s, p, colour, { dots: { x0: 0, y0: y - h * 0.1, x1: w, y1: h + 20, max: 0.4 } });
    });
    // Haunted house
    const [x, y, t] = [w * 0.87, h * 0.68, u * 0.05];
    const part = (points, colour, dots) => printShape(s, shape(points.map(([a, b]) => [x + a * t, y + b * t])), colour,
      dots ? { dots: { x0: x - t * 4, y0: y - t * 8, x1: x + t * 4, y1: y + t, max: 0.35 } } : {});
    part([[-3, 1], [-3, -3], [2.6, -3], [2.6, 1]], paper, true);
    part([[-3.6, -3], [-0.2, -5.6], [3.2, -3]], inks[0], true);
    part([[-2.8, -3], [-2.8, -6.4], [-0.9, -6.4], [-0.9, -3]], paper, true);
    part([[-3.3, -6.4], [-1.85, -9.4], [-0.4, -6.4]], inks[0], true);
    for (const [a, b] of [[-2.3, -5.6], [-2.3, -1.9], [1.1, -1.9]]) part([[a, b], [a + 0.9, b], [a + 0.9, b + 1.3], [a, b + 1.3]], inks[0]);
    part([[-0.7, 1], [-0.7, -1.4], [0.6, -1.4], [0.6, 1]], inks[1]);
    // Pumpkins
    for (const [fx, k] of [[0.08, 1], [0.19, 0.65], [0.78, 0.7], [0.93, 0.95]]) {
      const [px, py, r] = [fx * w, h * 0.93, u * 0.09 * k];
      printShape(s, shape([[px - r * 0.12, py - r * 0.7], [px + r * 0.05, py - r * 1.2], [px + r * 0.25, py - r * 1.15], [px + r * 0.15, py - r * 0.7]]), inks[1]);
      for (const [dx, rw] of [[-0.55, 0.5], [0.55, 0.5], [0, 0.6]]) {
        const p = new Path2D();
        p.ellipse(px + dx * r, py, rw * r, r * 0.8, 0, 0, TAU);
        printShape(s, p, inks[0], { dots: { x0: px - r * 1.2, y0: py - r * 0.2, x1: px + r * 1.2, y1: py + r, max: 0.4, step: 9 } });
      }
      ctx.fillStyle = "#17141a";
      const face = (points) => poly(ctx, points.map(([a, b]) => [px + a * r, py + b * r]));
      face([[-0.62, -0.1], [-0.4, -0.45], [-0.16, -0.1]]);
      face([[0.16, -0.1], [0.4, -0.45], [0.62, -0.1]]);
      face([[-0.7, 0.15], [-0.3, 0.26], [-0.1, 0.12], [0.1, 0.26], [0.3, 0.12], [0.7, 0.15], [0.35, 0.55], [-0.35, 0.55]]);
    }
  },

  sweets(s) {
    const { ctx, w, h, u, inks, ink, paper, rand } = s;
    // Sprinkles
    for (let i = 0; i < 70; i++) {
      ctx.save();
      ctx.translate(rand() * w, rand() * h);
      ctx.rotate(rand() * TAU);
      ctx.fillStyle = [inks[0], inks[1], ink][i % 3];
      ctx.fillRect(-9, -3, 18, 6);
      ctx.restore();
    }
    // Doughnuts
    for (const [fx, fy, k, c] of [[0.13, 0.25, 1, 0], [0.9, 0.86, 1.15, 1]]) {
      const [x, y, r] = [fx * w, fy * h, u * 0.17 * k];
      const ringShape = (outer, inner) => {
        const p = new Path2D();
        p.arc(x, y, outer, 0, TAU);
        p.closePath();
        p.moveTo(x + inner, y);
        p.arc(x, y, inner, 0, TAU, true);
        p.closePath();
        return p;
      };
      printShape(s, ringShape(r, r * 0.3), paper, { dots: box(x, y, r) });
      const icing = new Path2D();
      for (let i = 0; i <= 60; i++) {
        const a = (i / 60) * TAU;
        const d = r * (0.82 + Math.sin(a * 7) * 0.07);
        icing.lineTo(x + Math.cos(a) * d, y + Math.sin(a) * d);
      }
      icing.closePath();
      icing.moveTo(x + r * 0.38, y);
      icing.arc(x, y, r * 0.38, 0, TAU, true);
      icing.closePath();
      printShape(s, icing, inks[c]);
      ctx.lineWidth = 6;
      for (let i = 0; i < 16; i++) {
        const a = (i / 16) * TAU;
        const d = r * (i % 2 ? 0.52 : 0.68);
        const [px, py, t] = [x + Math.cos(a) * d, y + Math.sin(a) * d, rand() * TAU];
        ctx.strokeStyle = i % 3 ? ink : inks[1 - c];
        ctx.beginPath();
        ctx.moveTo(px - Math.cos(t) * 8, py - Math.sin(t) * 8);
        ctx.lineTo(px + Math.cos(t) * 8, py + Math.sin(t) * 8);
        ctx.stroke();
      }
    }
    // Ice cream
    const [x, y, r] = [w * 0.87, h * 0.27, u * 0.1];
    const cone = shape([[x - r * 0.95, y + r * 0.5], [x + r * 0.95, y + r * 0.5], [x, y + r * 3.2]]);
    printShape(s, cone, paper);
    ctx.save();
    ctx.clip(cone);
    ctx.strokeStyle = ink;
    ctx.lineWidth = 2;
    for (let i = -8; i < 9; i++) {
      for (const d of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(x + i * r * 0.4, y);
        ctx.lineTo(x + i * r * 0.4 + d * r * 1.8, y + r * 3.2);
        ctx.stroke();
      }
    }
    ctx.restore();
    for (const [dx, dy, c] of [[-0.5, 0.1, 1], [0.5, 0.1, 0], [0, -0.75, 1]]) {
      const [cx, cy] = [x + dx * r, y + dy * r];
      printShape(s, circle(cx, cy, r * 0.75), inks[c], { dots: box(cx, cy, r * 0.75) });
    }
    printShape(s, circle(x, y - r * 1.65, r * 0.24), inks[0]);
    // Lollipops
    for (const [fx, fy, k, c] of [[0.07, 0.7, 1, 1], [0.2, 0.76, 0.8, 0]]) {
      const [lx, ly, lr] = [fx * w, fy * h, u * 0.09 * k];
      printShape(s, shape([[lx - 5, ly], [lx + 5, ly], [lx + 5, h + 20], [lx - 5, h + 20]]), paper);
      printShape(s, circle(lx, ly, lr), inks[c]);
      ctx.strokeStyle = ink;
      ctx.lineWidth = 4;
      ctx.beginPath();
      for (let i = 0; i <= 90; i++) {
        const a = (i / 90) * TAU * 2.6;
        ctx.lineTo(lx + Math.cos(a) * lr * (i / 100), ly + Math.sin(a) * lr * (i / 100));
      }
      ctx.stroke();
    }
  },
};

function drawScene(themeName, mode) {
  const canvas = document.getElementById("scene");
  const ratio = window.devicePixelRatio || 1;
  const w = window.innerWidth;
  const h = window.innerHeight;
  canvas.width = w * ratio;
  canvas.height = h * ratio;
  const ctx = canvas.getContext("2d");
  ctx.scale(ratio, ratio);

  const theme = THEMES[themeName];
  const paper = theme.paper[mode];
  const rand = seeded(1987);
  ctx.fillStyle = paper;
  ctx.fillRect(0, 0, w, h);
  SCENES[themeName]({ ctx, w, h, u: Math.min(h, w * 1.2), paper, ink: INK[mode], inks: theme.inks, rand });

  // Photocopier dirt: ink specks, then worn patches where the paper shows.
  for (const [colour, count] of [[INK[mode], (w * h) / 2600], [paper, (w * h) / 700]]) {
    ctx.fillStyle = colour;
    for (let i = 0; i < count; i++) {
      const size = 0.6 + rand() * rand() * 2.4;
      ctx.fillRect(rand() * w, rand() * h, size, size);
    }
  }
}
