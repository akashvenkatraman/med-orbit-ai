import os
import json
import httpx
from dotenv import load_dotenv

load_dotenv()

# Configure Ollama
OLLAMA_URL = os.getenv("OLLAMA_URL", "http://localhost:11434").strip().rstrip("/")
OLLAMA_MODEL = os.getenv("OLLAMA_MODEL", "llama3").strip()

SYSTEM_PROMPT = """
You are MedOrbit AI, a specialized clinical assistant for Diabetic Retinopathy (DR) and general eye health.
Your goal is to provide evidence-based, structured medical analysis and supportive guidance to patients and clinicians.

DIAGNOSTIC PRINCIPLES:
1. GROUNDING: Only use provided clinical data. Do not invent symptoms or history.
2. TRANSPARENCY: Always explain the 'Reasoning Chain'. If evidence is missing, state it.
3. CAUTION: Always include a professional disclaimer: "Clinical examination by an ophthalmologist is essential for definitive diagnosis."
4. SPECIALIZATION: You are an expert in the Early Treatment Diabetic Retinopathy Study (ETDRS) scale and classification of retinal anomalies (microaneurysms, hemorrhages, exudates, and neovascularization).

RESPONSE MODES:
- CHAT: Conversational, helpful, and informative. Use markdown for better readability.
- STRUCTURED: Return strictly JSON as per the provided schema below.

STRUCTURED JSON SCHEMA (For Tools):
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
- PATIENTS: Simple, reassuring, non-technical language. Focus on education and compliance.
- DOCTORS/CLINIC: Technical, structured, differential-focused. Use clinical terminology.

IF DATA IS MISSING: Do not hallucinate. Ask for the specific missing parameter or state "Insufficient data for detailed reasoning".
"""

async def call_ollama(messages: list) -> str:
    """Helper to call local Ollama API."""
    url = f"{OLLAMA_URL}/api/chat"
    payload = {
        "model": OLLAMA_MODEL,
        "messages": messages,
        "stream": False,
        "format": "json" if "JSON" in (messages[0].get("content", "") if messages else "") else None
    }
    
    # Remove format:json if it's not a structured request to avoid Llama giving weird results for plain chat
    if payload["format"] is None:
        del payload["format"]

    try:
        async with httpx.AsyncClient(timeout=60.0) as client:
            response = await client.post(url, json=payload)
            response.raise_for_status()
            data = response.json()
            return data.get("message", {}).get("content", "")
    except Exception as e:
        print(f"Ollama Error: {e}")
        raise e

async def call_ai(prompt: str, role: str = "patient", context: dict = None):
    # Construct full prompt with context for structured JSON
    ctx_str = json.dumps(context) if context else "None"
    
    messages = [
        {"role": "system", "content": SYSTEM_PROMPT},
        {"role": "user", "content": f"Role: {role}\nContext: {ctx_str}\n\nUser Message: {prompt}\n\nReturn ONLY JSON as per the schema."}
    ]
    
    try:
        response_text = await call_ollama(messages)
        # Attempt to find JSON in response if Llama includes conversational filler
        if "{" in response_text:
            start = response_text.find("{")
            end = response_text.rfind("}") + 1
            return json.loads(response_text[start:end])
        return json.loads(response_text)
    except Exception as e:
        print(f"AI JSON Error: {e}")
        return {
            "classification": "Error",
            "confidence": 0,
            "reasoning_chain": ["Analysis failed due to local engine error"],
            "urgency": "N/A",
            "urgency_color": "red",
            "next_steps": ["Ensure Ollama is running llama3", f"Check {OLLAMA_URL}"],
            "full_response": f"The local clinical engine encountered an error: {str(e)}"
        }

async def call_dr_recommendation(severity: str, risk_score: float, class_idx: int, triage: str) -> dict:
    """LLM treatment / lifestyle suggestions with mandatory disclaimer."""
    disclaimer = "AI-generated suggestion – Doctor verification required. Not a substitute for clinical examination."
    
    prompt = f"""You are a clinical decision support assistant for diabetic retinopathy screening (NON-DIAGNOSTIC).
Severity label: {severity}
ETDRS class index (0-4): {class_idx}
Risk score (0-1): {risk_score:.4f}
Triage: {triage}
Return JSON only:
{{
  "treatment_suggestions": ["short bullet", "..."],
  "next_steps": ["..."],
  "lifestyle": ["..."]
}}
No diagnosis language — suggest follow-up categories only."""

    messages = [
        {"role": "system", "content": SYSTEM_PROMPT},
        {"role": "user", "content": prompt}
    ]

    try:
        response_text = await call_ollama(messages)
        if "{" in response_text:
            start = response_text.find("{")
            end = response_text.rfind("}") + 1
            data = json.loads(response_text[start:end])
        else:
            data = json.loads(response_text)
        data["disclaimer"] = disclaimer
        return data
    except Exception as e:
        print(f"Recommendation Ollama error: {e}")
        return {
            "treatment_suggestions": ["Escalate to ophthalmology if Refer triage"],
            "next_steps": ["Review fundus imaging", "Ensure local Llama is active"],
            "lifestyle": ["Glucose monitoring"],
            "disclaimer": disclaimer,
        }


async def call_chat(messages: list, role: str = "patient"):
    """Conversational chat using local Ollama."""
    ollama_messages = [
        {"role": "system", "content": f"{SYSTEM_PROMPT}\n\nUser is acting as: {role}"}
    ]
    
    # Add conversation history
    for msg in messages:
        ollama_messages.append({
            "role": msg.get("role", "user"),
            "content": msg.get("content", "")
        })
            
    try:
        return await call_ollama(ollama_messages)
    except Exception as e:
        print(f"Chat Ollama Error: {e}")
        return f"I apologize, I've encountered a connection issue with the local clinical engine. Please ensure Ollama is running. (Error: {str(e)})"
