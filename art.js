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
