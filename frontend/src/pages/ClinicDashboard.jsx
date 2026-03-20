import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

const data = [
  { name: 'Mon', appointments: 12, triage: 45 },
  { name: 'Tue', appointments: 18, triage: 62 },
  { name: 'Wed', appointments: 15, triage: 55 },
  { name: 'Thu', appointments: 22, triage: 78 },
  { name: 'Fri', appointments: 30, triage: 90 },
  { name: 'Sat', appointments: 10, triage: 30 },
  { name: 'Sun', appointments: 5, triage: 15 },
];

const PIE_DATA = [
  { name: 'Routine', value: 40, color: '#10b981' },
  { name: 'Elevated', value: 35, color: '#f59e0b' },
  { name: 'Critical', value: 25, color: '#ef4444' },
];

export default function ClinicDashboard() {
  return (
    <div className="space-y-12 animate-materialize">
      <header className="flex justify-between items-end border-b border-[var(--border)] pb-8">
        <div>
          <p className="text-[10px] font-display font-black text-[var(--accent)] uppercase tracking-[0.4em] mb-2">Ops Analytics</p>
          <h1 className="text-4xl font-display font-bold text-[var(--text-primary)] tracking-tighter uppercase italic">Station Overview</h1>
          <p className="text-[var(--text-secondary)] mt-1 opacity-80 italic font-body">Orbital throughput and clinical telemetry monitoring.</p>
        </div>
        <div className="flex gap-4">
          <div className="bg-[var(--surface-soft)] border border-[var(--border)] rounded-2xl px-6 py-3">
            <p className="text-[9px] uppercase tracking-widest opacity-60 mb-1">Status</p>
            <p className="text-[var(--success)] font-bold text-[12px] flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-current animate-pulse" />
              Optimal
            </p>
          </div>
        </div>
      </header>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        {[
          { label: 'Active Queue', value: '14', unit: 'patients', change: '+2' },
          { label: 'Avg Triage Time', value: '4.2', unit: 'mins', change: '-0.8' },
          { label: 'Daily Capacity', value: '78', unit: '%', change: '+5' },
          { label: 'AI Confidence', value: '92', unit: '%', change: 'Stable' },
        ].map((kpi, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="orbital-card p-6"
          >
            <p className="text-[10px] uppercase tracking-widest opacity-50 mb-4">{kpi.label}</p>
            <div className="flex items-baseline gap-2">
              <h4 className="text-2xl font-display font-bold text-[var(--text-primary)] tracking-tighter">{kpi.value}</h4>
              <span className="text-[10px] text-[var(--text-secondary)] uppercase tracking-widest">{kpi.unit}</span>
            </div>
            <div className="mt-4 pt-4 border-t border-[var(--border)] flex justify-between items-center">
              <span className={`text-[9px] font-bold ${kpi.change.startsWith('+') ? 'text-[var(--success)]' : kpi.change.startsWith('-') ? 'text-[var(--danger)]' : 'text-[var(--text-secondary)]/40'}`}>
                {kpi.change} vs prev. cycle
              </span>
            </div>
          </motion.div>
        ))}
      </div>

      <div className="grid lg:grid-cols-12 gap-8">
        {/* Main Chart */}
        <div className="lg:col-span-8 orbital-card p-10 space-y-8">
          <div className="flex justify-between items-center">
            <h3 className="text-[11px] font-display font-black text-[var(--text-primary)] uppercase tracking-[0.3em]">Temporal Throughput</h3>
            <div className="flex gap-2">
              <div className="w-2 h-2 rounded-full bg-[var(--accent)]" />
              <span className="text-[9px] text-[var(--accent)] font-bold uppercase tracking-widest">Live Monitoring Active</span>
            </div>
          </div>
          
          <div className="h-[350px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data}>
                <defs>
                  <linearGradient id="colorAcc" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="var(--accent)" stopOpacity={0.2}/>
                    <stop offset="95%" stopColor="var(--accent)" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,0,0,0.05)" vertical={false} />
                <XAxis 
                  dataKey="name" 
                  stroke="rgba(0,0,0,0.3)" 
                  fontSize={10} 
                  tickLine={false} 
                  axisLine={false} 
                  dy={10}
                />
                <YAxis 
                  stroke="rgba(0,0,0,0.3)" 
                  fontSize={10} 
                  tickLine={false} 
                  axisLine={false}
                />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#fff', border: '1px solid var(--border)', borderRadius: '12px', fontSize: '10px', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)' }}
                  itemStyle={{ color: 'var(--accent)' }}
                />
                <Area type="monotone" dataKey="appointments" stroke="var(--accent)" fillOpacity={1} fill="url(#colorAcc)" strokeWidth={3} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Distribution Chart */}
        <div className="lg:col-span-4 orbital-card p-10 space-y-8">
          <h3 className="text-[11px] font-display font-black text-[var(--text-primary)] uppercase tracking-[0.3em]">Triage Distribution</h3>
          <div className="h-[250px] flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={PIE_DATA}
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={8}
                  dataKey="value"
                  stroke="none"
                >
                  {PIE_DATA.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="space-y-3">
            {PIE_DATA.map((item, i) => (
              <div key={i} className="flex justify-between items-center">
                <div className="flex items-center gap-3">
                  <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: item.color }} />
                  <span className="text-[10px] text-[var(--text-secondary)] uppercase tracking-widest font-medium">{item.name}</span>
                </div>
                <span className="text-[11px] font-bold text-[var(--text-primary)]">{item.value}%</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
