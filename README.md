# Event seeker — College Event Registration System

[![CI Pipeline](https://github.com/rithishhhh707-cloud/event-seeker/actions/workflows/ci.yml/badge.svg)](https://github.com/rithishhhh707-cloud/event-seeker/actions/workflows/ci.yml)

Pulse is a minimalist, modern college event discovery and registration platform designed for university campuses. Built with Next.js 14 App Router, Tailwind CSS, Supabase SSR, and Three.js.

---

## Tech Stack

- **Framework**: Next.js 14 (App Router, React 18, TypeScript)
- **Styling**: Tailwind CSS with custom Stitch design tokens (Plus Jakarta Sans font, 20px card radius, soft shadows)
- **Backend & Auth**: Supabase (`@supabase/ssr`, Postgres, Row Level Security, Atomic RPC functions)
- **3D Graphics & Animations**: Three.js (subtle 3D hero globe), Framer Motion, canvas-confetti
- **Validation**: Zod schema validation
- **DevOps**: Docker (multi-stage Alpine image, standalone output), GitHub Actions CI

---

## Environment Variables

Create `.env.local` in the project root:

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-publishable-key
```

*Note: Never commit `.env` or secret keys to version control.*

---

## Scripts

```bash
# Start development server
npm run dev

# Run ESLint validation
npm run lint

# Run offline unit tests
npm test

# Build production standalone bundle
npm run build

# Start production server
npm start
```

---

## Running Locally

1. Clone the repository:
   ```bash
   git clone https://github.com/rithishhhh707-cloud/event-seeker.git
   cd event-seeker
   ```
2. Install dependencies:
   ```bash
   npm install --legacy-peer-deps
   ```
3. Set up `.env.local` with your Supabase credentials.
4. Start the development server:
   ```bash
   npm run dev
   ```
5. Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## Running with Docker

Build and run the standalone container locally:

```bash
# Build the production Docker image with build args
docker build \
  --build-arg NEXT_PUBLIC_SUPABASE_URL="https://your-project.supabase.co" \
  --build-arg NEXT_PUBLIC_SUPABASE_ANON_KEY="your-anon-key" \
  -t pulse:latest .

# Run container on port 3000
docker run -p 3000:3000 pulse:latest
```

Open [http://localhost:3000](http://localhost:3000) to access the application.

---

## CI / CD Pipeline

The GitHub Actions workflow (`.github/workflows/ci.yml`) runs automatically on push and pull requests to `main`:
1. **build-and-test**:
   - Checks out repository
   - Installs dependencies with `npm ci`
   - Validates lint rules with `npm run lint`
   - Executes offline test suites with `npm test`
   - Compiles production standalone build with `npm run build`
2. **docker**:
   - Executes multi-stage Docker build verifying image build integrity.

---

## Deployment Steps (Vercel)

1. Import the GitHub repository into your Vercel team dashboard.
2. Configure Environment Variables in the project settings:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
3. Deploy the application.
4. In your Supabase dashboard, navigate to **Authentication > URL Configuration** and add:
   - Site URL: `https://<your-app>.vercel.app`
   - Redirect URLs: `https://<your-app>.vercel.app/**`

---

## Changelog

- **v1.0.0**:
  - Initial scaffolding with Supabase SSR Auth and design tokens.
  - Admin management dashboard: event CRUD, image upload, capacity stepper, and registrations export.
  - Student discovery portal: category filters, search, atomic registration RPC, notched ticket confirmation, and calendar .ics export.
  - 3D Hero background with Three.js holographic globe, Framer Motion transitions, and confetti celebration.
  - Full responsive QA for desktop and mobile viewports.
  - Unit test suite (Vitest), multi-stage Dockerfile, and GitHub Actions CI.
