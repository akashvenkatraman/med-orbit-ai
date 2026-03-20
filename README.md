# MedOrbit AI - Clinical Intelligence Platform

MedOrbit AI is a premium, reasoning-backed clinical platform for diagnostic screening, integrated with AI-driven triage and specialist coordination.

## 🚀 Quick Start

### 1. Prerequisites
- **Node.js**: v18+
- **Python**: v3.10+
- **Supabase**: Account and project setup.

### 2. Environment Setup
### 4. Database Initialization
- Open your Supabase Dashboard -> **SQL Editor**.
- Copy the contents of `supabase_setup.sql` and run it to create the required tables (`doctor`, `patient_records`, `history`, `appointments`, `prescriptions`).
- Go to **Storage** and create a public bucket named `retina-images`.

## 🛠️ Troubleshooting

### 🔴 Station Uplink: CONNECTION LOST
- **Backend Offline**: Ensure `python main.py` is running in the `backend/` directory.
- **Port Conflict**: Default is `8000`. Check if another service is using it.
- **Frontend Config**: If running locally, the frontend expects `http://localhost:8000`.

### 🤖 Chatbot / AI Reasoning Not Working
- **Missing API Key**: You MUST provide a `GOOGLE_API_KEY` in `backend/.env` for Gemini-based clinical intelligence.
- **Quota/Region**: Ensure your API key has access to `gemini-1.5-pro`.

### 📅 Appointments Not Saving
- **Missing Tables**: Ensure you have run the `supabase_setup.sql` script in your Supabase project.
- **RLS Policies**: The SQL script includes "Allow All" policies for demo purposes; ensure these are active in the Supabase Dashboard.

### 🎙️ Voice Assistant / Dictation
- **Browser Support**: Use Chrome or Edge for full `SpeechRecognition` and `SpeechSynthesis` support.
- **Permissions**: Grant microphone access when prompted for the "VOX Assistant Uplink".

---
**MedOrbit AI // Orbital clinical intelligence for the next generation of patient care.**
