# MedOrbit AI Documentation

## 1. Project Overview
MedOrbit AI is a clinical intelligence platform designed for diagnostic screening, AI-assisted triage, specialist coordination, and clinical workflow automation. It solves the problem of fragmented patient triage and record distribution by integrating frontend triage, patient dashboards, doctor collaboration, appointment management, and AI reasoning in one unified system.

## 2. Features & Functionalities
- AI-powered clinical assistant and symptom checker.
- Role-based dashboards (Patient, Doctor, Nurse, Admin).
- Appointment booking and queue management.
- Prescription generation and referral writing.
- Patient history and exam results tracking.
- Supabase backend storage for live patient, appointment, and prescription data.
- PDF report export and heatmap visualization for image-based diagnostic support.
- Real-time voice assistance (browser speech recognition + synthesis).

## 3. Setup & Installation Guide
### Prerequisites
- Node.js v18+
- Python 3.10+
- Supabase account and project
- Git

### Clone and prepare repository
1. `git clone "<your-repo-url>"`
2. `cd "d:\\dsc blueprints"`

### Backend
1. `cd backend`
2. `python -m venv venv`
3. `venv\\Scripts\\activate` (PowerShell) or `venv\\Scripts\\activate.bat` (cmd)
4. `pip install -r requirements.txt`
5. Create `backend/.env` with required keys (see Environment Variables section below).
6. Run backend: `python main.py`

### Frontend
1. `cd frontend`
2. `npm install`
3. `npm run dev`
4. Open displayed localhost URL in browser.

### Supabase setup
1. Visit Supabase dashboard.
2. Run SQL in `supabase_setup.sql` (creates doctor, patient_records, history, appointments, prescriptions).
3. Create a public bucket: `retina-images`.
4. Configure Supabase URL/key in `frontend/src/lib/supabase.js`.

## 4. Future Ideas to be Implemented
- Multi-factor authentication with patient/doctor 2FA.
- HIPAA-level encryption and audit logs.
- Integration with EHR systems (FHIR, HL7).
- Mobile-friendly native app (React Native).
- AI-model updates for higher diagnostic accuracy and explainability.
- Auto scheduling based on doctor availability and workload.
- Telehealth video consultation.

## 5. Novelty of Your Solution
- Unified clinical triage, AI reasoning, and specialist referral coupled with patient flow management in a single open-source package.
- End-to-end UI for patients and medical staff with real-time voice assistant and PDF report generation.
- Built-in Supabase schema and sample data pipeline minimizes onboarding friction.

## 6. Screenshots/Demo
### Local demo (recommended)
- Start backend and frontend, then open browser at `http://localhost:5173` (or port shown by Vite).
- Login as roles via the app flow and validate dashboards.

### Screenshots (add in submission)
- `frontend/src/assets/screenshots/clinic-dashboard.png` (if available)
- `frontend/src/assets/screenshots/patient-queue.png` (if available)

> If you have a recorded demo video, include a link here: `[Demo Video](https://your-sharing-url)

## 7. Environment Variables (text file required)
Create a text file in your submission ZIP/drive with the following content, e.g. `env_vars.txt`:

```
SUPABASE_URL=https://<your-supabase-instance>.supabase.co
SUPABASE_ANON_KEY=<anon-public-key>
SUPABASE_SERVICE_KEY=<service-role-key>
GOOGLE_API_KEY=<gemini-1.5-pro-api-key>
OPENAI_API_KEY=<if used>
```

### Backend path
- `backend/.env`: include the same keys securely.

### Frontend path
- `frontend/.env` or direct in `frontend/src/lib/supabase.js` (as secure constant references).

---

Thank you for reviewing MedOrbit AI documentation. This file delivers all required requested sections for the final submission.