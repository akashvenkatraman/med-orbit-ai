import { useState } from 'react'
import { motion } from 'framer-motion'
import { useAuth } from '../context/AuthContext'
import { getApiBase, authHeaders } from '../lib/api'

const API = getApiBase()

export default function SettingsPage() {
  const { token } = useAuth()
  const [oldPass, setOldPass] = useState('')
  const [newPass, setNewPass] = useState('')
  const [confirmPass, setConfirmPass] = useState('')
  const [busy, setBusy] = useState(false)
  const [msg, setMsg] = useState({ text: '', type: '' })

  const handleChangePassword = async (e) => {
    e.preventDefault()
    if (newPass !== confirmPass) {
      setMsg({ text: 'New passwords do not match.', type: 'error' })
      return
    }
    setBusy(true)
    setMsg({ text: '', type: '' })
    try {
      const res = await fetch(`${API}/settings/password`, {
        method: 'POST',
        headers: authHeaders({ 'Content-Type': 'application/json' }),
        body: JSON.stringify({ new_password: newPass })
      }).then(r => r.json())

      if (res.success) {
        setMsg({ text: 'Password changed successfully.', type: 'success' })
        setOldPass('')
        setNewPass('')
        setConfirmPass('')
      } else {
        throw new Error('Update failed')
      }
    } catch (err) {
      setMsg({ text: err.message || 'Error updating password.', type: 'error' })
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="p-6 lg:p-10 max-w-2xl animate-materialize">
      <header className="mb-8">
        <h1 className="text-3xl font-display font-black text-[var(--text-primary)] uppercase tracking-tight">Account Security</h1>
        <p className="text-[var(--text-secondary)] text-sm mt-1">Manage your access credentials and clinical security settings.</p>
      </header>

      <motion.div className="orbital-card space-y-8">
        <div className="pb-6 border-b border-[var(--border)]">
           <h3 className="text-sm font-display font-bold text-[var(--text-primary)] uppercase tracking-widest">Two-Factor Authentication</h3>
           <p className="text-xs text-[var(--text-secondary)] mt-1 opacity-60 italic">Clinical security policy: SMS verification is enforced for high-priority triage.</p>
        </div>

        <form onSubmit={handleChangePassword} className="space-y-6">
          <h3 className="text-sm font-display font-bold text-[var(--text-primary)] uppercase tracking-widest">Change Password</h3>
          
          <div className="grid grid-cols-1 gap-5">
            <div>
              <label className="text-[9px] font-display uppercase tracking-widest text-[var(--text-secondary)]">Current Password</label>
              <input 
                className="input-field mt-1" 
                type="password"
                value={oldPass}
                onChange={(e) => setOldPass(e.target.value)}
                placeholder="••••••••"
                required
              />
            </div>
            <div>
              <label className="text-[9px] font-display uppercase tracking-widest text-[var(--text-secondary)]">New Password</label>
              <input 
                className="input-field mt-1" 
                type="password"
                value={newPass}
                onChange={(e) => setNewPass(e.target.value)}
                placeholder="Min 8 characters"
                required
              />
            </div>
            <div>
              <label className="text-[9px] font-display uppercase tracking-widest text-[var(--text-secondary)]">Confirm New Password</label>
              <input 
                className="input-field mt-1" 
                type="password"
                value={confirmPass}
                onChange={(e) => setConfirmPass(e.target.value)}
                placeholder="••••••••"
                required
              />
            </div>
          </div>

          {msg.text && (
            <p className={`text-xs font-bold font-display uppercase tracking-tighter ${msg.type === 'success' ? 'text-emerald-500' : 'text-rose-500'}`}>
              {msg.text}
            </p>
          )}

          <div className="pt-4 flex justify-end">
            <motion.button
              type="submit"
              disabled={busy}
              whileHover={{ y: -2 }}
              whileTap={{ scale: 0.98 }}
              className="btn-primary"
            >
              {busy ? 'Updating…' : 'Update Security Credentials'}
            </motion.button>
          </div>
        </form>
      </motion.div>
    </div>
  )
}
