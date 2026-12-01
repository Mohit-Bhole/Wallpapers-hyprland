# Wallpapers for Hyprland

A curated collection of wallpapers for Linux desktops, with a searchable, Material 3-inspired web gallery.

\<p align="center">   \<a href="[https://mohit-bhole.github.io/Wallpapers-hyprland/](https://mohit-bhole.github.io/Wallpapers-hyprland/)">     \<img src="[https://img.shields.io/badge/Explore%20the%20gallery-Open-6750A4?style=for-the-badge&logo=githubpages&logoColor=white](https://img.shields.io/badge/Explore%20the%20gallery-Open-6750A4?style=for-the-badge\&logo=githubpages\&logoColor=white)" alt="Explore the wallpaper gallery">   \</a> \</p>

\<p align="center">
&#x20; \<a href="[https://mohit-bhole.github.io/Wallpapers-hyprland/](https://mohit-bhole.github.io/Wallpapers-hyprland/)">Live gallery\</a>
&#x20; ·
&#x20; \<a href="[https://github.com/Mohit-Bhole/Wallpapers-hyprland/issues](https://github.com/Mohit-Bhole/Wallpapers-hyprland/issues)">Report an issue\</a>
\</p>

## Gallery Preview

\<p align="center">   \<img src="wallpapers/frieren-beyond-3840x2160-15152.jpg" width="48%" alt="Frieren wallpaper">   \<img src="wallpapers/satoru-gojo-jujutsu-3840x2160-9295.jpg" width="48%" alt="Gojo wallpaper">   \<img src="wallpapers/mountain-landscape-3840x2160-24317.jpg" width="48%" alt="Mountain landscape wallpaper">   \<img src="wallpapers/cozy-winterscape-3840x2160-21319.jpg" width="48%" alt="Winter landscape wallpaper"> \</p>

## Features

- **Wallpaper browsing** — responsive grid with lazy-loaded thumbnails.
- **Search** — find wallpapers by their generated title.
- **Color filtering** — filter by the dominant color extracted from each image.
- **Sorting** — sort by newest, name, or file size.
- **Dynamic Material color** — the selected wallpaper's dominant color drives the gallery theme and backdrop.
- **Wallpaper details** — view resolution, file size, orientation, resolution tier, and date added.
- **Quick actions** — download original images or copy commands for Caelestia and hyprpaper.
- **Keyboard controls** — `/` focuses search, `←` and `→` navigate while the details panel is open, and `Esc` closes it.
- **Light and dark modes**.

## Browse the Collection

Explore the [live wallpaper gallery](https://mohit-bhole.github.io/Wallpapers-hyprland/) to browse and download wallpapers.

The gallery's copy actions currently use `~/Pictures/Wallpapers` as the wallpaper directory. Move downloaded files there, or edit the copied command/configuration line to match your own wallpaper location.

## Run Locally

### Requirements

- Node.js **20.11 or newer**
- npm

### Installation

```bash
git clone https://github.com/Mohit-Bhole/Wallpapers-hyprland.git
cd Wallpapers-hyprland
npm ci
npm run dev
```

Vite prints the local development URL in the terminal.

### Production Build

```bash
npm run build
npm run preview
```

The build runs the wallpaper manifest generator before compiling the site.

Generated thumbnails, full-size site assets, and metadata are written under `site/public/`. The production site is written to `site/dist/`.

### Type Checking

```bash
npm run typecheck
```

## Add a Wallpaper

1. Add the image directly to the `wallpapers/` directory. The directory is intentionally flat; nested folders are not scanned.
2. Use a supported format: **JPG, JPEG, PNG, WebP, or AVIF**.
3. Run the local build, or push the change to `main`.
4. The manifest generator creates thumbnails and extracts metadata, including dimensions, file size, dominant color, hue, orientation, and resolution tier.

On pushes to `main`, GitHub Actions builds and deploys the updated gallery to GitHub Pages. The workflow also supports manual runs from the Actions tab.

## Project Structure

```text
.
├── .github/
│   └── workflows/
│       └── deploy.yml       # Build and deploy GitHub Pages
├── scripts/
│   └── build-manifest.mjs   # Generate thumbnails and wallpaper metadata
├── site/
│   ├── index.html           # Gallery markup
│   ├── src/
│   │   ├── gallery.ts       # Gallery interactions
│   │   ├── main.ts          # Application entry point
│   │   ├── theme.ts         # Dynamic color and display mode
│   │   └── styles/
│   │       └── main.css
│   └── vite.config.ts
├── wallpapers/              # Original wallpaper files
├── package.json
├── package-lock.json
├── tsconfig.json
├── .gitignore
└── README.md
```

## Tech Stack

- **TypeScript** and [Vite](https://vite.dev/) — frontend development and bundling.
- **Material Web** — interface components.
- **Material Color Utilities** — dynamic color generation.
- **Sharp** — image processing and thumbnail generation.
- **GitHub Actions** — automated builds and deployment.
- **GitHub Pages** — hosting the gallery.

## Credits and Image Rights

The wallpapers are collected from various artists and wallpaper sources. The images remain the property of their respective creators. This repository does not claim ownership of the artwork.

If you are the copyright holder of an image in this repository and would like it credited or removed, please [open an issue](https://github.com/Mohit-Bhole/Wallpapers-hyprland/issues).
