# 🧑‍🤝‍🧑 FaceMatch — Facial Similarity Checker

A tiny, **browser-only** web app: upload two photos and get a facial-similarity
percentage. There is **no server, no install, and no API key** — everything runs
locally in the browser using [face-api.js](https://github.com/vladmandic/face-api).
Your photos never leave your device.

## ⚠️ Important disclaimer

This tool measures how **visually similar** two faces look to an AI model. It is
**NOT** a medical, genetic, or DNA test and **cannot** determine whether two people
are biologically related. Unrelated people can look alike, and relatives can look
very different. For any real question about family relationship, use a certified
DNA testing service. Results are for fun / informational purposes only.

## How to run it

### Option A — open the live link (easiest, works on a phone)
Enable **GitHub Pages** for this repo (one time):
1. On GitHub, go to **Settings → Pages**.
2. Under *Build and deployment*, set **Source = Deploy from a branch**.
3. Choose branch `claude/face-recognition-web-4bbty` and folder `/ (root)`, then **Save**.
4. After a minute, open:
   `https://itssalims.github.io/dollarbookshop/face-recognition-web/`

### Option B — run locally
```bash
cd face-recognition-web
# any static server works, e.g. Python:
python3 -m http.server 8080
# then open http://localhost:8080
```
> Opening `index.html` directly with `file://` also works in most browsers, but a
> local server is more reliable for loading the AI models.

## How it works
1. Each photo is run through a face detector + landmark model.
2. A 128-dimension face "descriptor" (embedding) is computed for each face.
3. The Euclidean distance between the two descriptors is converted to a
   0–100% similarity score (closer = more similar).

## Project structure
```
face-recognition-web/
├── index.html      # UI
├── css/style.css   # styling (mobile-friendly)
├── js/app.js       # face-api.js logic
└── README.md
```

## Tech
- [face-api.js](https://github.com/vladmandic/face-api) (loaded from jsDelivr CDN)
- Vanilla HTML / CSS / JavaScript — no build step
