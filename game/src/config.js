// Moonpetal Garden — config: crops, seasons, prices, tuning.
// Every number the game balances on lives here, in one place.

export const COLS = 6;
export const ROWS = 4;
export const SEASON_DAYS = 30;
export const GOAL_COINS = 150;
export const START_COINS = 40;

export const CROPS = {
  tomato: {
    name: "Tomato", seedPrice: 3, sellPrice: 9, growDays: 3,
    color: "#e64533", leaf: "#2f7a33", seedColor: "#c0392b",
    stages: ["seed", "sprout", "bush", "ripe tomatoes"],
  },
  carrot: {
    name: "Carrot", seedPrice: 2, sellPrice: 7, growDays: 2,
    color: "#ff8c1a", leaf: "#3a9e3f", seedColor: "#e67e22",
    stages: ["seed", "sprout", "leafy top", "ripe carrots"],
  },
  pumpkin: {
    name: "Pumpkin", seedPrice: 5, sellPrice: 16, growDays: 5,
    color: "#ff7f11", leaf: "#2f7a33", seedColor: "#d35400",
    stages: ["seed", "sprout", "vine", "ripe pumpkin"],
  },
  sunflower: {
    name: "Sunflower", seedPrice: 4, sellPrice: 12, growDays: 4,
    color: "#ffd400", leaf: "#2f7a33", seedColor: "#7a5c00",
    stages: ["seed", "sprout", "tall stalk", "blooming sunflower"],
  },
  strawberry: {
    name: "Strawberry", seedPrice: 4, sellPrice: 13, growDays: 3,
    color: "#ff2e63", leaf: "#2f7a33", seedColor: "#c2185b",
    stages: ["seed", "sprout", "runner", "ripe strawberries"],
  },
  moonpetal: {
    name: "Moonpetal", seedPrice: 8, sellPrice: 30, growDays: 4,
    color: "#b9a7ff", leaf: "#5b4fa8", seedColor: "#8e7bff",
    stages: ["seed", "sprout", "pale buds", "glowing moonpetal"],
    nightOnly: true,
  },
};

export const CROP_ORDER = ["tomato", "carrot", "pumpkin", "sunflower", "strawberry", "moonpetal"];

export const SEASONS = [
  { name: "Spring", color: "#7ec850", bonus: "tomato", bonusName: "Tomatoes grow 1 day faster" },
  { name: "Summer", color: "#ffb347", bonus: "sunflower", bonusName: "Sunflowers grow 1 day faster" },
  { name: "Autumn", color: "#e07b39", bonus: "pumpkin", bonusName: "Pumpkins grow 1 day faster" },
  { name: "Winter", color: "#9fd8ff", bonus: "moonpetal", bonusName: "Moonpetals grow 1 day faster" },
];

export const WEATHERS = ["Sunny", "Cloudy", "Rainy", "Breezy"];
export const TIMES = ["Morning", "Afternoon", "Evening", "Night"];

export const TOOLS = [
  { id: "hoe", key: "1", label: "🪏 Hoe — till a bed", hint: "Till bare soil before planting" },
  { id: "tomato", key: "2", label: "🍅 Plant Tomato", hint: "Plant a tomato seed" },
  { id: "carrot", key: "3", label: "🥕 Plant Carrot", hint: "Plant a carrot seed" },
  { id: "pumpkin", key: "4", label: "🎃 Plant Pumpkin", hint: "Plant a pumpkin seed" },
  { id: "water", key: "5", label: "💧 Watering Can", hint: "Water a thirsty plot" },
  { id: "harvest", key: "6", label: "🧺 Harvest Basket", hint: "Harvest ripe crops" },
];

export const PEST_CHANCE = 0.12;
export const BEE_BONUS_COINS = 2;
