# Basic Full-Stack Web App (Pulse Board)

## What it is
A tiny full-stack app with an Express API and a vanilla frontend. Add short "pulses" from the UI and store them via the backend.

## Run it
1. Install dependencies:

```bash
npm install
```

2. Start the server:

```bash
npm run dev
```

3. Open `http://localhost:3000` in your browser.

## API
- `GET /api/items` -> list pulses
- `POST /api/items` -> create a pulse `{ "text": "..." }`
- `DELETE /api/items/:id` -> delete a pulse
- `GET /api/health` -> simple status
