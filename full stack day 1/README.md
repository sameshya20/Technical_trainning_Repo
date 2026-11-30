# Enhanced To Do App (React + Node/Express + MySQL)

Full-stack To Do App with a white workspace, dark blue top header, dark mode toggle, MySQL Workbench database support (`.env` + `schema.sql`), automatic `tasks.json` fallback, priorities, and due dates with overdue badges.

## Project Structure

- `backend/server.js` — Express REST API (`http://localhost:5000`) with MySQL primary storage and `tasks.json` fallback
- `backend/schema.sql` — SQL script to run in MySQL Workbench
- `backend/.env` — Environment variables (`PORT`, `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME`)
- `backend/tasks.json` — Local JSON fallback storage when MySQL is unavailable
- `frontend/src/` — React (Vite) frontend (`http://localhost:5173`)
  - `api.js` — All REST API `fetch` calls
  - `App.jsx`, `App.css`, `main.jsx`
  - `components/Stats.jsx`, `TaskForm.jsx`, `TaskList.jsx`, `TaskItem.jsx`

## MySQL Workbench Setup

1. Open **MySQL Workbench** and connect to your local MySQL server.
2. Open and execute `backend/schema.sql` (this creates the `todo_app` database and `tasks` table).
3. Update `backend/.env` with your MySQL credentials (`DB_USER`, `DB_PASSWORD`, `DB_HOST`, `DB_PORT`, `DB_NAME`).
4. If MySQL is offline or credentials are not set yet, the backend automatically falls back to `backend/tasks.json`.

## Running the App

### 1. Start the Backend (`http://localhost:5000`)
```bash
cd backend
npm install
npm start
```

### 2. Start the Frontend (`http://localhost:5173`)
```bash
cd frontend
npm install
npm run dev
```
