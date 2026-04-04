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

    const probSpeak =
      result?.confidence_raw != null
        ? Math.round(result.confidence_raw * 100)
        : Math.round(result?.probability > 1 ? result.probability : (result?.probability || 0) * 100)
    const text = `
      Screening support summary for ${result?.patient_name || 'Subject'}. 
      Classification: ${result?.classification || result?.severity || 'Pending'}.
      Triage: ${result?.triage || 'Review Required'}. 
      Severity grade: ${result?.severity || 'Unknown'}. 
      Model confidence approximately ${probSpeak} percent.
      Risk score approximately ${Math.round((result?.risk_score || 0) * 100)} percent.
      ${String(result?.triage || '').includes('Refer')
        ? 'Recommendation: refer for ophthalmology review per protocol.'
        : 'Recommendation: continue routine monitoring per protocol.'}
    `
    const utterance = new SpeechSynthesisUtterance(text)
    utterance.lang = navigator.language || 'en-IN'
    utterance.rate = 0.85
    utterance.pitch = 1.0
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
    <motion.button
      type="button"
      onClick={speaking ? stop : speak}
      whileHover={{ y: -2, scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
      className={`relative px-8 py-4 rounded-2xl border font-display font-semibold text-[11px] uppercase tracking-widest transition-shadow flex items-center gap-4 overflow-hidden ${
        speaking
          ? 'border-[var(--color-accent-teal)] bg-[var(--color-accent-teal)]/15 text-[var(--color-accent-teal)] shadow-[0_0_28px_rgba(20,184,166,0.25)]'
          : 'border-[var(--glass-border)] bg-[var(--glass-bg)] backdrop-blur-md text-[var(--text-primary)] hover:border-[var(--color-primary)]/50'
      }`}
    >
      {!speaking && (
        <span className="absolute inset-0 rounded-2xl border border-[var(--color-primary)]/20 pointer-events-none" />
      )}
      <span className="relative flex items-center justify-center h-10 w-10">
        {speaking && (
          <>
            <motion.span
              className="absolute inset-0 rounded-full border-2 border-[var(--color-accent-teal)]"
              animate={{ scale: [1, 1.35, 1], opacity: [0.5, 0, 0.5] }}
              transition={{ duration: 1.4, repeat: Infinity }}
            />
            <motion.span
              className="absolute inset-0 rounded-full border border-[var(--color-accent-teal)]/50"
              animate={{ scale: [1, 1.6, 1], opacity: [0.3, 0, 0.3] }}
              transition={{ duration: 1.4, repeat: Infinity, delay: 0.2 }}
            />
          </>
        )}
        <span className="relative text-lg z-10" aria-hidden>
          🎙️
        </span>
      </span>
      {speaking ? (
        <>
          <span className="relative flex gap-1.5 h-4 items-end z-10">
            <motion.div
              animate={{ height: ['40%', '100%', '40%'] }}
              transition={{ duration: 0.8, repeat: Infinity, delay: 0 }}
              className="w-1 rounded-full bg-[var(--color-accent-teal)]"
            />
            <motion.div
              animate={{ height: ['60%', '20%', '60%'] }}
              transition={{ duration: 0.7, repeat: Infinity, delay: 0.1 }}
              className="w-1 rounded-full bg-[var(--color-accent-teal)]"
            />
            <motion.div
              animate={{ height: ['30%', '80%', '30%'] }}
              transition={{ duration: 0.9, repeat: Infinity, delay: 0.2 }}
              className="w-1 rounded-full bg-[var(--color-accent-teal)]"
            />
          </span>
          <span className="relative z-10">Vox active</span>
        </>
      ) : (
        <span className="relative z-10">Voice briefing</span>
      )}
    </motion.button>
  )
}
