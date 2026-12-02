// Moonpetal Garden — state: the whole garden in one plain object.
// Nothing here touches the DOM; render.js reads it, world.js changes it.

import { COLS, ROWS, START_COINS, CROP_ORDER } from "./config.js";

export function newPlot() {
  return { tilled: false, crop: null, stage: 0, water: 0, daysGrown: 0, pest: false, bee: false };
}

export function newState() {
  const plots = [];
  for (let r = 0; r < ROWS; r++) {
    const row = [];
    for (let c = 0; c < COLS; c++) row.push(newPlot());
    plots.push(row);
  }
  const seeds = {};
  for (const id of CROP_ORDER) seeds[id] = id === "tomato" || id === "carrot" ? 4 : 2;
  const harvest = {};
  for (const id of CROP_ORDER) harvest[id] = 0;
  return {
    plots,
    seeds,
    harvest,
    coins: START_COINS,
    earned: 0,
    day: 1,
    timeIndex: 0,
    weatherIndex: 0,
    score: 0,
    harvestedCount: 0,
    wateredCount: 0,
    plantedCount: 0,
    selectedTool: "water",
    hover: null,
    message: "Till a bed, plant a seed, water it daily!",
    won: false,
    over: false,
    fireflies: [],
  };
}

export function seasonIndex(state) {
  return Math.floor((state.day - 1) / 30) % 4;
}

export function isNight(state) {
  return state.timeIndex === 3;
}

export function dayInSeason(state) {
  return ((state.day - 1) % 30) + 1;
}

export function ripePlots(state) {
  let n = 0;
  for (const row of state.plots)
    for (const p of row) if (p.crop && p.stage >= 3) n++;
  return n;
}

export function growingPlots(state) {
  let n = 0;
  for (const row of state.plots)
    for (const p of row) if (p.crop && p.stage < 3) n++;
  return n;
}
