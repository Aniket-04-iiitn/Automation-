## All-In-One Social Media Blaster

Production-ready desktop SaaS for multi-platform lead generation and marketing automation.

### Overview

This project is a license-controlled Electron desktop application with a Node.js/Express backend and MongoDB database. It supports:
- Admin panel for license management, feature control, monitoring, and updates
- Client panel for running campaigns across WhatsApp, Telegram, Facebook, LinkedIn, Instagram, Email, and Google Maps
- Playwright-based automation engines per platform

### High-Level Architecture

- `backend/` – Node.js + Express API, license engine, admin APIs, client APIs, automation orchestration
- `app/` – Electron desktop app (main process + renderer UI)
- `shared/` – Shared constants, types, and DTOs between backend and Electron

### Quick Start (Dev)

1. Install dependencies:
   - Install Node.js (LTS) and MongoDB
   - From project root:
     - `cd backend && npm install`
     - `cd ../app && npm install`
2. Start backend (dev):
   - `cd backend`
   - `npm run dev`
3. Start Electron app (dev):
   - `cd app`
   - `npm start`

### Build Windows Executable

From `app/`:
- `npm run dist`

The generated `.exe` will be in `app/dist/`.

See inline comments in the code and this README for module-by-module extension guidance.

