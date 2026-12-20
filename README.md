# VeritasAI

Image forensics and deepfake detection support tool. **Status: Phases 1-2 complete** (frontend and Express API).

## Run
```
cd backend
cp .env.example .env     # set JWT_SECRET to a long random value
npm install
npm start                # http://localhost:3000
npm test
```

## What works now
- Responsive site: Home, Scanner, History, About, Privacy, Sign in (PWA manifest + service worker included)
- `POST /api/analyze/image`: validates type by magic bytes, hashes (SHA-256), extracts metadata with Sharp, processes in memory only
- `GET /api/health`, `POST /api/auth/register|login` (bcrypt + JWT, in-memory store until Phase 8)
- Helmet, CSP, rate limiting, upload size limits

## Not yet built
Detection model (Phases 4-6), PDF reports (7), PostgreSQL (8). Until a model is connected the API and UI show "AI detection model unavailable" and never fabricate predictions.
