# Relay

A calm, high-trust cold-emailing workspace for reaching out to Indian startup founders. Built in 100% plain JavaScript (React 19, Express, MongoDB, Docker Redis + BullMQ, Nodemailer, and local Ollama).

## Quick Start (One Command)

```bash
cp .env.example .env
docker compose up --build
```

Services started:
- **Client** (`http://localhost:3000`): Static React SPA served via Node `serve` (`VITE_API_URL=http://localhost:5000`).
- **API** (`http://localhost:5000`): Express backend with Helmet CSP, in-memory tiered rate limiting, PDF resume parsing, hybrid founder matching, and Google OAuth 2.0 + 1-click Demo User.
- **Worker**: Dedicated BullMQ worker handling resume extraction, Ollama email drafting, safe email sending, delayed follow-ups, and dead-letter recovery.
- **MongoDB 7 & Redis 7**: Persisted Docker volumes (Redis used exclusively by BullMQ).
- **Ollama + `ollama-init`**: Automatically pulls `llama3.2:3b` on first boot.

## Startup Seeding & Live Enrichment

```bash
npm run seed          # Seeds 45 curated Indian startups & founders (idempotent)
npm run seed:enrich   # Enriches via YC OSS public index, public ATS job boards, and DNS MX verification
```
