// Moonpetal Garden — render: draws the whole garden on canvas.
// Beds, crops at four growth stages, the watering can in hand, moonpetal
// glow at night, pests, bees and fireflies. All art is drawn, no images.

import { CROPS, COLS, ROWS } from "./config.js";
import { isNight } from "./state.js";

const SOIL = "#6b4423";
const SOIL_DARK = "#54371c";
const TILLED = "#7d5230";

export function plotRect(canvas, r, c) {
  const pad = 26;
  const gap = 12;
  const w = (canvas.width - pad * 2 - gap * (COLS - 1)) / COLS;
  const h = (canvas.height - pad * 2 - gap * (ROWS - 1)) / ROWS;
  return { x: pad + c * (w + gap), y: pad + r * (h + gap), w, h };
}

export function plotAt(canvas, x, y) {
  for (let r = 0; r < ROWS; r++)
    for (let c = 0; c < COLS; c++) {
      const b = plotRect(canvas, r, c);
      if (x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) return { r, c };
    }
  return null;
}

function roundRect(ctx, x, y, w, h, rad) {
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.arcTo(x + w, y, x + w, y + h, rad);
  ctx.arcTo(x + w, y + h, x, y + h, rad);
  ctx.arcTo(x, y + h, x, y, rad);
  ctx.arcTo(x, y, x + w, y, rad);
  ctx.closePath();
}

function drawCrop(ctx, cropId, stage, cx, cy, size, night, bee) {
  const crop = CROPS[cropId];
  const s = size;
  ctx.save();
  ctx.translate(cx, cy);
  if (stage === 0) {
    // Seed: two tiny dots in the soil.
    ctx.fillStyle = crop.seedColor;
    ctx.beginPath(); ctx.arc(-s * 0.08, s * 0.1, s * 0.07, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(s * 0.1, s * 0.14, s * 0.06, 0, Math.PI * 2); ctx.fill();
  } else if (stage === 1) {
    // Sprout: two fresh leaves.
    ctx.strokeStyle = crop.leaf; ctx.lineWidth = s * 0.05;
    ctx.beginPath(); ctx.moveTo(0, s * 0.15); ctx.lineTo(0, -s * 0.1); ctx.stroke();
    ctx.fillStyle = "#58b368";
    ctx.beginPath(); ctx.ellipse(-s * 0.14, -s * 0.12, s * 0.16, s * 0.08, -0.5, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(s * 0.14, -s * 0.12, s * 0.16, s * 0.08, 0.5, 0, Math.PI * 2); ctx.fill();
  } else if (stage === 2) {
    // Growing: bushy leaves, small buds.
    ctx.fillStyle = crop.leaf;
    for (const [dx, dy, rad] of [[-0.2, 0.05, 0.22], [0.2, 0.05, 0.22], [0, -0.12, 0.24]]) {
      ctx.beginPath(); ctx.arc(dx * s, dy * s, rad * s, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = crop.color;
    ctx.beginPath(); ctx.arc(0, -s * 0.2, s * 0.09, 0, Math.PI * 2); ctx.fill();
  } else {
    // Ripe: full plant with fruit, glowing for moonpetal at night.
    if (cropId === "moonpetal" && night) {
      const glow = ctx.createRadialGradient(0, -s * 0.15, 0, 0, -s * 0.15, s * 0.7);
      glow.addColorStop(0, "rgba(185,167,255,0.85)");
      glow.addColorStop(1, "rgba(185,167,255,0)");
      ctx.fillStyle = glow;
      ctx.beginPath(); ctx.arc(0, -s * 0.15, s * 0.7, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = crop.leaf;
    for (const [dx, dy, rad] of [[-0.24, 0.08, 0.24], [0.24, 0.08, 0.24], [0, -0.05, 0.26]]) {
      ctx.beginPath(); ctx.arc(dx * s, dy * s, rad * s, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = crop.color;
    const fruits = cropId === "pumpkin" ? [[0, 0.08, 0.3]] :
      cropId === "sunflower" ? [[0, -0.28, 0.26]] :
      [[-0.16, 0.02, 0.15], [0.16, 0.06, 0.15], [0, -0.18, 0.16]];
    for (const [dx, dy, rad] of fruits) {
      ctx.beginPath(); ctx.arc(dx * s, dy * s, rad * s, 0, Math.PI * 2); ctx.fill();
    }
    if (cropId === "sunflower") {
      ctx.fillStyle = "#7a4a00";
      ctx.beginPath(); ctx.arc(0, -s * 0.28, s * 0.12, 0, Math.PI * 2); ctx.fill();
    }
  }
  if (bee) {
    ctx.fillStyle = "#ffd400";
    ctx.beginPath(); ctx.arc(s * 0.34, -s * 0.3, s * 0.09, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#222";
    ctx.fillRect(s * 0.3, -s * 0.34, s * 0.08, s * 0.07);
  }
  ctx.restore();
}

function drawWateringCan(ctx, x, y, scale) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  // Body
  ctx.fillStyle = "#3f8fd2";
  roundRect(ctx, -14, -8, 28, 18, 5); ctx.fill();
  // Spout
  ctx.strokeStyle = "#3f8fd2"; ctx.lineWidth = 5; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(12, -2); ctx.lineTo(26, -12); ctx.stroke();
  // Rose head + droplets
  ctx.fillStyle = "#2b6ea8";
  ctx.beginPath(); ctx.arc(28, -14, 5, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#9fd8ff";
  for (const [dx, dy] of [[30, -4], [34, 0], [26, 2]]) {
    ctx.beginPath(); ctx.arc(dx, dy, 2.2, 0, Math.PI * 2); ctx.fill();
  }
  // Handle
  ctx.strokeStyle = "#2b6ea8"; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(-12, -6); ctx.quadraticCurveTo(-24, -8, -20, 4); ctx.stroke();
  ctx.restore();
}

export function render(canvas, state, mouse) {
  const ctx = canvas.getContext("2d");
  const night = isNight(state);
  // Sky / grass background.
  const sky = ctx.createLinearGradient(0, 0, 0, canvas.height);
  if (night) { sky.addColorStop(0, "#1b2a52"); sky.addColorStop(1, "#2c4a3a"); }
  else { sky.addColorStop(0, "#8ecf6e"); sky.addColorStop(1, "#5da24a"); }
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  if (night) {
    ctx.fillStyle = "#fff8d6";
    ctx.beginPath(); ctx.arc(canvas.width - 90, 56, 26, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#ffe9a8";
    for (const f of state.fireflies) {
      ctx.globalAlpha = 0.5 + 0.5 * Math.sin(f.t + Date.now() / 400);
      ctx.beginPath(); ctx.arc(f.x * canvas.width, f.y * canvas.height, 3, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 1;
  }
  // Beds.
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      const p = state.plots[r][c];
      const b = plotRect(canvas, r, c);
      ctx.fillStyle = p.tilled ? TILLED : SOIL;
      roundRect(ctx, b.x, b.y, b.w, b.h, 10); ctx.fill();
      ctx.strokeStyle = SOIL_DARK; ctx.lineWidth = 2;
      roundRect(ctx, b.x, b.y, b.w, b.h, 10); ctx.stroke();
      // Furrows.
      ctx.strokeStyle = "rgba(0,0,0,0.18)"; ctx.lineWidth = 2;
      for (let i = 1; i < 3; i++) {
        ctx.beginPath(); ctx.moveTo(b.x + 8, b.y + (b.h / 3) * i); ctx.lineTo(b.x + b.w - 8, b.y + (b.h / 3) * i); ctx.stroke();
      }
      // Water sheen.
      if (p.water > 0) {
        ctx.fillStyle = "rgba(80,160,255,0.25)";
        roundRect(ctx, b.x + 3, b.y + 3, b.w - 6, b.h - 6, 8); ctx.fill();
      }
      if (p.crop) drawCrop(ctx, p.crop, p.stage, b.x + b.w / 2, b.y + b.h / 2 + 4, Math.min(b.w, b.h) * 0.52, night, p.bee);
      if (p.pest) {
        ctx.fillStyle = "#222";
        ctx.font = `bold ${Math.round(b.h * 0.22)}px sans-serif`;
        ctx.fillText("🐛", b.x + b.w - 26, b.y + 24);
      }
      if (p.crop && p.stage >= 3) {
        ctx.fillStyle = "#ffe9a8";
        ctx.font = `bold ${Math.round(b.h * 0.16)}px sans-serif`;
        ctx.fillText("RIPE!", b.x + 8, b.y + 20);
      }
      // Hover highlight.
      if (state.hover && state.hover.r === r && state.hover.c === c) {
        ctx.strokeStyle = "#ffd94d"; ctx.lineWidth = 3;
        roundRect(ctx, b.x - 2, b.y - 2, b.w + 4, b.h + 4, 12); ctx.stroke();
      }
    }
  }
  // Watering can in hand follows the mouse when that tool is selected;
  // parked at the garden's corner when the mouse is elsewhere, so the
  // screenshots always show the can in hand.
  if (state.selectedTool === "water") {
    const at = mouse || { x: canvas.width - 80, y: canvas.height - 80 };
    drawWateringCan(ctx, at.x + 18, at.y - 6, 1.1);
  }
  // Night banner for moonpetals.
  if (night) {
    ctx.fillStyle = "rgba(20,30,70,0.85)";
    roundRect(ctx, 16, canvas.height - 44, 330, 30, 15); ctx.fill();
    ctx.fillStyle = "#d9ccff";
    ctx.font = "bold 14px sans-serif";
    ctx.fillText("🌙 Night — Moonpetals are glowing!", 28, canvas.height - 24);
  }
}
