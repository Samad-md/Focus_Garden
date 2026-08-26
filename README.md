# Focus Garden 🌱

A polished, local-first productivity app that turns focused work into a growing virtual garden.

## Features

- 25 / 50 / 90 / 5 minute focus presets
- Custom focus duration
- Start, pause and reset controls
- Current focus task
- XP and level system
- Daily focus goal
- Focus streaks
- Animated plant progression
- Personal garden collection
- Daily task/quest board with XP rewards
- 7-day focus chart
- Achievement system
- Recent focus history
- Dark/light theme
- Simple ambient sound and completion tones
- Export/import JSON backup
- Local browser storage
- Responsive desktop/mobile UI
- PWA/offline support when hosted over HTTPS
- No backend, database, login or API required

## Plant progression

- 0 min → 🌱 Seedling
- 25 min → 🌿 Fresh Sprout
- 50 min → 🌷 Tulip
- 100 min → 🌻 Sunflower
- 180 min → 🌳 Young Tree
- 300 min → 🌲 Pine Tree
- 500 min → 🌸 Cherry Blossom
- 750 min → 🌴 Rare Palm
- 1000 min → 🏡 Garden Sanctuary

## Run now

### Option 1 — easiest

Double-click `index.html`.

The main application works directly in a browser.

### Option 2 — local server

From the project folder:

```bash
python -m http.server 8000
```

Then open:

```text
http://localhost:8000
```

Using a local server also enables the service worker/PWA behaviour.

## Publish on GitHub Pages

1. Create a GitHub repository named `focus-garden`.
2. Upload every file from this project.
3. Commit to `main`.
4. Open **Settings → Pages**.
5. Under **Build and deployment**, choose **Deploy from a branch**.
6. Select branch **main**.
7. Select folder **/ (root)**.
8. Click **Save**.

Your public app URL will look like:

```text
https://YOUR-USERNAME.github.io/focus-garden/
```

Anyone with the link can use the app.

## Privacy

Focus Garden uses browser `localStorage`. Each visitor has their own private progress on their own browser/device.

No focus data is sent to a server.

Important:

- Clearing browser/site data can remove progress.
- Different devices do not automatically sync.
- Use **Export backup** if the data matters.
- Use **Import backup** to restore progress.

## Project files

```text
focus-garden/
├── index.html
├── style.css
├── script.js
├── manifest.webmanifest
├── service-worker.js
├── README.md
├── LICENSE
└── .gitignore
```

## Licence

MIT
