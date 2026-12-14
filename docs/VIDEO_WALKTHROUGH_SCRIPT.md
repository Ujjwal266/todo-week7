# 3–5 minute video walkthrough — recording script

Record with OBS Studio, Loom, Zoom ("record to computer"), or Win+G / Cmd+Shift+5. Narrate as you go.

Pre-flight: `MongoDB running, `npm install`, Postman open with the collection imported, MongoDB Compass connected to todo_db.

| Time | Show | Say / do |
|---|---|---|
| 0:00–0:30 | Intro + project tree | "Express + Mongoose + MongoDB; routes, controllers, middleware, model are separated." |
| 0:30–1:00 | `.env`, `npm start` | Show console "Database connection established / Server listening". Open `Task.js`: required, trimmed, max 100, defaults, timestamps. |
| 1:00–1:40 | **POST** (Postman CREATE) | 201 + UUID + `isCompleted:false` + timestamps. Folder 2: missing title → 400, title > 100 → 400. Show the row in the Compass. |
| 1:40–2:20 | **GET all** + `?completed=true` | Create another task, PATCH it completed; show unfiltered vs filtered (200). |
| 2:20–2:50 | **GET one** | 200; unknown UUID → 404 JSON; `abc` → 400. |
| 2:50–3:30 | **PATCH / PUT** | PATCH only `isCompleted`; PUT full replace; `updatedAt` changes; unknown id → 404. |
| 3:30–4:00 | **DELETE** | 200 message; GET same id → 404; row gone in DB. |
| 4:00–4:40 | Global error handler | Malformed JSON → 400. `stop the MongoDB service (Windows Services → MongoDB Server → Stop)`, call GET /api/tasks → clean `500` JSON with no stack trace; real error only in terminal. start the service again. |
| 4:40–5:00 | Wrap-up | `npm test` (all passing); mention README, Postman, api.http. |
