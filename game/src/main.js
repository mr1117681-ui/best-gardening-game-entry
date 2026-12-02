// Moonpetal Garden — main: boot, game loop, HUD wiring.
// Reads ?shot= and ?seed= for deterministic screenshots; otherwise a live game.

import { CROPS, CROP_ORDER, SEASONS, WEATHERS, TIMES, TOOLS, GOAL_COINS, SEASON_DAYS } from "./config.js";
import { newState, seasonIndex, dayInSeason, isNight } from "./state.js";
import { makeRng, advanceTime } from "./world.js";
import { render } from "./render.js";
import { attachInput } from "./input.js";
import { applyShot } from "./shots.js";
import { sfx, ensureAudio } from "./audio.js";

const params = new URLSearchParams(location.search);
const seed = Number(params.get("seed") || "1");
const rng = makeRng(seed);
const state = newState();
const shot = params.get("shot");
if (shot) applyShot(state, shot);

const canvas = document.getElementById("game");
const statusEl = document.getElementById("status");
const toastEl = document.getElementById("toast");
let mouse = null;
let lastMessage = "";

function resize() {
  const wrap = canvas.parentElement.getBoundingClientRect();
  canvas.width = Math.max(320, Math.floor(wrap.width));
  canvas.height = Math.max(240, Math.floor(wrap.height));
}
window.addEventListener("resize", resize);
resize();

function showToast(text) {
  toastEl.textContent = text;
  toastEl.style.opacity = "1";
  clearTimeout(showToast._t);
  showToast._t = setTimeout(() => { toastEl.style.opacity = "0"; }, 2200);
}

function renderHUD() {
  const season = SEASONS[seasonIndex(state)];
  // Season calendar: 30 day cells, today highlighted.
  const cal = document.getElementById("calendar");
  cal.querySelectorAll(".cal-day").forEach((el) => el.remove());
  const today = dayInSeason(state);
  for (let d = 1; d <= SEASON_DAYS; d++) {
    const cell = document.createElement("span");
    cell.className = "cal-day" + (d === today ? " today" : d < today ? " past" : "");
    cell.textContent = d;
    cal.appendChild(cell);
  }
  document.getElementById("season-badge").textContent = `${season.name} · Day ${state.day} (${today}/30)`;
  document.getElementById("coins").textContent = `🪙 ${state.coins} coins`;
  document.getElementById("goal").textContent = state.won
    ? `🎉 Goal reached! ${state.earned}/${GOAL_COINS} coins`
    : `Goal: earn ${GOAL_COINS} coins by Day 30 (${state.earned}/${GOAL_COINS})`;
  document.getElementById("weather").textContent = WEATHERS[state.weatherIndex];
  document.getElementById("clock").textContent = TIMES[state.timeIndex] + (isNight(state) ? " 🌙" : " ☀️");
  const bees = state.plots.flat().filter((p) => p.bee).length;
  document.getElementById("bees").textContent = `${bees} buzzing`;
  document.getElementById("score").textContent = String(state.score);
  document.getElementById("message").textContent = state.message;
  statusEl.textContent = state.message;

  const seedsEl = document.getElementById("seeds");
  seedsEl.innerHTML = "";
  for (const id of CROP_ORDER) {
    const row = document.createElement("div");
    row.className = "inv-row";
    row.innerHTML = `<span>${CROPS[id].name} seeds</span><b>${state.seeds[id]} × ${CROPS[id].seedPrice}c</b>`;
    const buy = document.createElement("button");
    buy.textContent = "Buy 2";
    buy.style.cssText = "background:#ffd94d;border:none;border-radius:4px;padding:1px 8px;cursor:pointer;font-size:11px;";
    buy.addEventListener("click", () => { ensureAudio(); import("./world.js").then((m) => { if (m.buySeeds(state, id, 2)) sfx.coin(); renderHUD(); }); });
    row.appendChild(buy);
    seedsEl.appendChild(row);
  }
  const harvestEl = document.getElementById("harvest");
  harvestEl.innerHTML = "";
  let total = 0;
  for (const id of CROP_ORDER) {
    if (state.harvest[id] <= 0) continue;
    total += state.harvest[id];
    const row = document.createElement("div");
    row.className = "inv-row";
    row.innerHTML = `<span>${CROPS[id].name}</span><b>${state.harvest[id]} × ${CROPS[id].sellPrice}c</b>`;
    harvestEl.appendChild(row);
  }
  if (total === 0) harvestEl.innerHTML = `<div class="inv-row"><span>Nothing yet — harvest ripe crops!</span><b>0</div>`;

  const toolsEl = document.getElementById("tools");
  toolsEl.innerHTML = "";
  for (const tool of TOOLS) {
    const btn = document.createElement("button");
    btn.className = "tool" + (state.selectedTool === tool.id ? " selected" : "");
    btn.innerHTML = `<span>${tool.label}</span><span class="key">${tool.key}</span>`;
    btn.title = tool.hint;
    btn.addEventListener("click", () => { ensureAudio(); state.selectedTool = tool.id; state.message = tool.hint; renderHUD(); });
    toolsEl.appendChild(btn);
  }
}

function frame() {
  render(canvas, state, mouse);
  if (state.message !== lastMessage) {
    lastMessage = state.message;
    if (!shot) showToast(state.message);
    renderHUD();
  }
  requestAnimationFrame(frame);
}

attachInput(canvas, state, rng, (m) => { mouse = m; renderHUD(); });
window.addEventListener("garden:advance", () => {
  advanceTime(state, rng);
  if (state.timeIndex === 0) sfx.plant();
  renderHUD();
});
window.addEventListener("pointerdown", ensureAudio, { once: true });

// Auto-advance time every 12 seconds in live play (not in shot mode).
if (!shot) setInterval(() => { advanceTime(state, rng); renderHUD(); }, 12000);

renderHUD();
frame();
