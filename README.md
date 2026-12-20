# Northstar — Student Job Application Tracker (MERN)

A full-stack MERN application built for final-year students to track job and internship applications from first submission to offer—without losing 72-hour assessment deadlines across WhatsApp, emails, and notebooks.

---

## Key Features

- **Full CRUD Pipeline (MongoDB Atlas):** Add, edit, update status inline, and delete applications with full database persistence across page reloads.
- **Live Status Filtering & Search:** Backend status filtering (`GET /api/applications?status=...`) paired with instant client-side search across company, role, and notes.
- **Due Soon Tracker:** Automatically highlights active applications with deadlines within the next 7 days (`Due today`, `Due in 24h`, `Due in Xd`).
- **Live Pipeline Stats & Interactive Mascot:** Tracks **Total tracked**, **Active**, and **Due soon** counts dynamically, accompanied by an interactive SVG robot companion that surfaces upcoming deadlines.
- **Light & Deep-Navy Dark Themes:** Collapsible sidebar, responsive card grid, dismissible error banner, and an in-app **API & Stack** architecture brief.

---

## Tech Stack

| Layer | Technology | Purpose |
| :--- | :--- | :--- |
| **Database** | MongoDB Atlas + Mongoose | Cloud document storage with schema validation (`required`, `trim`, `enum`, `timestamps`) |
| **Backend** | Node.js + Express.js | REST API server with `cors` and `dotenv` environment management |
| **Frontend** | React 19 + Vite | Fast component-based UI using native `fetch()` |
| **Styling** | Tailwind CSS v4 | Utility-first responsive layout, custom `@theme` tokens, and Light/Dark modes |

---

## Project Structure

```text
frigga-job-tracker/
├── .gitignore                 # Keeps .env secrets and node_modules off GitHub
├── README.md
├── backend/
│   ├── .env.example           # Safe environment variable template
│   ├── server.js              # Entry point: loads .env, connects MongoDB, starts Express
│   ├── seed.js                # Seeds 10 realistic internship applications into MongoDB
│   ├── models/
│   │   └── Application.js     # Mongoose schema (company, role, status, deadline, notes)
│   └── routes/
│       └── applications.js    # REST CRUD endpoints with validation & error handling
└── frontend/
    ├── index.html             # App shell, Google Fonts & Material Symbols
    ├── tailwind.config.js     # Theme configuration
    └── src/
        ├── main.jsx           # React entry point
        ├── App.jsx            # Dashboard UI, modals, live fetch() CRUD, robot patrol
        └── index.css          # Tailwind v4 @theme palette & custom animations
```

---

## REST API Endpoints

Base URL: `http://localhost:5000/api/applications`

| Method | Endpoint | Description | Status Codes |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/applications` | Fetch all saved applications (supports `?status=Interview` filter) | `200 OK`, `500` |
| `POST` | `/api/applications` | Create a new application (`company` and `role` required) | `201 Created`, `400 Bad Request` |
| `PUT` | `/api/applications/:id` | Update application fields or status (enforces `runValidators: true`) | `200 OK`, `400`, `404 Not Found` |
| `DELETE` | `/api/applications/:id` | Delete an application by MongoDB `_id` | `200 OK`, `400`, `404 Not Found` |

**Schema Fields (`applications` collection):**
- `company` *(String, required, trimmed)*
- `role` *(String, required, trimmed)*
- `status` *(Enum: `Applied`, `Assessment`, `Interview`, `Offer`, `Rejected`; default: `Applied`)*
- `deadline` *(String, `YYYY-MM-DD`, optional)*
- `notes` *(String, optional)*
- `createdAt` / `updatedAt` *(Auto-generated via `timestamps: true`)*

---

## Local Setup & Running

### 1. Clone the repository
```bash
git clone [https://github.com/ShaikMazher/frigga-job-tracker.git](https://github.com/ShaikMazher/frigga-job-tracker.git)
cd frigga-job-tracker
```

### 2. Configure & start the Backend (Port `5000`)
```bash
cd backend
npm install
```
Create a `backend/.env` file using `backend/.env.example` and add your MongoDB Atlas connection string:
```env
PORT=5000
MONGODB_URI=your_mongodb_atlas_connection_string
```
*(Optional)* Seed 10 realistic sample internship applications:
```bash
node seed.js
```
Start the Express server:
```bash
node server.js
```

### 3. Start the Frontend (Port `5173`)
Open a second terminal:
```bash
cd frontend
npm install
npm run dev
```
Open **`http://localhost:5173/`** in your browser.

---

## CodeZero (`frigga.code0`) Activity Log & Debugging Notes

I used the **Frigga CodeZero VS Code extension** step-by-step to build and verify the core MERN architecture rather than one-shotting the codebase, testing each endpoint independently via PowerShell and Chrome:

1. **Express Server & DB Bootstrap (`backend/server.js`):** Used CodeZero to scaffold the server entry point with `dotenv`, `cors`, `express.json()`, and Mongoose connection handling.
2. **Data Model (`backend/models/Application.js`):** Generated the `Application` schema enforcing `required`, `trim`, strict 5-stage `enum` statuses, and automatic timestamps.
3. **CRUD API Routes (`backend/routes/applications.js`):** Implemented `GET`, `POST`, `PUT`, and `DELETE` endpoints with MongoDB ObjectId validation, `runValidators: true`, and `201`/`400`/`404` responses.
4. **Initial React CRUD Wiring (`frontend/src/App.jsx`):** Built the first working end-to-end React + Vite interface connected to `http://localhost:5000/api/applications`.
5. **Tailwind CSS v4 Styling Fix (`frontend/src/index.css`):** Used CodeZero to migrate from v3 directives to Tailwind v4 (`@import "tailwindcss"`, `@custom-variant dark`) and move base rules inside `@layer base`.

### Real Bugs Caught & Fixed During Verification
- **`.env` Variable Loading:** Caught an initial configuration issue where environment variables were not loading cleanly before connecting to MongoDB Atlas.
- **MongoDB `_id` vs `id` Mismatch:** Caught CodeZero initially referencing `job.id` in React (`key`, `PUT`, `DELETE`) instead of MongoDB's `job._id`, and verified full persistence after fixing it.
- **Tailwind v4 Custom Color Tokens:** Diagnosed why modals rendered transparent after migrating to Tailwind v4 (camelCase keys in `tailwind.config.js` were dropped) and registered the full Light/Dark palette explicitly in an `@theme` block.
- **React Stale Closure in Animation Loop:** Fixed a `requestAnimationFrame` stale closure using `useRef` so the robot companion pauses immediately on hover and sits cleanly on the stats box corners after inactivity.

*(UI Design Note: The Northstar visual design system was adapted from my own Stitch.ai concept, with Claude Code assisting on the UI component migration and `backend/seed.js` sample data.)*

---

## Author

**Shaik Mazher** — Final-year B.Tech CSE (AI & ML) Student