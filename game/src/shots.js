// Moonpetal Garden — shots: deterministic preset states for screenshots.
// ?shot=start  fresh tilled beds, sprouts, watering can in hand.
// ?shot=play   mixed growth stages, ripe crops, pests, bees, full inventory.
// ?shot=end    harvest day: ripe moonpetals at night, full basket, goal reached.

import { CROPS } from "./config.js";

function setPlot(state, r, c, cropId, stage, water = 2) {
  const p = state.plots[r][c];
  p.tilled = true;
  p.crop = cropId;
  p.stage = stage;
  p.water = water;
  p.daysGrown = stage;
}

export function applyShot(state, shot) {
  if (shot === "start") {
    state.day = 1;
    state.timeIndex = 0;
    state.weatherIndex = 0;
    state.selectedTool = "water";
    for (let r = 0; r < 4; r++)
      for (let c = 0; c < 6; c++) state.plots[r][c].tilled = true;
    setPlot(state, 0, 0, "tomato", 1);
    setPlot(state, 0, 1, "tomato", 1);
    setPlot(state, 0, 2, "carrot", 1);
    setPlot(state, 0, 3, "carrot", 0);
    setPlot(state, 1, 0, "sunflower", 1);
    setPlot(state, 1, 1, "pumpkin", 0);
    setPlot(state, 1, 2, "strawberry", 1);
    setPlot(state, 2, 4, "moonpetal", 0);
    state.message = "Day 1 — Spring. Till, plant, water!";
    return;
  }
  if (shot === "end") {
    state.day = 28;
    state.timeIndex = 3;
    state.weatherIndex = 0;
    state.selectedTool = "harvest";
    state.coins = 168;
    state.earned = 168;
    state.won = true;
    state.score = 412;
    state.harvestedCount = 31;
    for (let r = 0; r < 4; r++)
      for (let c = 0; c < 6; c++) state.plots[r][c].tilled = true;
    setPlot(state, 0, 0, "tomato", 3);
    setPlot(state, 0, 1, "tomato", 3);
    setPlot(state, 0, 2, "carrot", 3);
    setPlot(state, 0, 3, "pumpkin", 3);
    setPlot(state, 0, 4, "sunflower", 3);
    setPlot(state, 0, 5, "strawberry", 3);
    setPlot(state, 1, 0, "moonpetal", 3);
    setPlot(state, 1, 1, "moonpetal", 3);
    setPlot(state, 1, 2, "tomato", 2);
    setPlot(state, 1, 3, "carrot", 2);
    setPlot(state, 2, 0, "pumpkin", 2);
    setPlot(state, 2, 1, "sunflower", 1);
    state.plots[1][0].bee = true;
    state.harvest.tomato = 6;
    state.harvest.carrot = 5;
    state.harvest.pumpkin = 3;
    state.harvest.sunflower = 4;
    state.harvest.strawberry = 4;
    state.harvest.moonpetal = 2;
    state.fireflies = Array.from({ length: 8 }, (_, i) => ({ x: 0.1 + i * 0.1, y: 0.15 + (i % 3) * 0.2, t: i }));
    state.message = "🎉 GOAL REACHED! You earned 150 coins — Moonpetal Master!";
    return;
  }
  // Default: "play" — the richest mid-game scene.
  state.day = 12;
  state.timeIndex = 1;
  state.weatherIndex = 0;
  state.selectedTool = "water";
  state.coins = 86;
  state.earned = 74;
  state.score = 187;
  state.harvestedCount = 9;
  for (let r = 0; r < 4; r++)
    for (let c = 0; c < 6; c++) state.plots[r][c].tilled = true;
  setPlot(state, 0, 0, "tomato", 3);
  setPlot(state, 0, 1, "tomato", 2);
  setPlot(state, 0, 2, "carrot", 3);
  setPlot(state, 0, 3, "carrot", 1);
  setPlot(state, 0, 4, "pumpkin", 2);
  setPlot(state, 0, 5, "sunflower", 2);
  setPlot(state, 1, 0, "sunflower", 3);
  setPlot(state, 1, 1, "strawberry", 2);
  setPlot(state, 1, 2, "strawberry", 3);
  setPlot(state, 1, 3, "moonpetal", 2);
  setPlot(state, 1, 4, "moonpetal", 1);
  setPlot(state, 1, 5, "tomato", 0);
  setPlot(state, 2, 0, "pumpkin", 3);
  setPlot(state, 2, 1, "carrot", 2);
  setPlot(state, 2, 2, "tomato", 1);
  state.plots[0][0].pest = true;
  state.plots[1][0].bee = true;
  state.plots[2][0].bee = true;
  state.harvest.tomato = 3;
  state.harvest.carrot = 2;
  state.harvest.sunflower = 1;
  state.seeds.moonpetal = 3;
  state.message = "Day 12 — Spring. Water the thirsty crops, harvest the ripe ones!";
}
