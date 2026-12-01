# Wallpapers-hyprland

Personal wallpaper backup for Hyprland, with a Material 3 gallery on GitHub Pages.
The `wallpapers/` folder is the source of truth; the site is generated from it.

## Add a wallpaper

Drop the image into `wallpapers/` (flat, no subfolders), commit, push. Actions rebuilds and deploys.
Supported: jpg, jpeg, png, webp, avif. Keep each file under 100 MB (git limit).

## Restore on a new machine

```sh
git clone https://github.com/<your-user>/Wallpapers-hyprland.git ~/Wallpapers-hyprland
ln -s ~/Wallpapers-hyprland/wallpapers ~/Pictures/Wallpapers   # remove/rename an existing ~/Pictures/Wallpapers first
```

Caelestia's wallpaper switcher reads `~/Pictures/Wallpapers` by default, so the symlink is all it needs.
The site's copy buttons assume that path (`WALLPAPER_DIR` in `site/src/gallery.ts`).

## One-time GitHub setup

Settings → Pages → Source: **GitHub Actions**. Commit `package-lock.json` (run `npm install` once).
`base` in `site/vite.config.ts` must equal the repo name.

## Local dev

```sh
npm install
npm run dev        # builds manifest, serves at http://localhost:5173/Wallpapers-hyprland/
```
