# Diabetic Retinopathy Screening Platform — Setup

## Architecture

- **Frontend:** React (Vite), Tailwind, Framer Motion, Three.js (`@react-three/fiber`, `@react-three/drei`), **fetch only** (no Axios).
- **Backend:** FastAPI, TensorFlow or heuristic `MockModel`, Grad-CAM, JWT (`python-jose`), **WowSQL** (hosted Postgres over HTTP) for legacy tables + storage, optional **local MySQL** via `pymysql` for users/queue/reports with **in-memory fallback** if MySQL is down.
- **Realtime:** WebSocket `ws://<api>/ws/queue` (broadcast on new analyses).
- **LLM:** Google Gemini (optional) for structured insights + chatbot; works offline with templated fallbacks.

## Security

- Set `DISABLE_AUTH=0` and serve over **HTTPS** in production to enforce JWT on `/analyze`, `/queue`, `/alerts`, `/chatbot`, etc.
- Default `DISABLE_AUTH=1` allows local camp demos without a token.
- Do **not** use Axios `1.14.1` or `0.30.4` (project uses native `fetch`).

## Backend

```bash
cd backend
python -m venv .venv
.venv\Scripts\activate   # Windows
pip install -r requirements.txt
```

Create `.env` (see `backend/.env.example`). Minimum for AI + legacy clinic data:

```env
JWT_SECRET=<openssl rand -hex 32>
DISABLE_AUTH=1
WOWSQL_URL=https://<your-project>.wowsql.com
WOWSQL_SERVICE_KEY=<service role key>
WOWSQL_ANON_KEY=<anon key>
GOOGLE_API_KEY=<optional for LLM>
MODEL_PATH=../best_model.h5
```

**WowSQL Postgres:** In the WowSQL dashboard SQL editor, run `backend/wowsql_postgres_schema.sql` once (tables: `patient_records`, `doctor`, `history`, `appointments`, `prescriptions`). The API creates the `retina-images` storage bucket on first image upload when permissions allow.

**Optional local MySQL** (users, queue, reports): set `WOWSQL_HOST`, `WOWSQL_USER`, etc., and import:

```bash
mysql -u root -p retina_dr < schema_wowsql.sql
```

Run API:

```bash
uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

## Frontend

```bash
cd frontend
npm install
echo VITE_API_URL=http://localhost:8000 > .env.local
npm run dev
```

- **Login / Register** obtain JWT; or **Guest eye-camp access** (skip auth) with offline-friendly caching via `public/sw.js` (production build).

## Sample data

See `backend/sample_data_mysql.sql` for optional INSERT examples after you have real bcrypt hashes.

## API summary

| Method | Path | Notes |
|--------|------|--------|
| POST | `/login`, `/register` | Form body; returns JWT |
| POST | `/analyze`, `/upload-image`, `/predict` | Multipart image + triage mode |
| POST | `/batch-upload` | Up to 100 images |
| GET | `/queue`, `/alerts`, `/get-results/{id}` | |
| POST | `/mode-switch`, `/chatbot`, `/voice` | |
| WS | `/ws/queue` | Live queue updates |

## Clinical disclaimer

All UIs include **Screening Support – Non-Diagnostic**. LLM blocks include **AI-generated suggestion – Doctor verification required.**
