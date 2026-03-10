# Uzbekistan Vehicle Access Control MVP

Responsive full-stack prototype for gate access based on Uzbekistan license plate recognition.

## Stack

- Frontend: React + TypeScript + Vite + Tailwind CSS + Zustand
- Backend: Node.js + Express + TypeScript
- Database: SQLite
- OCR: Tesseract.js
- Shared domain layer: reusable plate normalization and validation utilities

## Features

- Live camera scanning with rear-camera preference
- Plate normalization tailored for Uzbekistan formats
- Full-screen access status overlay for security staff
- Recent recognition history and debounce to avoid flicker
- Admin page with password gate
- Blocked plate CRUD with duplicate protection
- OCR from uploaded images before confirmation
- SQLite auto-init and optional seed data
- Basic tests for normalization and validation

## Project Structure

```text
client/   React app
server/   Express API and SQLite access
shared/   shared domain utilities and types
tests/    basic unit tests
```

## Folder Layout

```text
client/src/
  api/         fetch wrapper and API calls
  components/  reusable UI blocks
  hooks/       camera scanning workflow
  lib/         env and OCR helpers
  pages/       scanner and admin screens
  store/       Zustand stores for auth and toasts
server/src/
  config/      environment loading
  db/          SQLite init and seed logic
  middleware/  auth and error handling
  modules/     business logic grouped by domain
  routes/      REST API route definitions
shared/src/
  constants/   plate-related constants
  types/       DTOs and shared interfaces
  utils/       normalization and validation
```

## Setup

1. Copy `.env.example` to `.env`
2. Set `ADMIN_PASSWORD`
3. Use Node.js `24.x` or newer
4. Install dependencies:

```bash
npm install
```

5. Run both apps:

```bash
npm run dev
```

- Client: `http://localhost:5173`
- API: `http://localhost:4000`

## Useful Commands

```bash
npm run build
npm run test
npm start
```

`npm start` runs the production server, which serves the built frontend and the API from one origin.

## REST API

- `POST /api/admin/login`
- `GET /api/blocked-plates`
- `POST /api/blocked-plates`
- `DELETE /api/blocked-plates/:id`
- `POST /api/check-plate`
- `POST /api/ocr/upload`

## Environment Variables

See `.env.example`.

For managed hosts like Render, set `ADMIN_PASSWORD` in the dashboard. The app also supports host-provided `PORT`.

## Seed Data

When `SEED_BLOCKED_PLATES=true`, the server seeds example blocked plates if the table is empty.

## Architecture Notes

- Shared plate utilities are the single source of truth for normalization and validation.
- The server owns persistence, OCR upload processing, duplicate prevention, and auth token issuing.
- The client performs camera OCR locally to keep scanning responsive and avoid uploading continuous frames.
- Admin upload OCR goes through the backend to keep file handling and future auditability centralized.
- SQLite initializes automatically on first start and creates the `blocked_plates` table if needed.
- In production, the Express server serves the Vite build from `client/dist`, so the app can run as a single web service.
