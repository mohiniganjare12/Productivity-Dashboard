# Productivity Dashboard — Fullstack

A fullstack productivity dashboard with authentication, task management, focus timer, goals, planner, and user preferences. Built with vanilla HTML/CSS/JS (frontend) and Node.js + Express + MongoDB (backend).

---

## Project Structure

```
fullstack/
├── client/          # Frontend (HTML, CSS, JS)
│   ├── index.html
│   ├── login.html
│   ├── script.js
│   ├── style.css
│   ├── auth.js / auth.css
│   ├── api.js
│   └── config.js    # ⚠️ Update API_BASE_URL after deploying backend
├── server/          # Backend (Node.js + Express)
│   ├── server.js
│   ├── config/db.js
│   ├── middleware/auth.js
│   ├── models/      # Mongoose models
│   ├── routes/      # Express routes
│   ├── package.json
│   └── .env.example # Copy this to .env and fill in your values
└── README.md
```

---

## Getting Started

### 1. Clone the repository

```bash
git clone https://github.com/your-username/productivity-dashboard.git
cd productivity-dashboard/fullstack
```

### 2. Set up the backend

```bash
cd server
npm install

# Copy the example env file and fill in your values
cp .env.example .env
```

Edit `server/.env`:

```env
MONGODB_URI=mongodb+srv://<user>:<password>@<cluster>.mongodb.net/productivity-dashboard
JWT_SECRET=<generate a long random string>
PORT=5000
CLIENT_ORIGIN=http://localhost:5500,http://127.0.0.1:5500
```

> **Generate a JWT secret:**
> ```bash
> node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
> ```

Start the server:

```bash
npm run dev     # development (nodemon)
npm start       # production
```

### 3. Run the frontend

Open `client/index.html` with Live Server (VS Code extension) or any static file server on port 5500.

The `client/config.js` auto-detects localhost vs production — no changes needed for local dev.

---

## Deployment

### Backend (Render / Railway)
1. Deploy the `server/` folder.
2. Set environment variables in your hosting dashboard (same keys as `.env`).

### Frontend (GitHub Pages / Netlify / Vercel)
1. Deploy the `client/` folder.
2. In `client/config.js`, update the production URL:
   ```js
   return 'https://YOUR-BACKEND-URL.onrender.com/api';
   ```

---

## Tech Stack

| Layer    | Tech                              |
|----------|-----------------------------------|
| Frontend | HTML, CSS, Vanilla JavaScript     |
| Backend  | Node.js, Express.js               |
| Database | MongoDB Atlas (Mongoose)          |
| Auth     | JWT + bcryptjs                    |

---

## Features

- User registration & login (JWT auth)
- Task management (CRUD)
- Focus / Pomodoro timer sessions
- Goals tracker
- Daily planner
- User preferences
- Rate limiting & CORS protection
