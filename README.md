# Voxfolio

Turn one JSON file into an interactive 3D portfolio website you can deploy for free. No Three.js knowledge needed.

## Features
- Edit a single file: `public/portfolio.json` — or use the built-in visual config editor at `editor.html`
- Continuous 5-chapter 3D scene (`HERO`, `ABOUT`, `WORK`, `PATH`, `CONTACT`) driven by scroll
- Interactive 3D mechanical keycaps, desk monitor, dynamic project showcase screen, and timeline rail
- `DAY · DUSK · NIGHT` lighting switcher and reduced-motion support
- Full text version of everything, which still works without WebGL
- Automatic deployment to GitHub Pages

## Quick start
Requires Node.js 22 or newer.

```sh
pnpm install
pnpm run dev
```

Open the address shown in the terminal (usually `http://localhost:5173`).

## Visual Config Editor (`editor.html`)
Voxfolio includes a separate split-pane editor at `/editor.html` (kept out of the public portfolio UI so visitors never see editing controls).

### What you can do
- Edit profile fields (`name`, `role`, `headline`, `bio`, and comma-separated `skills` with live chip preview)
- Add, remove, and reorder (`↑`/`↓`) **Stats**, **Links**, **Projects** (with color picker), and **Experience & Milestones**
- Preview changes live in the embedded 3D portfolio iframe (`?preview=1`) with an **Auto-refresh** toggle and manual **Refresh** button
- Inspect the formatted output in the **JSON Output** tab
- **Import JSON**, **Copy JSON**, **Download `portfolio.json`**, or **Reset** back to `public/portfolio.json`
- Drafts auto-save in your browser's `localStorage` (the live portfolio only reads the draft when `?preview=1` is present; normal visitors always see `public/portfolio.json`)

### How to use it
1. Start the dev server and open `/editor.html` (for example, `http://localhost:5173/editor.html`).
2. Fill in your details, projects, and milestones — watch the 3D scene update live.
3. Click **Download `portfolio.json`** and replace `public/portfolio.json` in your repository.
4. Push to GitHub to deploy automatically for free via GitHub Pages.

## Direct JSON customization
You can also edit `public/portfolio.json` directly:
- Required: `name`, `role`, `projects`
- Optional: `headline`, `bio`, `stats`, `skills`, `links`, `experience`
- Each project takes `title`, `category`, `description`, `url`, and `color` (hex).

## Build
```sh
pnpm run build
```

Builds both `dist/index.html` (the portfolio) and `dist/editor.html` (the config editor).

## Deploy
1. Push to the `main` branch of your GitHub repository.
2. Go to **Settings → Pages** and set Source to **GitHub Actions**.
3. Open the **Actions** tab and run (or re-run) the Deploy workflow.

## Contributing
Issues and pull requests are welcome.

## License
MIT
