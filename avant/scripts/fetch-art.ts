/**
 * One-time download of the public-domain paintings into public/art/, so the site serves them
 * itself instead of depending on Wikimedia at runtime.
 *
 *   node scripts/fetch-art.ts          # skips files that already exist
 *   node scripts/fetch-art.ts --force  # downloads everything again
 *
 * Needs Node 22.18+ (runs TypeScript directly). Follows Wikimedia's rules for automated clients:
 * a descriptive User-Agent, standard thumbnail widths, one request at a time.
 */
import { access, mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { artworks, artFileName } from "../src/data/art.ts";
import { commonsSourceUrl } from "../src/lib/wikimedia.ts";

const OUT_DIR = path.join(import.meta.dirname, "..", "public", "art");
const USER_AGENT = "MiloVisualLab-avant/0.1 (one-time fetch of public-domain paintings; Node fetch)";
const PAUSE_MS = 1500;
const MAX_TRIES = 4;

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

async function exists(file: string) {
  try {
    await access(file);
    return true;
  } catch {
    return false;
  }
}

async function download(url: string): Promise<Buffer> {
  for (let attempt = 1; attempt <= MAX_TRIES; attempt++) {
    const res = await fetch(url, { headers: { "user-agent": USER_AGENT }, signal: AbortSignal.timeout(60_000) });
    if (res.ok) {
      const type = res.headers.get("content-type") ?? "";
      if (!type.startsWith("image/")) throw new Error(`not an image (${type})`);
      return Buffer.from(await res.arrayBuffer());
    }
    if (res.status !== 429 && res.status < 500) throw new Error(`HTTP ${res.status}`);
    const wait = Number(res.headers.get("retry-after")) * 1000 || attempt * 5000;
    console.log(`  ${res.status}, retrying in ${Math.round(wait / 1000)}s`);
    await sleep(wait);
  }
  throw new Error(`gave up after ${MAX_TRIES} tries`);
}

async function main() {
  const force = process.argv.includes("--force");
  await mkdir(OUT_DIR, { recursive: true });
  let failed = 0;
  for (const art of artworks) {
    const target = path.join(OUT_DIR, artFileName(art));
    if (!force && (await exists(target))) {
      console.log(`= ${artFileName(art)} (already there)`);
      continue;
    }
    const url = commonsSourceUrl(art.file);
    try {
      const bytes = await download(url);
      await writeFile(target, bytes);
      console.log(`+ ${artFileName(art)}  ${(bytes.length / 1024).toFixed(0)} KB  ${art.artist}, ${art.title}`);
    } catch (err) {
      failed++;
      console.error(`! ${artFileName(art)}: ${(err as Error).message}\n  ${url}`);
    }
    await sleep(PAUSE_MS);
  }
  if (failed) {
    console.error(`\n${failed} painting(s) failed. Run the script again; it skips what's already downloaded.`);
    process.exitCode = 1;
  }
}

await main();
