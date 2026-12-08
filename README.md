# MERN Practical Exam Starter

A simple React and Express starter project for practical numbers 1 to 10. Add only the model, route, page, and feature code needed for the practical you receive.

## Requirements

- Node.js and npm
- MongoDB, if your practical uses the database

## Start the backend

MongoDB Community Server must be running first. In an Administrator PowerShell window, start its Windows service if needed:

```bash
Start-Service MongoDB
```

Then open a regular terminal in the project folder and run:

```bash
cd server
npm run dev
```

The API runs at `http://localhost:5000`. The `/api/test` route checks the database connection. `server/.env` uses the local connection string `mongodb://127.0.0.1:27017/practical_exam`; keep `.env` private because it is ignored by Git.

## Start the frontend

Open a second terminal in the project folder, then run:

```bash
cd client
npm install
npm run dev
```

Open the local URL printed by Vite, usually `http://localhost:5173`.

For a normal backend start without automatic restart, use `npm start` inside `server`.
