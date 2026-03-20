import { motion } from 'framer-motion';
import VoiceButton from './VoiceButton';

export default function AIResponseCard({ result }) {
  if (!result) return null;

  const {
    classification,
    confidence,
    reasoning_chain = [],
    urgency,
    urgency_color = 'green',
    next_steps = [],
    full_response
  } = result;

  const getUrgencyStyles = (color) => {
    switch (color) {
      case 'red': return 'bg-red-500/20 text-red-400 border-red-500/30';
      case 'yellow': return 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30';
      default: return 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30';
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="orbital-card border-l-8 border-l-[var(--accent)] space-y-6 overflow-hidden relative shadow-lg"
    >
      {/* Background Glow */}
      <div className="absolute top-0 right-0 w-48 h-48 bg-[var(--accent)] opacity-[0.03] blur-[80px] rounded-full -mr-24 -mt-24" />

      <header className="flex justify-between items-start border-b border-[var(--border)] pb-4">
        <div className="flex gap-4 items-start">
          <div>
            <p className="text-[10px] font-display font-black text-[var(--text-secondary)] uppercase tracking-[0.2em] mb-1">AI Classification</p>
            <h3 className="text-xl font-display font-bold text-[var(--text-primary)] tracking-tight">{classification}</h3>
          </div>
          <VoiceButton result={result} />
        </div>
        <div className={`badge ${getUrgencyStyles(urgency_color)} border uppercase`}>
          <span className="w-1.5 h-1.5 rounded-full bg-current animate-pulse" />
          {urgency}
        </div>
      </header>

      <div className="space-y-4">
        <div>
          <div className="flex justify-between text-[10px] font-display font-black text-[var(--text-secondary)] uppercase tracking-widest mb-2">
            <span>Confidence Index</span>
            <span>{confidence}%</span>
          </div>
          <div className="h-2 w-full bg-[var(--surface-soft)] rounded-full overflow-hidden border border-[var(--border)]">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${confidence}%` }}
              className="h-full bg-[var(--accent)] shadow-[0_0_8px_var(--accent-glow)]"
            />
          </div>
        </div>

        <div className="space-y-3">
          <p className="text-[10px] font-display font-black text-[var(--text-secondary)] uppercase tracking-[0.2em] opacity-60">Reasoning Chain</p>
          <div className="space-y-5 relative pl-5 border-l-2 border-[var(--border)]">
            {reasoning_chain.map((step, i) => (
              <div key={i} className="relative group">
                <div className="absolute -left-[26px] top-2 w-3 h-3 rounded-full bg-[var(--accent)] border-2 border-[var(--deep)] shadow-sm z-10" />
                <p className="text-[13.5px] text-[var(--text-primary)] font-medium leading-relaxed group-hover:text-[var(--accent)] transition-colors">
                  {step}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-6 pt-6 border-t border-[var(--border)]">
        <div>
          <p className="text-[10px] font-display font-black text-[var(--text-secondary)] uppercase tracking-[0.2em] mb-3">Suggested Next Steps</p>
          <ul className="space-y-3">
            {next_steps.map((step, i) => (
              <li key={i} className="flex items-center gap-3 text-[12.5px] text-[var(--text-primary)] font-semibold">
                <span className="text-[var(--accent)] font-black">0{i+1}.</span>
                {step}
              </li>
            ))}
          </ul>
        </div>
        <div className="p-5 rounded-xl bg-[var(--surface-soft)] border border-[var(--border)]">
          <p className="text-[10px] font-display font-black text-[var(--text-secondary)] uppercase tracking-[0.2em] mb-2 opacity-60">Assistant Note</p>
          <p className="text-[11.5px] font-medium leading-relaxed italic text-[var(--text-secondary)]">
            {full_response 
              ? `"${full_response.slice(0, 200)}${full_response.length > 200 ? '...' : ''}"`
              : '"No additional clinical notes recorded. Neural mapping and triage criteria suggest immediate adherence to the protocols listed above."'}
          </p>
        </div>
      </div>
    </motion.div>
  );
}
