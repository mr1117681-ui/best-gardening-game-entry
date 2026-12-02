// Moonpetal Garden — input: mouse + keyboard.
// Clicking a plot uses the selected tool; keys 1-6 pick tools, N advances
// time, B buys seeds for the selected crop, S sells the harvest basket.

import { CROPS } from "./config.js";
import { tillPlot, plantSeed, waterPlot, harvestPlot, shooPest, buySeeds, sellAllHarvest } from "./world.js";
import { plotAt } from "./render.js";

export function useToolOnPlot(state, r, c, rng) {
  const plot = state.plots[r][c];
  if (plot.pest) return shooPest(state, r, c);
  const tool = state.selectedTool;
  if (tool === "hoe") return tillPlot(state, r, c);
  if (tool === "water") return waterPlot(state, r, c);
  if (tool === "harvest") return harvestPlot(state, r, c);
  if (CROPS[tool]) return plantSeed(state, r, c, tool);
  return false;
}

export function attachInput(canvas, state, rng, onChange) {
  let mouse = null;
  canvas.addEventListener("mousemove", (e) => {
    const rect = canvas.getBoundingClientRect();
    mouse = { x: (e.clientX - rect.left) * (canvas.width / rect.width), y: (e.clientY - rect.top) * (canvas.height / rect.height) };
    state.hover = plotAt(canvas, mouse.x, mouse.y);
    onChange(mouse);
  });
  canvas.addEventListener("mouseleave", () => { mouse = null; state.hover = null; onChange(null); });
  canvas.addEventListener("click", (e) => {
    const rect = canvas.getBoundingClientRect();
    const x = (e.clientX - rect.left) * (canvas.width / rect.width);
    const y = (e.clientY - rect.top) * (canvas.height / rect.height);
    const hit = plotAt(canvas, x, y);
    if (hit) {
      useToolOnPlot(state, hit.r, hit.c, rng);
      onChange(mouse);
    }
  });
  window.addEventListener("keydown", (e) => {
    const tools = { 1: "hoe", 2: "tomato", 3: "carrot", 4: "pumpkin", 5: "water", 6: "harvest" };
    if (tools[e.key]) {
      state.selectedTool = tools[e.key];
      state.message = `Selected: ${tools[e.key]}.`;
      onChange(mouse);
    } else if (e.key === " " || e.key.toLowerCase() === "n") {
      e.preventDefault();
      // Advance time is handled by main.js via the exported hook below.
      window.dispatchEvent(new CustomEvent("garden:advance"));
    } else if (e.key.toLowerCase() === "b") {
      const crop = CROPS[state.selectedTool] ? state.selectedTool : "tomato";
      buySeeds(state, crop, 2);
      onChange(mouse);
    } else if (e.key.toLowerCase() === "s") {
      sellAllHarvest(state);
      onChange(mouse);
    } else if (e.key.toLowerCase() === "h") {
      let done = false;
      for (let r = 0; r < state.plots.length; r++)
        for (let c = 0; c < state.plots[r].length; c++)
          if (state.plots[r][c].crop && state.plots[r][c].stage >= 3) done = harvestPlot(state, r, c) || done;
      if (!done) state.message = "Nothing ripe to harvest yet.";
      onChange(mouse);
    }
  });
  return () => mouse;
}
