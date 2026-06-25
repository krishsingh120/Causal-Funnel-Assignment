# User Analytics Application

A full-stack user behavior analytics platform — built for the CausalFunnel Full Stack Engineer assignment.

Track page views and clicks on any webpage, then explore sessions and click heatmaps on a sleek dashboard.

---

## Tech Stack

| Layer     | Technology            |
|-----------|-----------------------|
| Tracker   | Vanilla JS (no deps)  |
| Backend   | Node.js + Express     |
| Database  | MongoDB + Mongoose    |
| Dashboard | React (CRA)           |

---

## Project Structure

```
user-analytics/
├── backend/          # Express REST API
│   ├── server.js
│   ├── .env.example
│   └── package.json
├── frontend/         # React dashboard
│   ├── src/
│   │   ├── App.js
│   │   ├── App.css
│   │   └── components/
│   │       ├── Stats.js
│   │       ├── Sessions.js
│   │       ├── SessionDetail.js
│   │       └── Heatmap.js
│   └── package.json
└── tracker/
    ├── tracker.js    # Drop-in tracking script
    └── demo.html     # Demo webpage
```

---

## Setup Steps

### Prerequisites
- Node.js ≥ 18
- MongoDB running locally on `mongodb://localhost:27017` (or a MongoDB Atlas URI)

### 1 — Clone & install

```bash
git clone https://github.com/<your-username>/user-analytics.git
cd user-analytics
```

#### Backend
```bash
cd backend
cp .env.example .env          # edit MONGO_URI if needed
npm install
npm start                     # API runs on http://localhost:4000
```

#### Frontend
```bash
cd ../frontend
cp .env.example .env          # set REACT_APP_API_URL if backend is remote
npm install
npm start                     # Dashboard opens at http://localhost:3000
```

#### Demo page
Open `tracker/demo.html` in your browser (or serve with `npx serve tracker`).
The tracker script points to `http://localhost:4000` by default.

---

## API Reference

| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/api/events` | Ingest a single event |
| `POST` | `/api/events/batch` | Ingest an array of events |
| `GET`  | `/api/sessions` | List all sessions with event counts |
| `GET`  | `/api/sessions/:id/events` | Ordered event list for a session |
| `GET`  | `/api/heatmap?url=<url>` | Click coordinates for a page |
| `GET`  | `/api/pages` | Distinct tracked page URLs |
| `GET`  | `/api/stats` | Overview counts |
| `GET`  | `/health` | Health check |

### Event payload schema

```json
{
  "session_id": "sess_abc123",
  "event_type": "click",
  "page_url": "https://example.com/products",
  "timestamp": "2024-01-15T10:30:00.000Z",
  "x": 456,
  "y": 312,
  "user_agent": "Mozilla/5.0 ..."
}
```

---

## Tracker Integration

Add one `<script>` tag to any webpage:

```html
<script
  src="https://your-cdn/tracker.js"
  data-api="https://your-api.com/api/events"
></script>
```

The tracker automatically:
- Generates and persists a `session_id` in a cookie + `localStorage`
- Fires `page_view` on load (and on SPA route changes)
- Fires `click` on every user click (with x/y coordinates)
- Batches events and flushes every 2 s (or on page unload via `sendBeacon`)

---

## Dashboard Features

### Sessions View
- Lists all sessions with total event counts, first-seen, and last-seen timestamps
- Click any row to open the **User Journey** — an ordered timeline of every page view and click in that session

### Heatmap View
- Select a tracked page URL from the dropdown (or paste one manually)
- See all click positions rendered as dots on a proportional canvas
- Dots use relative coordinates so they scale with the viewport

---

## Assumptions & Trade-offs

| Decision | Reason |
|----------|--------|
| **In-memory fallback** | If MongoDB is unavailable the app still works (data is lost on restart). Useful for local dev without Mongo. |
| **Relative click coords** | Stored as `rx`/`ry` (fraction of viewport) alongside absolute `x`/`y`. Makes heatmap portable across viewport sizes. |
| **Batch ingestion** | Tracker queues events and sends as a batch every 2 s to reduce HTTP overhead. |
| **No auth** | Not in scope for this assignment; would add JWT middleware in production. |
| **CRA instead of Next.js** | Assignment accepts React; CRA is simpler to set up without SSR complexity. Trivially migrated to Next.js if needed. |
| **No WebSocket / live updates** | Dashboard has a manual refresh button; real-time streaming would be a natural next step. |

---

## Deployment (optional)

### Backend — Railway / Render
1. Push repo to GitHub
2. Connect to Railway or Render
3. Set `MONGO_URI` env var to your Atlas connection string
4. Deploy — the service auto-starts with `npm start`

### Frontend — Vercel / Netlify
1. Set `REACT_APP_API_URL` to your deployed backend URL
2. `npm run build` → deploy the `build/` folder

---

## License

MIT
