import { motion } from 'framer-motion'

const GUIDANCE = {
  'No DR': {
    icon: '✅',
    color: 'emerald',
    tips: [
      'Maintain annual clinical eye examinations.',
      'Monitor glucose & blood pressure regularly.',
      'Optimal diet: focused on leafy greens.',
      'Daily activity: 30 minutes recommended.',
    ],
    alert: null,
  },
  Mild: {
    icon: '🟡',
    color: 'amber',
    tips: [
      'Implement 20-20-20 ocular rest cycle.',
      'Reduce refined carbohydrates and sugars.',
      'Target HbA1c level: < 7.0%.',
      'Schedule clinical follow-up in 6 months.',
    ],
    alert: null,
  },
  Moderate: {
    icon: '🟠',
    color: 'amber',
    tips: [
      'Specialist consultation: 1-2 month window.',
      'Strict glycemic control: HbA1c < 6.5%.',
      'BP Target: < 130/80 mmHg.',
      'Smoking cessation highly recommended.',
    ],
    alert: 'Recommended: Fundus Fluorescein Angiography.',
  },
  Severe: {
    icon: '🔴',
    color: 'red',
    tips: [
      'Urgent specialist consultation required.',
      'Avoid strenuous physical activity.',
      'Photocoagulation procedure assessment.',
      'Critical BP & Glucose management.',
    ],
    alert: '⚠️ Clinical Note: Urgent Specialist Referral Required.',
  },
  'Proliferative DR': {
    icon: '🚨',
    color: 'red',
    tips: [
      'Immediate vitreoretinal intervention.',
      'Anti-VEGF or surgical bypass assessment.',
      'High priority clinical intervention.',
      'Review all historical diagnostic logs.',
    ],
    alert: '⛔ Critical: Significant Visual Risk Detected.',
  },
}

const colorMap = {
  emerald: 'border-emerald-200 bg-emerald-50 text-emerald-700',
  amber: 'border-amber-200 bg-amber-50 text-amber-700',
  red: 'border-red-200 bg-red-50 text-red-700',
}

export default function GuidancePanel({ severity }) {
  const g = GUIDANCE[severity] || GUIDANCE['No DR']
  const cls = colorMap[g?.color] || colorMap.emerald

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.15 }}
      className={`orbital-card p-10 border-2 transition-all ${cls} relative overflow-hidden`}
    >
      <div className="flex items-center gap-6 mb-8 relative z-10">
        <span className="text-3xl filter grayscale-[0.2]">{g.icon}</span>
        <div>
          <p className="text-[10px] font-display font-black uppercase tracking-[0.3em] opacity-60">Clinical Guidance</p>
          <p className="font-display font-bold text-[var(--text-primary)] text-[14px] tracking-tight mt-1 uppercase leading-tight italic">{severity} // Protocol</p>
        </div>
      </div>

      {g.alert && (
        <div className={`mb-8 p-5 rounded-2xl text-[11px] font-display font-bold tracking-tight border border-current bg-[var(--surface-soft)]/20 animate-pulse relative z-10 uppercase`}>
          {g.alert}
        </div>
      )}

      <ul className="space-y-5 relative z-10">
        {g.tips.map((tip, i) => (
          <li key={i} className="flex items-start gap-4 text-[12px] font-medium tracking-tight">
            <span className="text-[var(--accent)] font-display font-black opacity-60 shrink-0 select-none">▶</span>
            <span className="text-[var(--text-primary)] leading-relaxed italic opacity-90">{tip}</span>
          </li>
        ))}
      </ul>
      
      <div className="mt-10 pt-8 border-t border-white/10 relative z-10 opacity-30">
        <p className="text-[9px] font-display font-black tracking-widest uppercase">Protocol ID: CLIN-DIAG-{severity?.toUpperCase()}</p>
      </div>

      <div className="absolute top-0 right-0 p-4 opacity-5 pointer-events-none">
         <div className="text-8xl font-display font-black italic">!</div>
      </div>
    </motion.div>
  )
}
