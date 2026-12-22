// Serves the render room and stores the frames it posts back as PNGs in avant/.render/<scene>/.
import { createServer } from "node:http";
import { mkdir, readdir, readFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const HERE = import.meta.dirname;
const OUT = path.join(HERE, "../../.render");
const PORT = Number(process.env.PORT ?? 3300);
const TYPES = { ".html": "text/html", ".js": "text/javascript", ".glsl": "text/plain" };
const SCENE = /^\/frames\/([a-z0-9-]+)(?:\/(\d+))?$/;

async function body(req) {
  const chunks = [];
  for await (const c of req) chunks.push(c);
  return Buffer.concat(chunks);
}

async function frames(req, res, url, [, scene, index]) {
  const dir = path.join(OUT, scene);
  await mkdir(dir, { recursive: true });
  if (req.method === "GET") {
    const files = await readdir(dir);
    res.end(JSON.stringify(files.filter((f) => f.endsWith(".png")).map((f) => Number.parseInt(f, 10))));
    return;
  }
  const raw = { width: Number(url.searchParams.get("w")), height: Number(url.searchParams.get("h")), channels: 4 };
  const file = path.join(dir, `${String(index).padStart(4, "0")}.png`);
  await sharp(await body(req), { raw }).flip().png({ compressionLevel: 3 }).toFile(file);
  res.end("ok");
}

async function page(res, pathname) {
  const file = path.join(HERE, path.normalize(pathname === "/" ? "/index.html" : pathname));
  const type = TYPES[path.extname(file)];
  if (!file.startsWith(HERE) || !type) throw Object.assign(new Error("not found"), { code: "ENOENT" });
  res.setHeader("content-type", type);
  res.setHeader("cache-control", "no-store");
  res.end(await readFile(file));
}

const server = createServer(async (req, res) => {
  const url = new URL(req.url, "http://localhost");
  const match = url.pathname.match(SCENE);
  try {
    await (match ? frames(req, res, url, match) : page(res, url.pathname));
  } catch (e) {
    res.statusCode = e.code === "ENOENT" ? 404 : 500;
    res.end(e.message);
    if (res.statusCode === 500) console.error(e);
  }
});
server.listen(PORT, "127.0.0.1", () => console.log(`Render room: http://localhost:${PORT}`));
