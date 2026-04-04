import { useState, useCallback, useRef, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { useResult } from '../context/ResultContext'
import { authHeaders, getApiBase } from '../lib/api'

const API = getApiBase()

export default function Screening() {
  const navigate = useNavigate()
  const { setResult, mode, setMode } = useResult()

  const [patientName, setPatientName] = useState('')
  const [age, setAge] = useState('')
  const [file, setFile] = useState(null)
  const [preview, setPreview] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [dragging, setDragging] = useState(false)
  const [listening, setListening] = useState(false)
  const [backendStatus, setBackendStatus] = useState('checking')
  const [eyeSide, setEyeSide] = useState('unknown')
  const [langVoice, setLangVoice] = useState('en-IN')
  const fileInputRef = useRef()

  useEffect(() => {
    const checkConnection = async () => {
      try {
        const res = await fetch(`${API}/`)
        if (res.ok) setBackendStatus('online')
        else setBackendStatus('error')
      } catch {
        setBackendStatus('offline')
      }
    }
    checkConnection()
  }, [])

  const startVoiceCommand = useCallback(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition
    if (!SpeechRecognition) return
    const recognition = new SpeechRecognition()
    recognition.lang = langVoice
    setListening(true)
    recognition.onresult = (e) => {
      const transcript = e.results[0][0].transcript.toLowerCase()
      if (transcript.includes('prevent') || transcript.includes('sensitive')) setMode('preventative')
      else if (transcript.includes('standard')) setMode('standard')
      else if (transcript.includes('analyze')) handleSubmit()
    }
    recognition.onend = () => setListening(false)
    recognition.start()
  }, [mode])

  const handleFile = (f) => {
    if (!f) return
    setFile(f)
    setPreview(URL.createObjectURL(f))
    setError('')
  }

  const handleSubmit = async (e) => {
    if (e) e.preventDefault()
    if (!file) { setError('Please provide a retinal imaging scan.'); return }
    if (!patientName) { setError('Patient identifier is required.'); return }
    
    setLoading(true)
    setError('')
    try {
      const formData = new FormData()
      formData.append('file', file)
      formData.append('patient_name', patientName)
      formData.append('age', age || '0')
      formData.append('mode', mode === 'high_sensitivity' ? 'preventative' : mode)
      formData.append('eye_side', eyeSide)

      const res = await fetch(`${API}/analyze`, {
        method: 'POST',
        body: formData,
        headers: authHeaders(),
      })
      if (!res.ok) throw new Error(`Clinical core offline: ${res.status}`)
      const data = await res.json()
      setResult(data)
      navigate('/results')
    } catch (err) {
      setError('Connection to clinical core lost. Please verify network status.')
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="max-w-7xl mx-auto space-y-12 animate-materialize pb-20 font-body">
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-8 border-b border-[var(--border)] pb-8">
        <div>
          <p className="text-[10px] font-display font-black text-[var(--accent)] uppercase tracking-[0.4em] mb-2">Diagnostic Intake</p>
          <h1 className="text-4xl font-display font-bold text-[var(--text-primary)] tracking-tighter uppercase italic">Retinal Consultation</h1>
          <p className="text-[var(--text-secondary)] mt-1 opacity-80 italic font-body">Readying retinal diagnostic modules. Please enter case parameters...</p>
        </div>
        
        <div 
          title={backendStatus === 'online' ? 'Connected to clinical core' : 'Verification required: Ensure backend is running and .env is configured.'}
          className={`flex items-center gap-3 px-6 py-3 rounded-full border text-[9px] font-display font-black tracking-[0.3em] transition-all bg-[var(--surface-soft)] cursor-help ${
            backendStatus === 'online' ? 'border-[var(--success)]/20 text-[var(--success)]' : 
            backendStatus === 'checking' ? 'border-[var(--border)] text-[var(--text-secondary)]/40' : 'border-red-500/20 text-red-600'
          }`}
        >
          <div className={`w-2 h-2 rounded-full ${
            backendStatus === 'online' ? 'bg-[var(--success)] shadow-[0_0_8px_var(--success)] animate-pulse' : 
            backendStatus === 'checking' ? 'bg-white/20' : 'bg-red-500'
          }`} />
          STATION UPLINK: {backendStatus === 'offline' ? 'CONNECTION LOST' : backendStatus.toUpperCase()}
        </div>
      </header>

      <div className="grid lg:grid-cols-12 gap-10">
        <div className="lg:col-span-12 xl:col-span-8 space-y-10">
          <div className="grid md:grid-cols-2 gap-10">
            {/* Retinal Imaging */}
            <div className="orbital-card p-10 flex flex-col gap-8">
              <div className="flex items-center justify-between">
                <h3 className="text-[11px] font-display font-black text-[var(--text-primary)] tracking-[0.3em] uppercase flex items-center gap-3">
                  <span className="text-xl">👁️</span> Retinal Imaging
                </h3>
                {file && <button onClick={() => {setFile(null); setPreview(null)}} className="text-[9px] text-red-500 font-black hover:underline tracking-widest uppercase">Eject</button>}
              </div>

              <div
                className={`relative aspect-square rounded-3xl border-2 border-dashed transition-all flex flex-col items-center justify-center overflow-hidden cursor-pointer group ${
                  dragging ? 'border-[var(--accent)] bg-[var(--accent-glow)]' : 'border-[var(--border)] hover:border-[var(--accent)]/40 bg-[var(--surface-soft)]'
                }`}
                onDragOver={(e) => { e.preventDefault(); setDragging(true) }}
                onDragLeave={() => setDragging(false)}
                onDrop={(e) => { e.preventDefault(); setDragging(false); handleFile(e.dataTransfer.files[0]) }}
                onClick={() => fileInputRef.current.click()}
              >
                {preview ? (
                  <>
                    <img src={preview} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" />
                    {loading && (
                      <div className="absolute inset-0 bg-black/60 backdrop-blur-md flex flex-col items-center justify-center">
                        <div className="w-10 h-10 border-2 border-[var(--accent)] border-t-transparent rounded-full animate-spin mb-4" />
                        <p className="text-[10px] font-display font-black text-[var(--accent)] animate-pulse uppercase tracking-widest">Gathering Insights...</p>
                      </div>
                    )}
                  </>
                ) : (
                  <div className="text-center p-12 space-y-6">
                    <div className="text-6xl opacity-10 group-hover:scale-110 group-hover:opacity-60 transition-all duration-700">🩺</div>
                    <div>
                      <p className="text-[11px] font-display font-black text-[var(--text-primary)] tracking-widest uppercase">Import Imaging Data</p>
                      <p className="text-[9px] text-[var(--text-secondary)] mt-2 italic px-8 uppercase tracking-tighter">Drop retinal scan or click to browse archives</p>
                    </div>
                  </div>
                )}
                <input ref={fileInputRef} type="file" className="hidden" onChange={(e) => handleFile(e.target.files[0])} />
              </div>
              <p className="text-[10px] text-[var(--text-secondary)] italic leading-relaxed text-center px-4 opacity-60">
                Calibration optimized for spectral input. Ensure consistent lighting for maximum clinical precision.
              </p>
            </div>

            {/* Clinical Profile */}
            <div className="orbital-card p-10 flex flex-col gap-10">
              <h3 className="text-[11px] font-display font-black text-[var(--text-primary)] tracking-[0.3em] uppercase flex items-center gap-3">
                <span className="text-xl">📋</span> Case Profile
              </h3>

              <div className="space-y-8">
                <div className="group">
                  <label className="text-[10px] font-black text-[var(--text-secondary)] uppercase tracking-[0.3em] font-display mb-3 block group-focus-within:text-[var(--accent)] transition-colors opacity-60">Subject Identifier</label>
                  <input
                    type="text"
                    value={patientName}
                    onChange={(e) => setPatientName(e.target.value)}
                    placeholder="e.g. CASE-882-DR"
                    className="input-field"
                  />
                </div>
                <div className="group">
                  <label className="text-[10px] font-black text-[var(--text-secondary)] uppercase tracking-[0.3em] font-display mb-3 block group-focus-within:text-[var(--accent)] transition-colors opacity-60">Subject Age</label>
                  <input
                    type="number"
                    value={age}
                    onChange={(e) => setAge(e.target.value)}
                    placeholder="Years"
                    className="input-field"
                  />
                </div>
                <div className="group">
                  <label className="text-[10px] font-black text-[var(--text-secondary)] uppercase tracking-[0.3em] font-display mb-3 block opacity-60">Eye</label>
                  <select className="input-field" value={eyeSide} onChange={(e) => setEyeSide(e.target.value)}>
                    <option value="unknown">Unknown</option>
                    <option value="left">Left</option>
                    <option value="right">Right</option>
                  </select>
                </div>
                <div className="group">
                  <label className="text-[10px] font-black text-[var(--text-secondary)] uppercase tracking-[0.3em] font-display mb-3 block opacity-60">Voice language</label>
                  <select className="input-field" value={langVoice} onChange={(e) => setLangVoice(e.target.value)}>
                    <option value="en-IN">English (India)</option>
                    <option value="hi-IN">Hindi</option>
                    <option value="ta-IN">Tamil</option>
                  </select>
                </div>
              </div>

              <div className="mt-4 p-6 rounded-2xl bg-[var(--accent-glow)] border border-[var(--accent-border)]">
                <div className="flex items-center gap-3">
                  <div className="w-2 h-2 rounded-full bg-[var(--accent)] animate-pulse shadow-[0_0_8px_var(--accent)]" />
                  <p className="text-[11px] text-[var(--text-primary)] font-medium leading-relaxed italic opacity-80">
                    AI recommendation system is syncing with current patient parameters...
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Priority & Submission */}
        <div className="lg:col-span-12 xl:col-span-4 flex flex-col gap-10">
          <div className="orbital-card p-10 flex flex-col gap-8 h-full">
            <h3 className="text-[11px] font-display font-black text-[var(--text-primary)] tracking-[0.2em] uppercase flex items-center gap-3">
              <span className="text-xl">⚙️</span> Priority Engine
            </h3>

            <div className="space-y-4 flex-1">
              {[
                { id: 'standard', label: 'Standard', desc: 'Refer Moderate+ or if confidence &lt; 60%', icon: '⚡' },
                { id: 'preventative', label: 'Preventative', desc: 'Refer Mild+ (higher Mild recall)', icon: '🛡️' },
              ].map((m) => (
                <button
                  key={m.id}
                  onClick={() => setMode(m.id)}
                  className={`w-full text-left p-6 rounded-2xl border transition-all duration-300 group relative overflow-hidden ${
                    mode === m.id 
                      ? 'bg-[var(--accent-glow)] border-[var(--accent)] shadow-lg' 
                      : 'bg-[var(--surface-soft)] border-[var(--border)] hover:border-[var(--accent)]/20'
                  }`}
                >
                  <div className="flex items-center gap-5 relative z-10">
                    <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-xl transition-all ${
                      mode === m.id ? 'bg-[var(--accent)] text-white shadow-lg' : 'bg-[var(--surface-soft)] text-[var(--text-secondary)]/40'
                    }`}>
                      {m.icon}
                    </div>
                    <div>
                      <p className={`text-[12px] font-bold tracking-tight ${mode === m.id ? 'text-[var(--accent)]' : 'text-[var(--text-secondary)]'}`}>{m.label}</p>
                      <p className="text-[9px] text-[var(--text-secondary)] opacity-40 font-black uppercase tracking-widest mt-1">{m.desc}</p>
                    </div>
                  </div>
                </button>
              ))}
            </div>

            <div className="space-y-4 pt-10 border-t border-[var(--border)]">
              <button
                onClick={startVoiceCommand}
                className={`w-full py-4 rounded-xl border font-display font-black text-[9px] uppercase tracking-[0.3em] transition-all ${
                  listening ? 'bg-red-500/20 border-red-500 text-red-600 animate-pulse' : 'bg-[var(--surface-soft)] border-[var(--border)] text-[var(--text-secondary)] hover:text-[var(--accent)]'
                }`}
              >
                {listening ? 'LISTENING FOR COMMANDS...' : '🎙️ VOX Assistant Uplink'}
              </button>

              <button
                onClick={handleSubmit}
                disabled={loading || !file || backendStatus !== 'online'}
                className="btn-primary w-full py-5 text-[11px] shadow-xl group"
              >
                {loading ? (
                  <div className="flex items-center gap-4">
                    <div className="w-4 h-4 border-2 border-black/20 border-t-black rounded-full animate-spin" />
                    Synchronizing...
                  </div>
                ) : (
                  <span className="group-hover:translate-x-1 transition-transform inline-block font-black">Initiate Clinical Analysis →</span>
                )}
              </button>
              
              <AnimatePresence>
                {error && (
                  <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-[9px] text-center font-black tracking-widest uppercase">
                    ⚠ {error}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

