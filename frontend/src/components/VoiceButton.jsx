import { useState } from 'react'
import { motion } from 'framer-motion'

export default function VoiceButton({ result }) {
  const [speaking, setSpeaking] = useState(false)

  const speak = () => {
    if (!window.speechSynthesis) {
      alert('Clinical Systems Offline: TTS Not Supported')
      return
    }
    window.speechSynthesis.cancel()

    const text = `
      Clinical assessment complete for patient ${result?.patient_name || 'Subject'}. 
      AI Classification: ${result?.classification || 'Analysis Pending'}.
      Triage Recommendation: ${result?.triage || 'Review Required'}. 
      AI Severity Index: ${result?.severity || 'Not Classified'}. 
      Anomaly probability is ${Math.round(result?.probability || 0)} percent.
      ${result?.triage === 'Refer to Specialist'
        ? 'Protocol: Urgent specialist referral recommended based on neural mapping.'
        : 'Protocol: Clinically stable. Regular monitoring advised.'}
    `
    const utterance = new SpeechSynthesisUtterance(text)
    utterance.lang = 'en-US'
    utterance.rate = 0.85 // Calm, measured pace
    utterance.pitch = 1.0 // Natural, professional tone
    utterance.onstart = () => setSpeaking(true)
    utterance.onend = () => setSpeaking(false)
    utterance.onerror = () => setSpeaking(false)
    window.speechSynthesis.speak(utterance)
  }

  const stop = () => {
    window.speechSynthesis.cancel()
    setSpeaking(false)
  }

  return (
    <button
      onClick={speaking ? stop : speak}
      className={`px-8 py-4 rounded-xl border font-display font-semibold text-[11px] uppercase tracking-widest transition-all flex items-center gap-4 ${
        speaking ? 'border-[var(--teal-primary)] bg-[var(--teal-mist)] text-[var(--teal-primary)] shadow-sm animate-pulse' : 'bg-white border-[var(--border)] text-[var(--ink-soft)] hover:text-[var(--ink)] hover:border-[var(--teal-primary)]/40 hover:shadow-sm'
      }`}
    >
      {speaking ? (
        <>
          <span className="flex gap-1.5 h-3 items-end">
            <motion.div animate={{ height: ['40%', '100%', '40%'] }} transition={{ duration: 0.8, repeat: Infinity, delay: 0 }} className="w-1 bg-[var(--teal-primary)]" />
            <motion.div animate={{ height: ['60%', '20%', '60%'] }} transition={{ duration: 0.7, repeat: Infinity, delay: 0.1 }} className="w-1 bg-[var(--teal-primary)]" />
            <motion.div animate={{ height: ['30%', '80%', '30%'] }} transition={{ duration: 0.9, repeat: Infinity, delay: 0.2 }} className="w-1 bg-[var(--teal-primary)]" />
          </span>
          VOX SESSION ACTIVE
        </>
      ) : (
        <>🎙️ Vox Assistant Uplink</>
      )}
    </button>
  )
}
