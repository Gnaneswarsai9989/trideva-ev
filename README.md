# Trideva EV Industries — Website & Admin Console

A MERN-stack project split into two apps that run together:

| Folder | What it is | Tech | Runs on |
|---|---|---|---|
| [`frontend/`](frontend/) | Public website + admin console UI | React 18, TypeScript, Vite, Tailwind, shadcn/ui, TanStack Query, Recharts | http://localhost:8080 |
| [`backend/`](backend/) | REST API + database | Node.js, Express 5, MongoDB/Mongoose, Zod, JWT auth, Multer | http://localhost:5000 |

## How they connect

```
Browser ──► frontend (Vite :8080) ──/api, /uploads──► backend (Express :5000) ──► MongoDB
```

- The frontend calls the API through `frontend/src/lib/api.ts` using relative paths (`/api/...`).
- **In development**, Vite proxies `/api` and `/uploads` to the backend (`frontend/vite.config.ts`, target set by `VITE_DEV_API_PROXY`). Same origin, so login cookies just work.
- **In production**, either Express serves the built frontend from `frontend/dist` (one server), or you host them separately and set `VITE_API_URL` (see *Deployment*).

## Quick start

Requires **Node.js 18+**. No MongoDB install needed — the backend ships with a built-in database for development.

```sh
npm run install:all   # installs root, backend and frontend dependencies
npm run seed          # creates the admin account + sample products
npm run seed:content  # adds starter FAQs and gallery photos (skips lists that have items)
npm run seed:catalog  # adds StormX and Gravix (skips any that exist)
npm run dev           # starts backend and frontend together
```

- Website: http://localhost:8080
- Admin console: http://localhost:8080/admin
  Sign in with `ADMIN_EMAIL` / `ADMIN_PASSWORD` from `backend/.env`, then change the password under **Settings**.

> The first start downloads a MongoDB binary (~800 MB, one time, cached in your user folder). Data is saved in `backend/.data/db`.

Run them separately if you prefer:
```sh
cd backend  && npm run dev   # API on :5000
cd frontend && npm run dev   # website on :8080
```

## Project structure

```
EV-Vehicles/
├── package.json              # root scripts: dev, seed, build, start, install:all
├── backend/
│   ├── .env / .env.example   # backend config (secrets live here)
│   ├── src/
│   │   ├── config/           # env loading, DB connection (built-in or external)
│   │   ├── models/           # User, Product, Enquiry, Message
│   │   ├── controllers/      # auth, products, enquiries, messages, stats
│   │   ├── routes/           # all /api routes
│   │   ├── middleware/       # auth, validation, uploads, error handling
│   │   └── utils/            # validators, seed
│   ├── uploads/              # uploaded product images (git-ignored)
│   └── .data/                # built-in database files (git-ignored)
└── frontend/
    ├── .env / .env.example   # frontend config (public values only)
    ├── vite.config.ts        # dev proxy to backend
    └── src/
        ├── components/       # layout, sections, enquiry dialog, ui primitives
        ├── admin/            # admin console (code-split, loaded only on /admin)
        ├── lib/api.ts        # API client
        └── index.css         # glassmorphism design system
```

## Environment variables

### `backend/.env`
| Variable | Description |
|---|---|
| `NODE_ENV` | `development` or `production` |
| `PORT` | API port (default `5000`) |
| `USE_LOCAL_DB` | `true` = built-in MongoDB (dev). `false` = use `MONGO_URI` |
| `LOCAL_DB_PORT` | Port for the built-in MongoDB (default `27018`) |
| `MONGO_URI` | Your MongoDB / Atlas connection string (when `USE_LOCAL_DB=false`) |
| `JWT_SECRET` | Long random string for signing sessions: `node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"` |
| `JWT_EXPIRES_IN` | Session length (default `7d`) |
| `CLIENT_URL` | Allowed frontend origin(s) for CORS, comma-separated |
| `ADMIN_NAME` / `ADMIN_EMAIL` / `ADMIN_PASSWORD` | First admin account (created only when no users exist) |
| `CLOUDINARY_CLOUD_NAME` / `CLOUDINARY_API_KEY` / `CLOUDINARY_API_SECRET` | Optional. New images upload to Cloudinary; empty = `backend/uploads` |
| `SMTP_HOST` / `SMTP_PORT` / `SMTP_USER` / `SMTP_PASS` / `SMTP_FROM` / `NOTIFY_EMAIL` | Optional. Emails you each new enquiry and message |

### `frontend/.env` (shipped to browsers — never put secrets here)
| Variable | Description |
|---|---|
| `VITE_API_URL` | API base URL. Leave empty when using the dev proxy or a single server |
| `VITE_DEV_API_PROXY` | Where Vite forwards `/api` and `/uploads` in dev (default `http://localhost:5000`) |

## Admin console

- **Dashboard** — KPIs, enquiries-over-time chart (7/30/90 days), pipeline by status, most-enquired models, latest enquiries.
- **Enquiries** — search, filters, pagination, status pipeline (New → Contacted → Qualified → Converted / Closed), notes, CSV export.
- **Products** — create / edit / hide / delete, per-colour photos, feature sections, close-up gallery, specs, price, badges, featured, sort order.
- **Messages** — contact-form inbox with unread / archived views.
- **Gallery / Dealers / Testimonials / FAQs** — lists shown on the website.
- **Website** — headline, announcement, contact details, WhatsApp, map, social links.
- **Team** — admin and editor accounts (admins only).
- **Settings** — profile, password, and connection status (database, Cloudinary, email).

## API

| Method | Path | Access |
|---|---|---|
| GET | `/api/health` | public |
| GET | `/api/products` | public |
| POST | `/api/enquiries`, `/api/messages` | public, rate-limited |
| POST | `/api/auth/login`, `/api/auth/logout` | public (login rate-limited) |
| GET / PATCH | `/api/auth/me`, `/api/auth/profile`, `/api/auth/password` | signed in |
| GET | `/api/admin/stats?days=30` | admin |
| CRUD | `/api/admin/products`, `/api/admin/enquiries`, `/api/admin/messages` | admin |
| GET | `/api/admin/enquiries/export` | admin (CSV) |

## Security

bcrypt password hashing · JWT in `httpOnly` + `SameSite` cookies (`Secure` in production) · Helmet headers · CORS allow-list · rate limiting · Zod validation on every input · escaped search · CSV formula-injection guard · image-only uploads ≤ 5 MB · secrets only in `backend/.env` (git-ignored).

## Deployment

For production use a real MongoDB (e.g. free MongoDB Atlas): set `USE_LOCAL_DB=false` and `MONGO_URI`.

**Option 1 — single server**
```sh
npm run install:all
npm run build                          # builds frontend/dist
# in backend/.env: NODE_ENV=production
npm start                              # Express serves API + website on PORT
```

**Option 2 — separate hosting** (e.g. frontend on Vercel/Netlify, backend on Render/Railway)
- Frontend: build with `VITE_API_URL=https://api.yourdomain.in`; add an SPA rewrite so `/admin/*` serves `index.html`.
- Backend: set `CLIENT_URL=https://yourdomain.in`.
- Use the same parent domain (`yourdomain.in` + `api.yourdomain.in`) so the login cookie works.

Persist `backend/uploads/` on a volume (or switch to S3/Cloudinary) so product images survive redeploys.
