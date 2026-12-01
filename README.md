<h1 align="center">Wallpapers-hyprland</h1>

<p align="center">
  A collection of high-resolution wallpapers for Hyprland, with a Material 3 gallery to browse them.
</p>

<p align="center">
  <a href="https://mohit-bhole.github.io/Wallpapers-hyprland/">
    <img src="https://img.shields.io/badge/Open%20the%20gallery-mohit--bhole.github.io-6750A4?style=for-the-badge&logo=githubpages&logoColor=white" alt="Open the gallery">
  </a>
</p>

<p align="center">
  <b><a href="https://mohit-bhole.github.io/Wallpapers-hyprland/">https://mohit-bhole.github.io/Wallpapers-hyprland/</a></b>
</p>

## Preview

<p align="center">
  <img src="wallpapers/frieren-beyond-3840x2160-15152.jpg" width="48%" alt="Wallpaper preview">
  <img src="wallpapers/satoru-gojo-jujutsu-3840x2160-9295.jpg" width="48%" alt="Wallpaper preview">
  <img src="wallpapers/mountain-landscape-3840x2160-24317.jpg" width="48%" alt="Wallpaper preview">
  <img src="wallpapers/cozy-winterscape-3840x2160-21319.jpg" width="48%" alt="Wallpaper preview">
  <img src="wallpapers/berserk-guts-colored-5k-3840x2160-13633.jpg" width="48%" alt="Wallpaper preview">
  <img src="wallpapers/gargantua-black-3840x2160-9621.jpg" width="48%" alt="Wallpaper preview">
</p>

## The gallery

The website shows every wallpaper in this repository and updates itself when new ones are added.

- Material 3 dynamic color: the whole page is themed from the selected wallpaper's dominant color
- Search by name, filter by color, sort by newest, name or file size
- Shuffle, previous/next navigation, and keyboard shortcuts
- Full-resolution download for every wallpaper
- One-click copy of a `caelestia wallpaper -f` command or a hyprpaper line
- Dark and light mode

## Repository layout

Wallpapers-hyprland/
├── wallpapers/ all wallpapers, one flat folder
├── site/ gallery frontend (Vite, TypeScript, Material Web)
├── scripts/
│ └── build-manifest.mjs generates thumbnails and metadata for every wallpaper
└── .github/workflows/
└── deploy.yml rebuilds and publishes the gallery on every push


## How it works

Every push that touches `wallpapers/` starts a GitHub Actions build. It generates a thumbnail, a dominant color and a size for each image, writes a manifest, builds the site, and publishes it to GitHub Pages. Adding a wallpaper to the folder is all it takes for it to appear in the gallery.

## Credits

Wallpapers were collected from various artists and wallpaper sites. All artwork remains the property of its respective creators. If you are a creator and want a piece removed, open an issue.
EOF

git checkout HEAD~1 -- LICENSE
git add README.md LICENSE
git commit -m "Rewrite README, restore LICENSE"
git push
