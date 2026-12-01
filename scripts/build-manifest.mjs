// Scans wallpapers/ (flat), makes thumbnails + metadata, writes site/public/wallpapers.json.
// Idempotent: thumbnails are keyed by content hash and skipped if they already exist.
import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import { copyFile, mkdir, readdir, readFile, rm, stat, writeFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const ROOT = path.resolve(import.meta.dirname, "..");
const SRC = path.join(ROOT, "wallpapers");
const PUBLIC = path.join(ROOT, "site", "public");
const OUT_FULL = path.join(PUBLIC, "wallpapers");
const OUT_THUMBS = path.join(PUBLIC, "thumbs");
const MANIFEST = path.join(PUBLIC, "wallpapers.json");

const EXTENSIONS = new Set([".jpg", ".jpeg", ".png", ".webp", ".avif"]);
const THUMB_WIDTH = 480;
const CONCURRENCY = 4;

const titleFromFile = (file) => {
  const t = path.parse(file).name.replace(/[-_.]+/g, " ").replace(/\s+/g, " ").trim();
  return t.charAt(0).toUpperCase() + t.slice(1);
};

const toHex = ({ r, g, b }) =>
  "#" + [r, g, b].map((v) => Math.round(v).toString(16).padStart(2, "0")).join("");

function hueBucket({ r, g, b }) {
  const [R, G, B] = [r, g, b].map((v) => v / 255);
  const max = Math.max(R, G, B), min = Math.min(R, G, B);
  const l = (max + min) / 2, d = max - min;
  if (d === 0) return "gray";
  const s = d / (1 - Math.abs(2 * l - 1));
  if (s < 0.15 || l < 0.08 || l > 0.95) return "gray";
  let h;
  if (max === R) h = ((G - B) / d) % 6;
  else if (max === G) h = (B - R) / d + 2;
  else h = (R - G) / d + 4;
  h = (h * 60 + 360) % 360;
  if (h < 15 || h >= 345) return "red";
  if (h < 45) return "orange";
  if (h < 70) return "yellow";
  if (h < 160) return "green";
  if (h < 200) return "teal";
  if (h < 255) return "blue";
  if (h < 295) return "purple";
  return "pink";
}

const orientationOf = (w, h) => (w / h >= 2 ? "ultrawide" : w < h ? "portrait" : "landscape");
const tierOf = (w, h) => {
  const long = Math.max(w, h);
  return long >= 3840 ? "4K" : long >= 2560 ? "1440p" : long >= 1920 ? "1080p" : "low";
};

function addedDate(file, mtime) {
  try {
    const out = execFileSync(
      "git",
      ["log", "--diff-filter=A", "--follow", "--format=%aI", "--", path.relative(ROOT, file)],
      { cwd: ROOT, encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] },
    ).trim();
    const lines = out.split("\n").filter(Boolean);
    if (lines.length) return lines[lines.length - 1];
  } catch {
    /* not a git repo / untracked file */
  }
  return mtime.toISOString();
}

async function processFile(file) {
  const abs = path.join(SRC, file);
  const [buf, st] = await Promise.all([readFile(abs), stat(abs)]);
  const hash = createHash("sha1").update(buf).digest("hex").slice(0, 10);

  const meta = await sharp(buf).metadata();
  const swap = (meta.orientation ?? 1) >= 5; // EXIF rotation swaps axes
  const width = swap ? meta.height : meta.width;
  const height = swap ? meta.width : meta.height;

  const thumb = `${hash}.webp`;
  const thumbPath = path.join(OUT_THUMBS, thumb);
  if (!(await stat(thumbPath).catch(() => null))) {
    await sharp(buf).rotate().resize({ width: THUMB_WIDTH }).webp({ quality: 78 }).toFile(thumbPath);
  }

  const { dominant } = await sharp(thumbPath).stats();

  const dest = path.join(OUT_FULL, file);
  const destStat = await stat(dest).catch(() => null);
  if (!destStat || destStat.size !== st.size) await copyFile(abs, dest);

  return {
    name: file,
    title: titleFromFile(file),
    file,
    thumb,
    width,
    height,
    bytes: st.size,
    hash,
    color: toHex(dominant),
    hue: hueBucket(dominant),
    orientation: orientationOf(width, height),
    tier: tierOf(width, height),
    added: addedDate(abs, st.mtime),
  };
}

async function main() {
  await mkdir(SRC, { recursive: true });
  await mkdir(OUT_FULL, { recursive: true });
  await mkdir(OUT_THUMBS, { recursive: true });

  const entries = await readdir(SRC, { withFileTypes: true });
  const files = [];
  for (const e of entries) {
    if (e.name.startsWith(".")) continue;
    if (!e.isFile()) {
      console.warn(`skip (not a file, folders are ignored): ${e.name}`);
      continue;
    }
    if (!EXTENSIONS.has(path.extname(e.name).toLowerCase())) {
      console.warn(`skip (unsupported type): ${e.name}`);
      continue;
    }
    files.push(e.name);
  }

  const items = [];
  for (let i = 0; i < files.length; i += CONCURRENCY) {
    const chunk = await Promise.all(files.slice(i, i + CONCURRENCY).map(processFile));
    items.push(...chunk);
  }

  // duplicate content under different names
  const byHash = new Map();
  for (const it of items) byHash.set(it.hash, [...(byHash.get(it.hash) ?? []), it.file]);
  for (const names of byHash.values())
    if (names.length > 1) console.warn(`duplicate content: ${names.join(", ")}`);

  // drop stale generated files (deleted/renamed wallpapers)
  const keepFull = new Set(items.map((i) => i.file));
  const keepThumbs = new Set(items.map((i) => i.thumb));
  for (const f of await readdir(OUT_FULL)) if (!keepFull.has(f)) await rm(path.join(OUT_FULL, f));
  for (const f of await readdir(OUT_THUMBS)) if (!keepThumbs.has(f)) await rm(path.join(OUT_THUMBS, f));

  items.sort((a, b) => b.added.localeCompare(a.added) || a.file.localeCompare(b.file));
  await writeFile(
    MANIFEST,
    JSON.stringify({ generatedAt: new Date().toISOString(), count: items.length, wallpapers: items }, null, 2),
  );
  console.log(`manifest: ${items.length} wallpapers`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
