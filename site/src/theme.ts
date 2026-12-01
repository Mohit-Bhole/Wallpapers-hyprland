import { argbFromHex, hexFromArgb, themeFromSourceColor } from "@material/material-color-utilities";

export type Mode = "dark" | "light";
export const DEFAULT_SEED = "#4f8fe0";

let seed = DEFAULT_SEED;
let mode: Mode = readMode();

function readMode(): Mode {
  try {
    return localStorage.getItem("mode") === "light" ? "light" : "dark"; // dark by default
  } catch {
    return "dark";
  }
}

const kebab = (s: string) => s.replace(/[A-Z]/g, (m) => "-" + m.toLowerCase());

export const getMode = () => mode;

export function toggleMode(): Mode {
  mode = mode === "dark" ? "light" : "dark";
  try {
    localStorage.setItem("mode", mode);
  } catch {
    /* storage unavailable */
  }
  applyDynamicTheme(seed);
  return mode;
}

/** Generates an M3 scheme from a seed color and writes it as --md-sys-color-* on <html>. */
export function applyDynamicTheme(seedHex: string): void {
  seed = seedHex;
  const root = document.documentElement;
  root.dataset.mode = mode;

  const theme = themeFromSourceColor(argbFromHex(seedHex));
  const dark = mode === "dark";
  const scheme = dark ? theme.schemes.dark : theme.schemes.light;

  for (const [key, argb] of Object.entries(scheme.toJSON())) {
    root.style.setProperty(`--md-sys-color-${kebab(key)}`, hexFromArgb(argb as number));
  }
  root.style.setProperty("--md-sys-color-surface-tint", hexFromArgb(scheme.primary));

  // Scheme has no surface-container roles; derive them from the neutral palette.
  const n = theme.palettes.neutral;
  const tones = dark
    ? { "-lowest": 4, "-low": 10, "": 12, "-high": 17, "-highest": 22 }
    : { "-lowest": 100, "-low": 96, "": 94, "-high": 92, "-highest": 90 };
  for (const [suffix, tone] of Object.entries(tones)) {
    root.style.setProperty(`--md-sys-color-surface-container${suffix}`, hexFromArgb(n.tone(tone)));
  }
}

export function initTheme(): void {
  applyDynamicTheme(DEFAULT_SEED);
}
