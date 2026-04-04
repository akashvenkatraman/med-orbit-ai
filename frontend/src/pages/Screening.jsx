import { useState, useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useNavigate } from 'react-router-dom'
import { useResult } from '../context/ResultContext'
import { getApiBase, authHeaders } from '../lib/api'
import { jsPDF } from 'jspdf'

const API = getApiBase()

export default function Screening() {
  const navigate = useNavigate()
  const { setResult } = useResult()
  
  const [patientType, setPatientType] = useState('existing') // 'existing' | 'new'
  const [patients, setPatients] = useState([])
  const [selectedPatient, setSelectedPatient] = useState(null)
  const [name, setName] = useState('')
  const [age, setAge] = useState('')
  const [mode, setMode] = useState('standard')
  const [eyeSide, setEyeSide] = useState('unknown')
  
  const [file, setFile] = useState(null)
  const [preview, setPreview] = useState(null)
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState('')
  const [backendStatus, setBackendStatus] = useState('checking')
  const fileInputRef = useRef()

  useEffect(() => {
    const init = async () => {
      try {
        const [patientsRes, statusRes] = await Promise.all([
          fetch(`${API}/patients`, { headers: authHeaders() }).then(r => r.json()),
          fetch(`${API}/`).then(r => r.ok ? 'online' : 'error')
        ])
        setPatients(patientsRes.patients || [])
        setBackendStatus(statusRes)
      } catch {
        setBackendStatus('offline')
      }
    }
    init()
  }, [])

  const handleFile = (f) => {
    if (!f) return
    setFile(f)
    const reader = new FileReader()
    reader.onload = (ev) => setPreview(ev.target.result)
    reader.readAsDataURL(f)
  }

  const runAnalysis = async () => {
    const finalName = patientType === 'existing' ? selectedPatient?.display_name : name
    const finalAge = patientType === 'existing' ? selectedPatient?.age : age

    if (!file || !finalName) {
      setErr('Patient ID and Retinal Scan are required.')
      return
    }

    setErr('')
    setBusy(true)
    try {
      const fd = new FormData()
      fd.append('file', file)
      fd.append('patient_name', finalName)
      fd.append('age', finalAge || 0)
      fd.append('mode', mode)
      fd.append('eye_side', eyeSide)

      const res = await fetch(`${API}/analyze`, {
        method: 'POST',
        headers: authHeaders(), 
        body: fd
      })

      if (!res.ok) throw new Error('Analysis engine timeout or error.')
      const data = await res.json()
      setResult(data)
      navigate('/results')
    } catch (ex) {
      setErr(ex.message)
    } finally {
      setBusy(false)
    }
  }

  const exportReport = () => {
    const doc = new jsPDF()
    const pName = patientType === 'existing' ? selectedPatient?.display_name : name
    doc.setFont('helvetica', 'bold')
    doc.text('MedOrbit AI - Clinical Intake', 20, 20)
    doc.setFont('helvetica', 'normal')
    doc.text(`Patient: ${pName || 'Anonymous'}`, 20, 30)
    doc.text(`Protocol: ${mode.toUpperCase()} (SOP-01)`, 20, 40)
    doc.text(`Date: ${new Date().toLocaleString()}`, 20, 50)
    doc.save(`intake_${pName || 'subject'}.pdf`)
  }

  return (
    <div className="max-w-6xl mx-auto p-6 lg:p-10 space-y-10 animate-materialize">
      <header className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6 border-b border-[var(--border)] pb-10">
        <div>
          <h1 className="text-4xl font-display font-black text-[var(--text-primary)] uppercase tracking-tighter italic">Patient Screening</h1>
          <p className="text-[var(--text-secondary)] text-sm mt-2 opacity-70 italic font-medium tracking-wide">Enter clinical parameters and initiate retinal diagnostic analysis.</p>
        </div>
        <div className={`px-5 py-2.5 rounded-full border text-[9px] font-display font-black tracking-[0.2em] transition-all bg-[var(--surface-soft)] ${
          backendStatus === 'online' ? 'border-emerald-500/20 text-emerald-600' : 'border-rose-500/20 text-rose-600 shadow-[0_0_10px_rgba(244,63,94,0.1)]'
        }`}>
          STATION_STATUS: {backendStatus.toUpperCase()}
        </div>
      </header>

      <div className="grid lg:grid-cols-12 gap-10">
        {/* Diagnostic Input Panel */}
        <div className="lg:col-span-5 space-y-8">
          <div className="orbital-card p-8 space-y-8 shadow-xl bg-gradient-to-br from-white to-[var(--surface-soft)]/20">
            <div className="flex justify-between items-center bg-[var(--surface-soft)] p-1.5 rounded-2xl border border-[var(--border)]">
              <button 
                onClick={() => setPatientType('existing')}
                className={`flex-1 py-2 py-2.5 rounded-xl text-[10px] font-display font-black uppercase tracking-widest transition-all ${patientType === 'existing' ? 'bg-white text-[var(--color-primary)] shadow-md' : 'text-[var(--text-secondary)] opacity-50'}`}
              >
                Existing Patient
              </button>
              <button 
                onClick={() => setPatientType('new')}
                className={`flex-1 py-2 py-2.5 rounded-xl text-[10px] font-display font-black uppercase tracking-widest transition-all ${patientType === 'new' ? 'bg-white text-[var(--color-primary)] shadow-md' : 'text-[var(--text-secondary)] opacity-50'}`}
              >
                New Patient
              </button>
            </div>

            <AnimatePresence mode="wait">
              {patientType === 'existing' ? (
                <motion.div key="existing" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} className="space-y-2">
                  <label className="text-[9px] font-display font-black text-[var(--text-secondary)] uppercase tracking-widest opacity-60">Identification Lookup</label>
                  <select 
                    className="input-field" 
                    onChange={(e) => setSelectedPatient(patients.find(p => p.id === parseInt(e.target.value)))}
                  >
                    <option value="">Select subject profile</option>
                    {patients.map(p => (
                      <option key={p.id} value={p.id}>{p.display_name} (ID: RET-{p.id.toString().padStart(4, '0')})</option>
                    ))}
                  </select>
                </motion.div>
              ) : (
                <motion.div key="new" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} className="grid grid-cols-4 gap-4">
                  <div className="col-span-3 space-y-2">
                    <label className="text-[9px] font-display font-black text-[var(--text-secondary)] uppercase tracking-widest opacity-60">Full Name</label>
                    <input className="input-field" value={name} onChange={e => setName(e.target.value)} placeholder="e.g. Ramesh Kumar" />
                  </div>
                  <div className="col-span-1 space-y-2">
                    <label className="text-[9px] font-display font-black text-[var(--text-secondary)] uppercase tracking-widest opacity-60">Age</label>
                    <input className="input-field text-center" value={age} onChange={e => setAge(e.target.value)} type="number" placeholder="42" />
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            <div className="grid grid-cols-2 gap-4">
               <div className="space-y-2">
                 <label className="text-[9px] font-display font-black text-[var(--text-secondary)] uppercase tracking-widest opacity-60">Mode</label>
                 <select className="input-field" value={mode} onChange={e => setMode(e.target.value)}>
                   <option value="standard">Standard (SOP-01)</option>
                   <option value="preventative">High-Sensitivity (SOP-02)</option>
                 </select>
               </div>
               <div className="space-y-2">
                 <label className="text-[9px] font-display font-black text-[var(--text-secondary)] uppercase tracking-widest opacity-60">Lateral</label>
                 <select className="input-field" value={eyeSide} onChange={e => setEyeSide(e.target.value)}>
                   <option value="unknown">Unknown</option>
                   <option value="left">Oculus Sinister (Left)</option>
                   <option value="right">Oculus Dexter (Right)</option>
                 </select>
               </div>
            </div>

            <div 
              className={`relative border-2 border-dashed rounded-3xl p-10 text-center transition-all cursor-pointer bg-[var(--surface-soft)]/20 active:scale-[0.98] ${file ? 'border-[var(--color-primary)]' : 'border-[var(--border)] hover:border-[var(--color-primary)]'}`}
              onClick={() => fileInputRef.current.click()}
            >
              <input ref={fileInputRef} type="file" className="hidden" onChange={(e) => handleFile(e.target.files[0])} accept="image/*" />
              <div className="space-y-4">
                <div className="text-4xl text-[var(--color-primary)] opacity-40 group-hover:scale-110 transition-transform">👁️</div>
                <div>
                   <p className="text-xs font-display font-black text-[var(--text-primary)] uppercase tracking-widest">Spectral Intake</p>
                   {file ? (
                     <p className="text-[10px] text-emerald-600 font-bold mt-1 uppercase tracking-tighter italic whitespace-nowrap overflow-hidden text-ellipsis">{file.name}</p>
                   ) : (
                     <p className="text-[10px] text-[var(--text-secondary)] mt-1 opacity-50 uppercase tracking-tighter">Click or drag fundus scan</p>
                   )}
                </div>
              </div>
            </div>

            <div className="pt-4 space-y-4">
              <button 
                onClick={runAnalysis}
                disabled={busy || !file || backendStatus !== 'online'}
                className="btn-primary w-full py-5 rounded-2xl flex items-center justify-center gap-4 text-xs font-display font-black uppercase tracking-widest italic shadow-xl shadow-indigo-500/20 disabled:grayscale disabled:opacity-50"
              >
                {busy ? (
                   <span className="flex items-center gap-3 animate-pulse">
                     <div className="w-3 h-3 border-2 border-white/20 border-t-white rounded-full animate-spin" />
                     ENGINE_CRUNCHING...
                   </span>
                ) : (
                   <>INITIATE_DIAGNOSTIC_ANALYSIS <span className="text-lg">→</span></>
                )}
              </button>
              
              {err && (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-600 text-[10px] font-bold text-center uppercase">
                  ⚠ Error: {err}
                </motion.div>
              )}
            </div>
          </div>
        </div>

        {/* Diagnostic Preview Panel */}
        <div className="lg:col-span-7 flex flex-col gap-10">
           <div className="orbital-card p-10 flex-1 flex flex-col items-center justify-center relative overflow-hidden bg-[var(--surface-soft)]/5 min-h-[500px]">
              <div className="absolute inset-0 opacity-[0.03] pointer-events-none bg-[radial-gradient(circle,var(--color-primary)_1px,transparent_1px)] bg-[size:16px_16px]" />
              
              <AnimatePresence mode="wait">
                {preview ? (
                  <motion.div key="preview" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="w-full flex flex-col items-center gap-8">
                     <div className="relative group p-4 bg-white rounded-[40px] shadow-2xl border border-[var(--border)]">
                        <img src={preview} className="max-w-full max-h-[400px] rounded-[32px] object-contain transition-transform group-hover:scale-[1.02]" alt="Scan Preview" />
                        <div className="absolute inset-x-8 -bottom-4 bg-white shadow-lg border border-[var(--border)] px-6 py-2 rounded-full text-center">
                           <p className="text-[10px] font-display font-black text-[var(--accent)] uppercase tracking-widest italic">Subject Ready for Analysis</p>
                        </div>
                     </div>
                  </motion.div>
                ) : (
                  <motion.div key="empty" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center space-y-8 opacity-20">
                     <div className="text-9xl mb-8 filter grayscale">👁️</div>
                     <div>
                       <h3 className="text-2xl font-display font-black text-[var(--text-primary)] uppercase tracking-tighter">Analysis Terminal</h3>
                       <p className="text-xs italic tracking-widest mt-2 uppercase">Waiting for spectral imaging stream</p>
                     </div>
                  </motion.div>
                )}
              </AnimatePresence>

              <div className="absolute top-8 right-10 flex gap-4">
                 <button onClick={exportReport} className="flex items-center gap-3 text-[10px] font-display font-black text-[var(--text-secondary)] hover:text-[var(--color-primary)] transition-all uppercase tracking-widest bg-white/50 backdrop-blur-md px-5 py-2.5 rounded-xl border border-[var(--border)]">
                   🖨️ Clinical PDF
                 </button>
                 <button onClick={() => { setFile(null); setPreview(null); setName(''); setAge(''); setSelectedPatient(null); }} className="flex items-center gap-3 text-[10px] font-display font-black text-[var(--text-secondary)] hover:text-[var(--color-primary)] transition-all uppercase tracking-widest bg-white/50 backdrop-blur-md px-5 py-2.5 rounded-xl border border-[var(--border)]">
                   ➕ New Batch
                 </button>
              </div>
           </div>
        </div>
      </div>
    </div>
  )
}
