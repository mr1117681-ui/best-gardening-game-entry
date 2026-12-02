// Moonpetal Garden — world: planting, watering, growth, pests, bees, harvest.
// All rules live here. Deterministic given the same clicks and the same seed.

import { CROPS, SEASONS, PEST_CHANCE, BEE_BONUS_COINS, GOAL_COINS } from "./config.js";
import { seasonIndex, isNight, newPlot } from "./state.js";

// A tiny deterministic RNG so ?seed=1 screenshots always look the same.
export function makeRng(seed) {
  let s = (seed >>> 0) || 1;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export function tillPlot(state, r, c) {
  const p = state.plots[r][c];
  if (p.tilled) { state.message = "That bed is already tilled."; return false; }
  if (p.crop) { state.message = "A crop is growing there!"; return false; }
  p.tilled = true;
  state.score += 1;
  state.message = "Bed tilled — ready for seeds.";
  return true;
}

export function plantSeed(state, r, c, cropId) {
  const p = state.plots[r][c];
  const crop = CROPS[cropId];
  if (!crop) return false;
  if (!p.tilled) { state.message = "Till the bed with the hoe first!"; return false; }
  if (p.crop) { state.message = "Something already grows there."; return false; }
  if (state.seeds[cropId] <= 0) {
    state.message = `No ${crop.name} seeds left — buy more at the market!`;
    return false;
  }
  state.seeds[cropId]--;
  p.crop = cropId;
  p.stage = 0;
  p.daysGrown = 0;
  p.water = 1;
  state.plantedCount++;
  state.score += 2;
  state.message = `${crop.name} planted. Water it every day!`;
  return true;
}

export function waterPlot(state, r, c) {
  const p = state.plots[r][c];
  if (!p.crop) { state.message = "Nothing to water there — plant a seed first."; return false; }
  if (p.stage >= 3) { state.message = "It is ripe — harvest it instead!"; return false; }
  if (p.water >= 2) { state.message = "Already well watered."; return false; }
  p.water = 2;
  state.wateredCount++;
  state.score += 1;
  state.message = "Splish splash! The crop drinks it up.";
  return true;
}

export function harvestPlot(state, r, c) {
  const p = state.plots[r][c];
  if (!p.crop || p.stage < 3) { state.message = "Not ripe yet — wait for it to grow."; return false; }
  const crop = CROPS[p.crop];
  let value = crop.sellPrice;
  if (p.bee) { value += BEE_BONUS_COINS; state.message = `Bee-pollinated ${crop.name} sold for ${value} coins!`; }
  else state.message = `${crop.name} harvested and sold for ${value} coins!`;
  state.harvest[p.crop]++;
  state.coins += value;
  state.earned += value;
  state.harvestedCount++;
  state.score += 5;
  state.plots[r][c] = newPlot();
  if (state.earned >= GOAL_COINS && !state.won) {
    state.won = true;
    state.message = `🎉 GOAL REACHED! You earned ${GOAL_COINS} coins — Moonpetal Master!`;
  }
  return true;
}

export function shooPest(state, r, c) {
  const p = state.plots[r][c];
  if (!p.pest) return false;
  p.pest = false;
  state.score += 3;
  state.message = "Aphids shooed away — the crop is safe!";
  return true;
}

export function buySeeds(state, cropId, n = 2) {
  const crop = CROPS[cropId];
  const cost = crop.seedPrice * n;
  if (state.coins < cost) { state.message = `Not enough coins for ${n} ${crop.name} seeds (${cost}).`; return false; }
  state.coins -= cost;
  state.seeds[cropId] += n;
  state.message = `Bought ${n} ${crop.name} seeds for ${cost} coins.`;
  return true;
}

export function sellAllHarvest(state) {
  let total = 0;
  for (const id of Object.keys(state.harvest)) {
    total += state.harvest[id] * CROPS[id].sellPrice;
    state.harvest[id] = 0;
  }
  if (total > 0) {
    state.coins += total;
    state.earned += total;
    state.message = `Sold the whole basket for ${total} coins!`;
  }
  return total;
}

// Advance one time slot; every 4 slots is a new day.
export function advanceTime(state, rng) {
  state.timeIndex++;
  if (state.timeIndex >= 4) {
    state.timeIndex = 0;
    advanceDay(state, rng);
  }
}

export function advanceDay(state, rng) {
  state.day++;
  if (state.day > 120) { state.over = true; state.message = "The season is over — what a garden!"; return; }
  const season = SEASONS[seasonIndex(state)];
  state.weatherIndex = Math.floor(rng() * 4);
  const rainy = state.weatherIndex === 2;
  for (const row of state.plots) {
    for (const p of row) {
      if (!p.crop) continue;
      if (rainy) p.water = 2;
      const crop = CROPS[p.crop];
      const bonus = season.bonus === p.crop ? 1 : 0;
      const need = Math.max(1, crop.growDays - bonus);
      if (p.water > 0) {
        p.daysGrown++;
        p.water--;
        if (p.daysGrown >= need && p.stage < 3) p.stage++;
        if (p.stage >= 3 && p.crop === "moonpetal" && !isNight(state)) p.stage = 3;
      } else {
        state.message = "A thirsty crop wilted a little — water daily!";
      }
      if (rng() < PEST_CHANCE && !p.pest) p.pest = true;
      p.bee = rng() < 0.25;
    }
  }
  // Fireflies appear at night and pollinate moonpetals.
  state.fireflies = [];
  if (state.timeIndex === 3) {
    for (let i = 0; i < 8; i++) state.fireflies.push({ x: rng(), y: rng(), t: rng() * 6 });
  }
  state.message = `Day ${state.day} — ${season.name}. ${season.bonusName}.`;
}
