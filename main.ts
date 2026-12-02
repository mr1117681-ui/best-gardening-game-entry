// Moonpetal Garden — make.fun entry program (Node 22).
//
// Copies the static game and its screenshots into the harness output
// directory and writes the dossier the judge reads. The game itself lives
// under game/ and needs no build step; this program only assembles the
// entry exactly as the kit's library describes it.

import { copyFileSync, existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-game.ts";

const repoRoot = dirname(fileURLToPath(import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";

function copyTree(sourceDir: string, targetDir: string): number {
  let copied = 0;
  mkdirSync(targetDir, { recursive: true });
  for (const entry of readdirSync(sourceDir)) {
    const from = join(sourceDir, entry);
    const to = join(targetDir, entry);
    if (statSync(from).isDirectory()) {
      copied += copyTree(from, to);
    } else {
      copyFileSync(from, to);
      copied += 1;
    }
  }
  return copied;
}

function requireDir(path: string, label: string): void {
  if (!existsSync(path) || !statSync(path).isDirectory()) {
    throw new Error(`Moonpetal Garden: missing ${label} directory: ${path}`);
  }
}

const gameDir = join(repoRoot, "game");
const shotsDir = join(repoRoot, "screenshots");
requireDir(gameDir, "game");
requireDir(shotsDir, "screenshots");
if (!existsSync(join(gameDir, "index.html"))) {
  throw new Error("Moonpetal Garden: missing game/index.html: the game must open from its own files");
}

// The output directory is a mount point in the grader: create it, never remove it.
mkdirSync(outDir, { recursive: true });
const gameFiles = copyTree(gameDir, join(outDir, "game"));
const shotFiles = copyTree(shotsDir, join(outDir, "screenshots"));

const dossier = buildDossier(outDir, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
});
writeFileSync(join(outDir, "dossier.json"), dossier);

console.log(
  `Moonpetal Garden: copied ${gameFiles} game files and ${shotFiles} screenshots to ${outDir}, wrote dossier.json (${dossier.length} bytes).`,
);
