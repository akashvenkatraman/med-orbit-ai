import { motion } from 'framer-motion'

export default function ComparisonTable({ result }) {
  const classIdx = result?.class || 0
  const conf =
    result?.confidence_raw ??
    (result?.probability > 1 ? (result?.probability || 0) / 100 : result?.probability) ??
    1

  const standardTriage =
    classIdx >= 2 || conf < 0.6 ? 'Referral Protocol' : 'Clinical Stability'
  const prevTriage = classIdx >= 1 ? 'Referral Protocol' : 'Clinical Stability'

  const rows = [
    { mode: 'STANDARD', threshold: 'MODERATE+ OR CONF<60%', triage: standardTriage, icon: '📋' },
    { mode: 'PREVENTATIVE', threshold: 'MILD+', triage: prevTriage, icon: '🔬' },
  ]

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.1 }}
      className="orbital-card p-10 bg-[var(--surface-base)]"
    >
      <div className="flex items-center justify-between mb-8">
        <div>
          <p className="text-[10px] font-display font-black text-[var(--accent)] uppercase tracking-[0.3em] mb-1 opacity-60">Clinical Protocol Assessment</p>
          <p className="text-[var(--text-primary)] font-display font-black text-[14px] tracking-tight uppercase italic underline decoration-[var(--accent)] decoration-2 underline-offset-8">Comparative Threshold Analysis</p>
        </div>
        <div className="w-10 h-10 rounded-xl border border-[var(--border)] flex items-center justify-center bg-[var(--surface-soft)]">
            <div className="w-1.5 h-1.5 bg-[var(--accent)] rounded-full animate-pulse shadow-[0_0_8px_var(--accent)]" />
        </div>
      </div>

      <div className="overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface-soft)]/50">
        <table className="w-full text-left text-[12px]">
          <thead>
            <tr className="border-b border-[var(--border)] text-[var(--text-secondary)] uppercase font-display bg-[var(--surface-soft)]">
              <th className="px-6 py-4 font-black tracking-widest text-[9px]">Reference Protocol</th>
              <th className="px-6 py-4 font-black tracking-widest text-[9px]">Sensitivity Level</th>
              <th className="px-6 py-4 font-black tracking-widest text-right text-[9px]">Assessment</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--border)] font-body">
            {rows.map((row, i) => {
              const isRefer = row.triage === 'Referral Protocol'
              return (
                <tr key={i} className="group hover:bg-[var(--surface-soft)] transition-colors">
                  <td className="px-6 py-5 font-display font-bold text-[var(--text-primary)] tracking-tight">
                    <span className="mr-3 opacity-60 grayscale">{row.icon}</span> {row.mode}
                  </td>
                  <td className="px-6 py-5 text-[var(--text-secondary)] font-medium italic text-[11px] font-display">{row.threshold}</td>
                  <td className="px-6 py-5 text-right">
                    <span className={`px-3 py-1 rounded-full text-[9px] font-display font-black uppercase tracking-widest bg-[var(--surface-soft)] border border-[var(--border)] ${
                      isRefer ? 'text-amber-600 border-amber-600/30' : 'text-emerald-600 border-emerald-600/30'
                    }`}>
                      {isRefer ? '🩺 REFER' : '✅ STABLE'}
                    </span>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>

      <p className="text-[10px] text-[var(--text-secondary)] mt-6 font-display italic font-medium leading-relaxed uppercase tracking-widest opacity-40">
        METRICS: GRADE {classIdx} // SEVERITY: {(result?.severity || 'N/A').toUpperCase()} // ORBITAL SYNC ACTIVE.
      </p>
    </motion.div>
  )
}
