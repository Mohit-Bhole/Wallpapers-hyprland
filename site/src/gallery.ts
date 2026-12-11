import { applyDynamicTheme, getMode, toggleMode } from "./theme";

export interface Wallpaper {
  name: string;
  title: string;
  file: string;
  thumb: string;
  width: number;
  height: number;
  bytes: number;
  hash: string;
  color: string;
  hue: string;
  orientation: string;
  tier: string;
  added: string;
}
interface Manifest {
  generatedAt: string;
  count: number;
  wallpapers: Wallpaper[];
}
type Sort = "newest" | "name" | "size";

const BASE = import.meta.env.BASE_URL;
// Caelestia's wallpaper switcher reads ~/Pictures/Wallpapers by default.
const WALLPAPER_DIR = "~/Pictures/Wallpapers";
const HUE_ORDER = ["red", "orange", "yellow", "green", "teal", "blue", "purple", "pink", "gray"];
const HUE_COLORS: Record<string, string> = {
  red: "#ef5350", orange: "#ff9800", yellow: "#fdd835", green: "#66bb6a", teal: "#26a69a",
  blue: "#42a5f5", purple: "#ab47bc", pink: "#ec407a", gray: "#9e9e9e",
};
const SORTS: { key: Sort; label: string; icon: string }[] = [
  { key: "newest", label: "Newest first", icon: "schedule" },
  { key: "name", label: "Name", icon: "sort_by_alpha" },
  { key: "size", label: "Largest file", icon: "storage" },
];

const $ = <T extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id) as T;
const RAW = "https://raw.githubusercontent.com/Mohit-Bhole/wallpaper-collection/main/wallpapers/";
const fullUrl = (w: Wallpaper) => `${RAW}${encodeURIComponent(w.file)}`;
const thumbUrl = (w: Wallpaper) => `${BASE}thumbs/${w.thumb}`;
const caelestiaCmd = (w: Wallpaper) => `caelestia wallpaper -f ${WALLPAPER_DIR}/${w.file}`;
const hyprLine = (w: Wallpaper) => `wallpaper = ,${WALLPAPER_DIR}/${w.file}`;
const mb = (b: number) => `${(b / 1048576).toFixed(1)} MB`;

const state = { query: "", hue: null as string | null, sort: "newest" as Sort };
let all: Wallpaper[] = [];
let current: Wallpaper | null = null;
const cardEls = new Map<string, HTMLElement>();

const sorters: Record<Sort, (a: Wallpaper, b: Wallpaper) => number> = {
  newest: (a, b) => b.added.localeCompare(a.added),
  name: (a, b) => a.title.localeCompare(b.title),
  size: (a, b) => b.bytes - a.bytes,
};

function visible(): Wallpaper[] {
  const q = state.query.trim().toLowerCase();
  return all
    .filter((w) => (!q || w.title.toLowerCase().includes(q)) && (!state.hue || w.hue === state.hue))
    .sort(sorters[state.sort]);
}

/* ---------- toast ---------- */
let toastTimer: number | undefined;
function toast(msg: string): void {
  const el = $("toast");
  el.textContent = msg;
  el.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => el.classList.remove("show"), 1800);
}

/* ---------- backdrop + dynamic color ---------- */
let layer = 0;
function setBackdrop(url: string): void {
  const layers = [$("bg-a"), $("bg-b")];
  const next = layers[layer ^ 1];
  next.style.backgroundImage = `url("${url}")`;
  next.classList.add("on");
  layers[layer].classList.remove("on");
  layer ^= 1;
}

/** The "active" wallpaper drives the whole page's color scheme and backdrop. */
function activate(w: Wallpaper): void {
  applyDynamicTheme(w.color);
  setBackdrop(thumbUrl(w));
  for (const el of cardEls.values()) el.classList.remove("active");
  cardEls.get(w.file)?.classList.add("active");
}

/* ---------- grid ---------- */
function makeCard(w: Wallpaper): HTMLElement {
  const card = document.createElement("button");
  card.className = "card";
  card.style.setProperty("--dominant", w.color);
  if (current?.file === w.file) card.classList.add("active");

  const img = new Image();
  img.src = thumbUrl(w);
  img.alt = w.title;
  img.loading = "lazy";
  img.decoding = "async";

  const badge = document.createElement("span");
  badge.className = "badge";
  badge.textContent = w.tier;

  const label = document.createElement("span");
  label.className = "label";
  const title = document.createElement("span");
  title.className = "label-title";
  title.textContent = w.title;
  const sub = document.createElement("span");
  sub.className = "label-sub";
  sub.textContent = `${w.width}×${w.height}`;
  label.append(title, sub);

  card.append(img, badge, label);
  card.addEventListener("click", () => openPanel(w));
  cardEls.set(w.file, card);
  return card;
}

function render(): void {
  const list = visible();
  cardEls.clear();
  const frag = document.createDocumentFragment();
  for (const w of list) frag.append(makeCard(w));
  $("grid").replaceChildren(frag);
  $("empty").hidden = list.length > 0;
  $("count").textContent = list.length === all.length ? `${all.length}` : `${list.length} / ${all.length}`;
}

function buildChips(): void {
  const present = new Set(all.map((w) => w.hue));
  const chips: HTMLElement[] = [];
  for (const hue of HUE_ORDER.filter((h) => present.has(h))) {
    const chip = document.createElement("md-filter-chip") as HTMLElement & { selected: boolean };
    chip.setAttribute("label", hue);
    chip.dataset.hue = hue;
    const dot = document.createElement("span");
    dot.slot = "icon";
    dot.className = "dot";
    dot.style.background = HUE_COLORS[hue];
    chip.append(dot);
    chip.addEventListener("click", () => {
      // let the chip finish its own toggle, then force single-select
      setTimeout(() => {
        state.hue = state.hue === hue ? null : hue;
        for (const c of chips) (c as HTMLElement & { selected: boolean }).selected = c.dataset.hue === state.hue;
        render();
      }, 0);
    });
    chips.push(chip);
  }
  $("hue-chips").replaceChildren(...chips);
}

/* ---------- detail panel ---------- */
function tile(icon: string, label: string, value: string): HTMLElement {
  const el = document.createElement("div");
  el.className = "tile";
  const ic = document.createElement("md-icon");
  ic.textContent = icon;
  const text = document.createElement("div");
  const small = document.createElement("small");
  small.textContent = label;
  const strong = document.createElement("strong");
  strong.textContent = value;
  text.append(small, strong);
  el.append(ic, text);
  return el;
}

const isOpen = () => $("panel").classList.contains("open");

function openPanel(w: Wallpaper): void {
  current = w;
  activate(w);

  const img = $<HTMLImageElement>("p-img");
  img.style.backgroundImage = `url("${thumbUrl(w)}")`;
  img.style.aspectRatio = `${w.width} / ${w.height}`;
  img.alt = w.title;
  img.src = fullUrl(w);

  const added = new Date(w.added).toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" });
  $("p-title").textContent = w.title;
  $("p-file").textContent = w.file;
  $("p-tiles").replaceChildren(
    tile("aspect_ratio", "Resolution", `${w.width}×${w.height} · ${w.tier}`),
    tile("storage", "Size", mb(w.bytes)),
    tile(w.orientation === "portrait" ? "crop_portrait" : "crop_landscape", "Shape", w.orientation),
    tile("calendar_month", "Added", added),
  );

  $("panel").classList.add("open");
  ($("panel") as HTMLElement & { inert: boolean }).inert = false;
  $("scrim").classList.add("open");
  cardEls.get(w.file)?.scrollIntoView({ block: "nearest", behavior: "smooth" });
}

function closePanel(): void {
  $("panel").classList.remove("open");
  ($("panel") as HTMLElement & { inert: boolean }).inert = true;
  $("scrim").classList.remove("open");
  $<HTMLImageElement>("p-img").removeAttribute("src");
}

function step(delta: number): void {
  const list = visible();
  if (!list.length || !current) return;
  const i = list.findIndex((w) => w.file === current!.file);
  openPanel(list[(i + delta + list.length) % list.length]);
}

async function copy(text: string, what: string): Promise<void> {
  try {
    await navigator.clipboard.writeText(text);
    toast(`Copied ${what}`);
  } catch {
    toast("Clipboard unavailable");
  }
}

/* ---------- init ---------- */
export async function initGallery(): Promise<void> {
  const res = await fetch(`${BASE}wallpapers.json`, { cache: "no-cache" });
  if (!res.ok) throw new Error(`wallpapers.json: ${res.status}`);
  all = ((await res.json()) as Manifest).wallpapers;

  buildChips();
  render();
  if (all.length) activate(all[0]); // newest wallpaper sets the initial theme

  const search = $<HTMLInputElement>("search");
  search.addEventListener("input", () => {
    state.query = search.value;
    render();
  });

  $("btn-search").addEventListener("click", () => search.focus());
  $("btn-shuffle").addEventListener("click", () => {
    const list = visible();
    if (list.length) openPanel(list[Math.floor(Math.random() * list.length)]);
  });
  $("btn-sort").addEventListener("click", () => {
    const i = SORTS.findIndex((s) => s.key === state.sort);
    const next = SORTS[(i + 1) % SORTS.length];
    state.sort = next.key;
    $("sort-icon").textContent = next.icon;
    toast(`Sort: ${next.label}`);
    render();
  });

  const modeIcon = $("mode-icon");
  const syncModeIcon = () => (modeIcon.textContent = getMode() === "dark" ? "light_mode" : "dark_mode");
  syncModeIcon();
  $("btn-mode").addEventListener("click", () => {
    toggleMode();
    syncModeIcon();
  });

  if (location.hostname.endsWith(".github.io")) {
    const owner = location.hostname.split(".")[0];
    const repo = $("btn-repo");
    repo.setAttribute("href", `https://github.com/${owner}/wallpaper-collection`);
    repo.setAttribute("target", "_blank");
    repo.hidden = false;
  }

  $("p-close").addEventListener("click", closePanel);
  $("scrim").addEventListener("click", closePanel);
  $("p-prev").addEventListener("click", () => step(-1));
  $("p-next").addEventListener("click", () => step(1));
  $("p-copy-c").addEventListener("click", () => current && copy(caelestiaCmd(current), "caelestia command"));
  $("p-copy-h").addEventListener("click", () => current && copy(hyprLine(current), "hyprpaper line"));
  // the download attribute is ignored for other domains, so fetch the file first
  $("p-download").addEventListener("click", async () => {
    if (!current) return;
    const { file } = current;
    const url = fullUrl(current);
    try {
      const res = await fetch(url);
      if (!res.ok) throw new Error(String(res.status));
      const a = document.createElement("a");
      a.href = URL.createObjectURL(await res.blob());
      a.download = file;
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 60_000);
    } catch {
      window.open(url, "_blank");
    }
  });

  document.addEventListener("keydown", (e) => {
    const typing = e.target === search;
    if (e.key === "Escape") {
      if (isOpen()) closePanel();
      else search.blur();
    } else if (!typing && e.key === "/") {
      e.preventDefault();
      search.focus();
    } else if (!typing && isOpen() && e.key === "ArrowLeft") step(-1);
    else if (!typing && isOpen() && e.key === "ArrowRight") step(1);
  });
}
