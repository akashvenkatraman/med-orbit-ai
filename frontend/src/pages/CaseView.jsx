import { useState, useEffect, useCallback } from 'react';
import { useParams, NavLink } from 'react-router-dom';
import { motion } from 'framer-motion';
import { authHeaders, getApiBase } from '../lib/api';

const API = getApiBase();

function b64Src(b64) {
  if (!b64) return null;
  if (b64.startsWith('data:')) return b64;
  return `data:image/jpeg;base64,${b64}`;
}

export default function CaseView() {
  const { id } = useParams();
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState('');
  const [doctorOverride, setDoctorOverride] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    setErr('');
    try {
      const res = await fetch(`${API}/get-results/${id}`, { headers: authHeaders() });
      if (!res.ok) throw new Error('Report not found');
      const data = await res.json();
      setReport(data.report || null);
      setDoctorOverride(null);
    } catch (e) {
      setErr(e.message || 'Failed to load case');
      setReport(null);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    load();
  }, [load]);

  if (loading) {
    return (
      <div className="text-center p-20 animate-pulse text-[var(--accent)] font-display tracking-widest uppercase">
        Loading screening report…
      </div>
    );
  }

  if (err || !report) {
    return (
      <div className="orbital-card p-12 text-center space-y-4">
        <p className="text-[var(--danger)] font-display uppercase tracking-widest text-sm">{err || 'No data'}</p>
        <NavLink to="/queue" className="btn-primary inline-block text-xs">
          Back to queue
        </NavLink>
      </div>
    );
  }

  const triage = doctorOverride || report.triage_decision || report.triage || '—';
  const heatmap = b64Src(report.heatmap_b64);
  const lesion = b64Src(report.lesion_map_b64);
  const img = report.storage_url;

  return (
    <div className="space-y-10 pb-20">
      <header className="flex flex-wrap justify-between items-start gap-6 border-b border-[var(--border)] pb-8">
        <div>
          <p className="text-[10px] font-display font-black text-[var(--accent)] uppercase tracking-[0.4em] mb-2">
            Report #{id} · Screening support – non-diagnostic
          </p>
          <h1 className="text-3xl font-display font-bold text-[var(--text-primary)] tracking-tight uppercase italic">
            {report.patient_name || 'Patient'}
          </h1>
          <p className="text-[11px] text-[var(--text-secondary)] mt-2 font-mono">
            {report.severity_label || 'Severity —'} · class {report.class_idx ?? '—'} · triage:{' '}
            <span className="text-[var(--text-primary)] font-bold">{triage}</span>
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <span className="text-[9px] uppercase font-black text-[var(--text-secondary)] self-center mr-2">Doctor override</span>
          <button
            type="button"
            className="px-3 py-2 rounded-lg text-[10px] font-black uppercase bg-emerald-600 text-white"
            onClick={() => setDoctorOverride('MONITOR')}
          >
            Monitor
          </button>
          <button
            type="button"
            className="px-3 py-2 rounded-lg text-[10px] font-black uppercase bg-amber-600 text-white"
            onClick={() => setDoctorOverride('REFER')}
          >
            Refer
          </button>
          <button type="button" className="btn-secondary text-[10px]" onClick={() => setDoctorOverride(null)}>
            Clear override
          </button>
        </div>
      </header>

      <div className="grid lg:grid-cols-2 gap-8">
        <motion.section layout className="orbital-card p-6 space-y-4">
          <h3 className="text-[10px] font-display font-black uppercase tracking-[0.3em]">Fundus</h3>
          {img ? (
            <img src={img} alt="Fundus" className="w-full rounded-xl border border-[var(--border)]" />
          ) : (
            <p className="text-[11px] text-[var(--text-secondary)]">No stored image URL (camp/offline capture).</p>
          )}
        </motion.section>

        <motion.section layout className="space-y-6">
          <div className="orbital-card p-6">
            <h3 className="text-[10px] font-display font-black uppercase tracking-[0.3em] mb-4">Grad-CAM</h3>
            {heatmap ? (
              <img src={heatmap} alt="Grad-CAM" className="w-full rounded-xl border border-[var(--border)]" />
            ) : (
              <p className="text-[11px] text-[var(--text-secondary)]">Heatmap not available.</p>
            )}
          </div>
          <div className="orbital-card p-6">
            <h3 className="text-[10px] font-display font-black uppercase tracking-[0.3em] mb-4">Lesion highlight</h3>
            {lesion ? (
              <img src={lesion} alt="Lesion map" className="w-full rounded-xl border border-[var(--border)]" />
            ) : (
              <p className="text-[11px] text-[var(--text-secondary)]">Lesion map not available.</p>
            )}
          </div>
        </motion.section>
      </div>

      <div className="orbital-card p-8 flex flex-wrap justify-between gap-4 items-center">
        <div>
          <p className="text-[9px] uppercase font-black text-[var(--text-secondary)] tracking-widest">Confidence</p>
          <p className="text-xl font-mono text-[var(--text-primary)]">
            {report.confidence != null ? `${(Number(report.confidence) * 100).toFixed(1)}%` : '—'}
          </p>
        </div>
        <div>
          <p className="text-[9px] uppercase font-black text-[var(--text-secondary)] tracking-widest">Risk score</p>
          <p className="text-xl font-mono text-[var(--text-primary)]">
            {report.risk_score != null ? `${(Number(report.risk_score) * 100).toFixed(1)}%` : '—'}
          </p>
        </div>
        <div>
          <p className="text-[9px] uppercase font-black text-[var(--text-secondary)] tracking-widest">Eye</p>
          <p className="text-sm font-bold uppercase">{report.eye_side || '—'}</p>
        </div>
        <NavLink to="/queue" className="btn-primary text-[10px] py-3 px-6">
          ← Queue
        </NavLink>
      </div>
    </div>
  );
}
