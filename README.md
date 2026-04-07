# Daily Tracker App 📅

A full-stack daily tracker application built with **React** (frontend) and **Node.js + Express** (backend), using **SQLite** for persistent data storage.

## Features

| Module | What you can track |
|---|---|
| 🌅 Morning Routine | Tasks, completion status, timestamps, daily progress % |
| ☕ Coffee & Reading | Coffee cups, book titles, pages read, reading duration, history |
| 🎓 College Attendance | Check-in/check-out times, subjects, 3-hour session progress, attendance % |
| 📊 Dashboard | Daily summary of all three modules at a glance |

## Project Structure

```
daily-tracker-app/
├── client/                     ← React frontend
│   ├── public/
│   │   └── index.html
│   ├── src/
│   │   ├── components/
│   │   │   ├── Dashboard.js
│   │   │   ├── MorningRoutine.js
│   │   │   ├── CoffeeReading.js
│   │   │   └── CollegeAttendance.js
│   │   ├── pages/
│   │   │   └── Home.js
│   │   ├── services/
│   │   │   └── api.js
│   │   ├── App.js
│   │   ├── index.css
│   │   └── index.js
│   └── package.json
├── server/                     ← Node.js backend
│   ├── controllers/
│   │   ├── morningRoutineController.js
│   │   ├── coffeeReadingController.js
│   │   └── collegeAttendanceController.js
│   ├── database/
│   │   └── init.js
│   ├── routes/
│   │   ├── morningRoutine.js
│   │   ├── coffeeReading.js
│   │   └── collegeAttendance.js
│   ├── server.js
│   ├── .env.example
│   └── package.json
├── .gitignore
└── README.md
```

## Prerequisites

- **Node.js** ≥ 18 and **npm** ≥ 9
- Git

## Quick Start

### 1. Clone the repository

```bash
git clone https://github.com/abhinavjoshi123/-daily-tracker-app.git
cd -daily-tracker-app
```

### 2. Set up the backend

```bash
cd server
npm install
cp .env.example .env    # edit PORT / DB_PATH if needed
npm start               # starts on http://localhost:5000
```

During development you can use:

```bash
npm run dev             # auto-restarts with nodemon
```

### 3. Set up the frontend (new terminal)

```bash
cd client
npm install
npm start               # starts on http://localhost:3000
```

The React app is pre-configured to proxy `/api` requests to `http://localhost:5000`, so no extra configuration is needed for local development.

### 4. Open the app

Navigate to **http://localhost:3000** in your browser.

## API Reference

All endpoints return `{ success: true, data: … }` on success or `{ success: false, error: "…" }` on failure.

### Morning Routine — `/api/morning-routine`

| Method | Path | Description |
|--------|------|-------------|
| GET | `/api/morning-routine?date=YYYY-MM-DD` | List tasks (filter by date optional) |
| POST | `/api/morning-routine` | Create a task |
| PUT | `/api/morning-routine/:id` | Update a task |
| DELETE | `/api/morning-routine/:id` | Delete a task |

**POST body example:**
```json
{ "task_name": "Exercise", "date": "2024-04-07", "duration_minutes": 30 }
```

### Coffee & Reading — `/api/coffee-reading`

| Method | Path | Description |
|--------|------|-------------|
| GET | `/api/coffee-reading?date=YYYY-MM-DD&type=coffee` | List entries |
| POST | `/api/coffee-reading` | Log a coffee or reading entry |
| PUT | `/api/coffee-reading/:id` | Update an entry |
| DELETE | `/api/coffee-reading/:id` | Delete an entry |

**POST body — coffee:**
```json
{ "type": "coffee", "quantity_cups": 1.5, "coffee_type": "Latte", "logged_at": "2024-04-07T08:00:00Z", "date": "2024-04-07" }
```

**POST body — reading:**
```json
{ "type": "reading", "book_title": "Atomic Habits", "pages_read": 30, "duration_minutes": 45, "logged_at": "2024-04-07T09:00:00Z", "date": "2024-04-07" }
```

### College Attendance — `/api/college-attendance`

| Method | Path | Description |
|--------|------|-------------|
| GET | `/api/college-attendance?date=YYYY-MM-DD` | List records |
| POST | `/api/college-attendance` | Check in |
| PUT | `/api/college-attendance/:id` | Update record (e.g., check out) |
| DELETE | `/api/college-attendance/:id` | Delete a record |

**POST body:**
```json
{ "subject": "Mathematics", "check_in": "2024-04-07T09:00:00Z", "status": "present", "date": "2024-04-07" }
```

**PUT body (check out):**
```json
{ "check_out": "2024-04-07T12:00:00Z" }
```

## Environment Variables

Copy `server/.env.example` to `server/.env` and adjust as needed:

```
PORT=5000
NODE_ENV=development
DB_PATH=./database/daily_tracker.db
CLIENT_ORIGIN=http://localhost:3000
```

## Technology Stack

| Layer | Technology |
|---|---|
| Frontend | React 18, CSS (custom design system) |
| Backend | Node.js, Express 4 |
| Database | SQLite via `better-sqlite3` |
| Dev tooling | nodemon, Create React App |

## License

MIT