<h1 align="center">Wallpapers Collection</h1>

<p align="center">
  A curated collection of high-resolution wallpapers for Linux desktops,<br>
  with a searchable Material 3 gallery that rebuilds itself whenever a wallpaper is added.
</p>

<p align="center">
  <a href="https://mohit-bhole.github.io/wallpaper-collection/">
    <img src="https://img.shields.io/badge/EXPLORE%20GALLERY-6750A4?style=for-the-badge&logo=githubpages&logoColor=white" alt="Explore the gallery">
  </a>
</p>

<p align="center">
  <a href="#features">Features</a> ·
  <a href="#use-the-wallpapers">Use the wallpapers</a> ·
  <a href="#adding-wallpapers">Adding wallpapers</a> ·
  <a href="#run-the-gallery-locally">Run locally</a> ·
  <a href="#project-structure">Structure</a>
</p>

## Preview

<table>
  <tr>
    <td width="33%"><img src="wallpapers/frieren-beyond-3840x2160-15152.jpg" alt="Frieren"></td>
    <td width="33%"><img src="wallpapers/satoru-gojo-jujutsu-3840x2160-9295.jpg" alt="Satoru Gojo"></td>
    <td width="33%"><img src="wallpapers/mountain-landscape-3840x2160-24317.jpg" alt="Mountain landscape"></td>
  </tr>
  <tr>
    <td width="33%"><img src="wallpapers/cozy-winterscape-3840x2160-21319.jpg" alt="Cozy winterscape"></td>
    <td width="33%"><img src="wallpapers/berserk-guts-colored-5k-3840x2160-13633.jpg" alt="Guts from Berserk"></td>
    <td width="33%"><img src="wallpapers/gargantua-black-3840x2160-9621.jpg" alt="Gargantua black hole"></td>
  </tr>
</table>

<p align="center">
  <b><a href="https://mohit-bhole.github.io/wallpaper-collection/">Browse the full collection in the gallery →</a></b>
</p>

## Features

- **Dynamic Material 3 theming**: the selected wallpaper sets the color scheme of the whole page
- **Search and filters**: find wallpapers by name, filter by dominant color, sort by newest, name or file size
- **Details panel**: resolution, file size, orientation and date added, with previous/next navigation
- **Full-resolution downloads** for every wallpaper
- **Desktop integration**: copy a `caelestia wallpaper -f` command or a hyprpaper line in one click
- **Shuffle**, keyboard shortcuts (`/` search, `←` `→` navigate, `Esc` close), and dark/light mode

## Use the wallpapers

This repository is also my wallpaper backup. The `wallpapers/` folder holds every original file, so restoring on a new machine is one clone. The repo is several hundred MB.

```sh
git clone https://github.com/Mohit-Bhole/wallpaper-collection.git ~/wallpaper-collection
ln -s ~/wallpaper-collection/wallpapers ~/Pictures/Wallpapers
```

Remove or rename an existing `~/Pictures/Wallpapers` first. This is the folder Caelestia's wallpaper switcher reads by default. To set one directly:

```sh
caelestia wallpaper -f ~/Pictures/Wallpapers/<file>
```

## Adding wallpapers

1. Put the image in `wallpapers/` (one flat folder, no subfolders).
2. Supported formats: JPG, JPEG, PNG, WebP, AVIF. Each file must be under 100 MB.
3. Commit and push to `main`.

A GitHub Actions workflow then rebuilds and publishes the gallery. For every image it generates a WebP thumbnail, reads the dimensions and file size, detects the dominant color and color category, determines the orientation and resolution tier, and takes the date added from git history. The result is written to a manifest that the gallery loads.

## Run the gallery locally

Requires Node.js 20.11+ and npm.

```sh
npm ci
npm run dev        # http://localhost:5173/wallpaper-collection/
```

```sh
npm run build      # production build into site/dist
npm run preview    # serve the production build
npm run typecheck  # TypeScript check
```

## Project structure

```text
wallpaper-collection/
├── .github/workflows/
│   └── deploy.yml            build and publish to GitHub Pages
├── scripts/
│   └── build-manifest.mjs    thumbnails, colors and metadata
├── site/
│   ├── index.html
│   ├── vite.config.ts
│   └── src/
│       ├── main.ts
│       ├── gallery.ts        grid, search, filters, details panel
│       ├── theme.ts          Material 3 dynamic color
│       └── styles/main.css
├── wallpapers/               the wallpapers
├── package.json
├── tsconfig.json
└── LICENSE
```

## Tech stack

| Technology | Purpose |
| --- | --- |
| TypeScript | Application logic |
| Vite | Development server and bundling |
| Material Web | UI components |
| Material Color Utilities | Dynamic theming |
| Sharp | Thumbnails and color analysis |
| GitHub Actions | Automated build and deploy |
| GitHub Pages | Hosting |

## License and credits

The source code is covered by the [LICENSE](LICENSE). It does not apply to the wallpapers.

Wallpapers were collected from various artists and wallpaper sites. All artwork remains the property of its respective creators, and this repository does not claim ownership of any image. If you are a rights holder and want an image credited or removed, please [open an issue](https://github.com/Mohit-Bhole/wallpaper-collection/issues).
