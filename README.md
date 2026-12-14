# Collaborative To-Do List — REST API (Express + Mongoose + MongoDB)

Full CRUD for tasks with validation, correct HTTP status codes and a global error handler.

## Project structure
```
server.js                          entry point: connects to MongoDB, starts server
src/app.js                         Express app (express.json, routes, 404 + global error handler)
src/config/db.js                   Mongoose connection
src/models/Task.js                 Task schema
src/routes/tasks.js                routes
src/controllers/taskController.js  endpoint logic
src/middleware/validate.js         body + id validation
src/middleware/errorHandler.js     404 + global 500 handler (no stack traces leaked)
tests/api.test.js                  integration tests (npm test)
postman/                           Postman collection
api.http                           VS Code REST Client requests
docs/VIDEO_WALKTHROUGH_SCRIPT.md   script for the demo video
docker-compose.yml                 optional MongoDB via Docker
```

## 1. Database setup

### Environment variables (`.env`)
| Variable | Default | Meaning |
|---|---|---|
| `PORT` | `3000` | HTTP port |
| `NODE_ENV` | `development` | environment |
| `MONGODB_URI` | `mongodb://127.0.0.1:27017/todo_db` | MongoDB connection string |
| `MONGODB_TEST_URI` | `mongodb://127.0.0.1:27017/todo_db_test` | separate DB used only by `npm test` |

### Local MongoDB (what MongoDB Compass connects to)
1. Install MongoDB Community Server and make sure the **MongoDB** Windows service is running (Services → "MongoDB Server" → Start).
2. In MongoDB Compass, connect to `mongodb://127.0.0.1:27017`. If this connects, the API will too.
3. The `todo_db` database and `tasks` collection are created automatically on the first insert.

No local MongoDB? Either run `docker compose up -d`, or use **MongoDB Atlas** (free): create a cluster, add your IP under Network Access, create a database user, and put the connection string in `MONGODB_URI`:
`mongodb+srv://USER:PASSWORD@cluster0.xxxxx.mongodb.net/todo_db?retryWrites=true&w=majority`

### Run
```bash
npm install
npm run dev        # or: npm start
```
Expected output (this is the connection proof):
```
✔ MongoDB connected (database: todo_db)
✔ Server listening on http://localhost:3000
```
Open `http://localhost:3000/health` → `{"status":"ok"}`. After creating tasks, refresh Compass to see `todo_db → tasks`.

### Tests
```bash
npm test     # uses MONGODB_TEST_URI, empties its "tasks" collection first
```

## 2. Task model
| Field | Type | Rules |
|---|---|---|
| `id` | ObjectId | auto-generated (`_id` is returned as `id`) |
| `title` | String | required, trimmed, max 100 chars |
| `description` | String | optional |
| `isCompleted` | Boolean | default `false` |
| `dueDate` | Date | optional (ISO 8601) |
| `createdAt` / `updatedAt` | Date | automatic |

## 3. Endpoints
| Method | Path | Success | Errors |
|---|---|---|---|
| POST | `/api/tasks` | `201` + created task | `400` validation / malformed JSON |
| GET | `/api/tasks` | `200` + array; optional `?completed=true\|false` | `400` bad filter value |
| GET | `/api/tasks/:id` | `200` + task | `404` not found, `400` invalid id |
| PUT | `/api/tasks/:id` | `200` + updated task (full replace, `title` required) | `400`, `404` |
| PATCH | `/api/tasks/:id` | `200` + updated task (partial, at least 1 field) | `400`, `404` |
| DELETE | `/api/tasks/:id` | `200` `{ "message": "Task deleted successfully", "id": "..." }` | `404`, `400` |
| any other | | | `404` JSON; unexpected failures → `500 Internal Server Error` (generic message; details logged server-side only) |

## 4. Trying it
* **Postman:** import `postman/todo-api.postman_collection.json`; run folder *1. Core endpoints* in order (Create stores `{{taskId}}`). Folder *2* covers error cases.
* **VS Code:** install "REST Client", open `api.http`, click *Send Request*.
