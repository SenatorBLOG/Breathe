# 🌊 Breathe — Guided Breathing & Meditation PWA

[![CI](https://github.com/SenatorBLOG/Breathe/actions/workflows/ci.yml/badge.svg)](https://github.com/SenatorBLOG/Breathe/actions/workflows/ci.yml)
[![Live](https://img.shields.io/badge/live-breatheonline.app-38bdf8)](https://breatheonline.app)
[![License: MIT](https://img.shields.io/badge/license-MIT-green.svg)](LICENSE)

> A full-stack breathing & meditation web app — animated breathing guide, AI coach,
> world meditation map, community, and session analytics. Solo-built and operated
> in production. No download, no signup required to start.

**Live:** [breatheonline.app](https://breatheonline.app)

---

## ✨ Features

| | |
|---|---|
| 🫁 **Breathing engine** | Animated orb guiding 6 science-backed techniques (Box, 4-7-8, Wim Hof, Coherent, Belly, Alternate Nostril) with audio fades and guidance modes |
| 🤖 **AI Coach** | Gemini-powered coach that recommends a technique from how you feel — with client-side **crisis-language detection** (EN/RU/ES) that routes to helplines instead of the LLM |
| 🗺 **Meditation Globe** | Pin where you meditate on a world map — with privacy-preserving coordinate coarsening (~1.1 km) for everyone except the pin's owner |
| 📊 **Progress analytics** | Streaks, mood before/after, calm score, charts |
| 👥 **Community** | Posts, comments, likes, reports, user blocking |
| 🌍 **i18n** | Full EN / RU / ES localization, including Unicode-aware safety patterns |
| 🔐 **Privacy & GDPR** | Data export (Art. 20), cascade account deletion (Art. 17), cookie consent, coordinate privacy |
| 📱 **PWA** | Installable, offline-capable, Lighthouse-optimized |

---

## 🏗 Architecture

```mermaid
flowchart LR
    U[Browser / PWA] -->|HTTPS| V[Vercel\nReact 18 + Vite SPA]
    V -->|REST /api| F[Fly.io\nExpress + Node 20]
    F --> M[(MongoDB Atlas)]
    F --> G[Gemini API\ncoach, stories, note analysis]
    F --> R2[Resend\ntransactional email]
    F --> ML[Render\nPython FastAPI ML]
    V --> J[Jamendo API\nambient audio]
```

- **Frontend** — React 18, TypeScript, Vite, Tailwind, framer-motion, i18next, Leaflet. Route-level code splitting + manual vendor chunks (initial JS ≈ 124 KB gzip).
- **API** — Express on Fly.io: JWT auth, per-route rate limits, helmet, express-validator, timing-equalized login, enumeration-resistant registration.
- **ML service** — Python FastAPI + scikit-learn text classifier on Render (see [AI & Machine Learning](#-ai--machine-learning)).
- **Data** — MongoDB Atlas via Mongoose.

Key design decisions are documented as [ADRs in `docs/adr/`](docs/adr/).

---

## 🤖 AI & Machine Learning

### LLM features (Gemini)

| Feature | How it works |
|---|---|
| **AI Coach** | Multi-turn chat (last 6 turns) in EN / RU / ES. It recommends one of 6 techniques, which the API detects in the answer and returns as structured data next to the text |
| **Challenge picks** | Combines the user's goal with the mood trend of their last 7 sessions. The model chooses from a fixed list; a made-up answer falls back to a safe default |
| **Session-note analysis** *(Premium)* | Turns a free-text note into JSON: sentiment, score, themes, intensity and a suggested technique. Feeds the mood journal |
| **Sleep stories** *(Premium)* | Generates a bedtime story from a theme, in three lengths and three languages |

What makes it safe to run in production:

- **Crisis screening before the LLM** — messages are checked on the device in three languages; a hit opens helplines and nothing is sent to the model ([ADR-0005](docs/adr/0005-client-side-crisis-detection.md))
- **Model output is not trusted** — scores are clamped, sentiment and challenge picks are checked against allowed values
- **Failures are handled** — timeouts, retries on Gemini's 503 "high demand", answers split into several parts, no upstream error details shown to users
- **Costs are capped** — daily message limits per user or IP, input length limits
- **Tested** — the coach, challenge picks and note analysis run against a mocked Gemini in CI

### Technique classifier (scikit-learn)

A separate FastAPI service reads a short phrase in English, Russian or Spanish ("can't sleep, racing thoughts") and picks one of four goals: breathing, sleep, focus or relaxation.

- **Data** — 280 training and 88 test phrases, written for this project and kept apart ([`ml/data`](ml/data))
- **Choosing the model** — four approaches compared by repeated cross-validation on the training set only. Character n-grams + logistic regression won (macro F1 0.70, word-based models about 0.56)
- **Result on the held-out test set** — **70.5% accuracy, macro F1 0.70**; the first version scored 25%, the same as guessing. By language: EN 67.5%, RU 66.7%, ES 79.2% ([`metrics.json`](ml/metrics.json))
- **Retraining** — adds what people wrote and chose. A new model goes live only if it does at least as well on the test set
- **Fallback** — simple rules on stress level and time of day when there is no text or the service is down

**Limits:** the phrases are synthetic, not real user messages, and the test set is small, so expect lower accuracy on real text. "Focus" is the weakest class (F1 0.55). The recommendation screen is not linked from the main app flow yet.

---

## 🧪 Testing & CI

```bash
# API — 119 integration tests (Jest + supertest + in-memory MongoDB)
cd api && npm test

# Frontend — 56 unit tests (Vitest)
cd frontend && npm test
```

Covered: auth flow & enumeration defenses, JWT validation, globe privacy
(coordinate coarsening, username redaction, `userId` non-leak), owner-only
deletion, SSRF allowlist, GDPR export completeness, cascade deletion with
bystander isolation, brute-force 429s, multi-script crisis detection, audio
fade race cancellation.

CI runs both suites + a production build on every push ([workflow](.github/workflows/ci.yml)).

---

## 🚀 Run Locally

Prereqs: Node 18+, a MongoDB URI (Atlas free tier works).

```bash
git clone https://github.com/SenatorBLOG/Breathe.git

# 1 — API
cd Breathe/api
npm install
# .env: MONGO_URI, JWT_SECRET (any 32+ random chars). Optional: GEMINI_API_KEY,
# RESEND_API_KEY, GOOGLE_MAPS_API_KEY — features degrade gracefully without them.
npm start                     # http://localhost:5000

# 2 — Frontend
cd ../frontend
npm install
npm run dev                   # http://localhost:3000, proxies /api to :5000
```

---

## 📁 Project Structure

```
breathe/
├── frontend/          # React SPA (Vercel)
│   ├── src/
│   │   ├── pages/           # 22 routes, all lazy-loaded
│   │   ├── components/      # BreathingCircle, AICoach/, Globe/, charts/…
│   │   ├── locales/         # en / ru / es translation.json
│   │   └── utils/           # crisisDetection, audioFade, calmScore (+tests)
│   └── vercel.json          # CSP, HSTS, cache headers, SPA rewrites
├── api/               # Express API (Fly.io)
│   ├── app.js               # app assembly (exported for supertest)
│   ├── server.js            # HTTP entrypoint
│   ├── routes/              # 15 routers: auth, globe, coach, users…
│   ├── models/              # 10 Mongoose schemas
│   ├── middleware/          # JWT auth, optionalAuth, coach rate limit
│   ├── tests/               # Jest integration suite
│   └── Dockerfile           # Fly.io deploy
├── ml/                # FastAPI + scikit-learn recommender (Render)
└── docs/
    ├── adr/                 # Architecture Decision Records
    └── DEVELOPMENT_PLAN.md  # audit + roadmap
```

---

## 🔒 Security Posture

- bcrypt (cost 12) with a **timing-equalized** "user not found" branch
- Registration never confirms whether an email exists (enumeration defense)
- Per-route rate limits (8 logins / 15 min, 6 signups / hour per IP)
- CORS pinned to production + project preview domains (no wildcard suffixes)
- SSRF hostname allowlist on the map-link resolver
- CSP, HSTS (preload), X-Frame-Options DENY, strict referrer policy
- Globe pins: coordinates coarsened to ~1.1 km and usernames reduced to an
  initial for everyone but the owner; `userId` never leaves the server

---

## 📄 License

MIT — free to use, modify and distribute.

## 🙏 Author

Built and operated by [@SenatorBLOG](https://github.com/SenatorBLOG).

<p align="center">
  <a href="https://breatheonline.app">🌊 breatheonline.app</a>
</p>
