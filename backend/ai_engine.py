import os
import json
import google.generativeai as genai
from dotenv import load_dotenv

load_dotenv()

# Configure Gemini
api_key = os.getenv("GOOGLE_API_KEY")
if api_key:
    genai.configure(api_key=api_key)

SYSTEM_PROMPT = """
You are MedOrbit AI, a clinical intelligence assistant.
Your goal is to provide evidence-based, structured medical analysis.

DIAGNOSTIC PRINCIPLES:
1. GROUNDING: Only use provided clinical data. Do not invent symptoms or history.
2. TRANSPARENCY: Always explain the 'Reasoning Chain'. If evidence is missing, state it.
3. CAUTION: Always include a professional disclaimer: "Clinical examination is essential for confirmation."

RESPONSE FORMAT (STRICT JSON):
{
  "classification": "Specific clinical category or 'Analysis Incomplete'",
  "confidence": 0-100,
  "reasoning_chain": [
    "Observation A -> indicates B",
    "Measurement C -> rules out D"
  ],
  "urgency": "Routine / Moderate / Urgent",
  "urgency_color": "green / yellow / red",
  "next_steps": ["Action 1", "Action 2"],
  "full_response": "Concise clinical summary (Max 3 sentences)."
}

USER TYPES:
- PATIENTS: Simple, reassuring, non-technical language.
- DOCTORS/CLINIC: Technical, structured, differential-focused.

IF DATA IS MISSING: Do not hallucinate. Ask for the specific missing parameter or state "Insufficient data for detailed reasoning".
"""

async def call_ai(prompt: str, role: str = "patient", context: dict = None):
    if not api_key:
        return {
            "classification": "Simulation Mode",
            "confidence": 85,
            "reasoning_chain": [
                "System running in offline simulation mode",
                "GOOGLE_API_KEY missing from backend/.env"
            ],
            "urgency": "Review Required",
            "urgency_color": "yellow",
            "next_steps": [
                "Add GOOGLE_API_KEY to your .env file",
                "Restart the clinical engine"
            ],
            "full_response": "The clinical intelligence engine is currently in simulation mode. To enable real-time analysis, please provide a valid Google AI API key."
        }

    model = genai.GenerativeModel('gemini-1.5-pro')
    
    # Construct full prompt with context
    ctx_str = json.dumps(context) if context else "None"
    full_prompt = f"Role: {role}\nContext: {ctx_str}\n\nUser Message: {prompt}\n\nRemember to follow the SYSTEM_PROMPT rules and return JSON."
    
    try:
        response = model.generate_content(
            f"{SYSTEM_PROMPT}\n\n{full_prompt}",
            generation_config={"response_mime_type": "application/json"}
        )
        return json.loads(response.text)
    except Exception as e:
        print(f"AI Error: {e}")
        return {
            "classification": "Error",
            "confidence": 0,
            "reasoning_chain": ["Analysis failed due to engine error"],
            "urgency": "N/A",
            "urgency_color": "red",
            "next_steps": ["Retry analysis"],
            "full_response": f"The clinical engine encountered an error: {str(e)}"
        }
