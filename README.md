# ANIMO SKOOL – AI-Powered 3D Gamified Learning Platform

**Learn • Play • Explore • Grow**

An interactive 3D educational platform for children aged 3–12 featuring age-adaptive modules, animated animal teachers, a customizable 3D Avatar Studio, Stories & Songs, a Coin & Badge gamification engine, and a PIN-protected Parent Dashboard.

## Architecture

- **Frontend:** React 19, TypeScript, Vite, Tailwind CSS, Motion, React Router, Three.js / React Three Fiber / Drei, Recharts, Lucide React
- **Backend:** Node.js + Express (`server/index.ts`) with persistent SQLite storage (`node:sqlite` in `data/animo_skool.db`)
- **AI & Personalization:** Server-side adaptive learning recommendations (`server/services/learningEngine.ts`) with optional Gemini enrichment (`GEMINI_API_KEY` kept strictly server-side) and transparent local fallback

## Run Locally

**Prerequisites:** Node.js 22+ (tested on Node v24.18.1)

1. Install dependencies:
   ```bash
   npm install
   ```
2. Optional: Copy `.env.example` to `.env` and set `GEMINI_API_KEY` for server-side Gemini insights.
3. Start both the Express API server and Vite frontend:
   ```bash
   npm run dev
   ```
4. Typecheck and build for production:
   ```bash
   npm run lint
   npm run build
   ```
