import { useEffect, useState, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { getApiBase, authHeaders } from '../lib/api'

export default function AlertDock() {
  const [alerts, setAlerts] = useState([])
  const prev = useRef(new Set())
  const boot = useRef(true)

  const load = async () => {
    try {
      const res = await fetch(`${getApiBase()}/alerts`, { headers: authHeaders() })
      if (!res.ok) return
      const data = await res.json()
      const list = data.alerts || []
      if (boot.current) {
        list.forEach((a) => prev.current.add(a.id))
        boot.current = false
      } else {
        for (const a of list) {
          if (!prev.current.has(a.id)) {
            prev.current.add(a.id)
            try {
              const ctx = new (window.AudioContext || window.webkitAudioContext)()
              const o = ctx.createOscillator()
              const g = ctx.createGain()
              o.connect(g)
              g.connect(ctx.destination)
              o.frequency.value = 880
              g.gain.value = 0.04
              o.start()
              setTimeout(() => o.stop(), 120)
            } catch {
              /* ignore */
            }
          }
        }
      }
      setAlerts(list)
    } catch {
      /* offline */
    }
  }

  useEffect(() => {
    load()
    const t = setInterval(load, 12000)
    return () => clearInterval(t)
  }, [])

  const ack = async (id) => {
    await fetch(`${getApiBase()}/alerts/${id}/ack`, { method: 'POST', headers: authHeaders() })
    load()
  }

  return (
    <div className="fixed top-24 right-6 z-[60] w-80 max-h-[50vh] overflow-y-auto space-y-2 pointer-events-auto">
      <AnimatePresence>
        {alerts.map((a) => (
          <motion.div
            key={a.id}
            initial={{ opacity: 0, x: 40 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0 }}
            className="rounded-2xl border border-red-500/40 bg-red-50/95 backdrop-blur-md p-4 shadow-xl"
          >
            <p className="text-[9px] font-display font-black uppercase tracking-widest text-red-700">Critical alert</p>
            <p className="text-xs text-red-900 mt-2 leading-snug">{a.message}</p>
            <button type="button" onClick={() => ack(a.id)} className="mt-3 text-[9px] font-black uppercase text-red-700 underline">
              Acknowledge
            </button>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  )
}
