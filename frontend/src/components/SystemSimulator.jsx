import React from 'react';
import { ShieldAlert, AlertCircle, RefreshCw, Cpu, Database, Flame, Zap, Play, Network, Bot, User, FlaskConical } from 'lucide-react';

const SCENARIOS = [
  {
    id: 1, key: 'cpu', label: 'CPU Overload Crash',
    desc: 'Prediction Agent + Timeline Engine + Optimizer',
    color: '#00f0ff', colorRgb: '0,240,255',
  },
  {
    id: 2, key: 'port_scan', label: 'Port Scan Attack',
    desc: 'Defense Agent + IsolationForest + Firewall',
    color: '#ff0055', colorRgb: '255,0,85',
  },
  {
    id: 3, key: 'memory', label: 'Memory Leak Risk',
    desc: 'Timeline Sim + Strategy + Learning Feedback',
    color: '#ffaa00', colorRgb: '255,170,0',
  },
  {
    id: 4, key: 'database_crash', label: 'Database Crash',
    desc: 'SQL pool deadlock + NPU Agent + DB daemon reset',
    color: '#f97316', colorRgb: '249,115,22',
  },
  {
    id: 5, key: 'network_failure', label: 'Network Failure',
    desc: 'Socket pool collapse + routing flush + session clear',
    color: '#818cf8', colorRgb: '129,140,248',
  },
  {
    id: 6, key: 'ransomware', label: 'Ransomware Behavior',
    desc: 'Defense breach + process kill + port isolation',
    color: '#f43f5e', colorRgb: '244,63,94',
  },
];

const TOGGLES = [
  { key: 'cpu',              stateKey: 'cpu_stress',        label: 'CPU Stress',   icon: Cpu,         color: '#ff0055' },
  { key: 'memory',           stateKey: 'memory_stress',     label: 'RAM Leak',     icon: Database,    color: '#ffaa00' },
  { key: 'ransomware',       stateKey: 'ransomware_attack', label: 'Ransomware',   icon: ShieldAlert, color: '#f43f5e' },
  { key: 'port_scan',        stateKey: 'port_scan',         label: 'Port Scan',    icon: Zap,         color: '#9437ff' },
  { key: 'database_crash',   stateKey: 'database_crash',    label: 'DB Crash',     icon: AlertCircle, color: '#f97316' },
  { key: 'network_failure',  stateKey: 'network_failure',   label: 'Net Failure',  icon: Network,     color: '#818cf8' },
];

export default function SystemSimulator({
  state = {},
  onSimulate = () => {},
  onReset = () => {},
  autonomousMode = false,
  onToggleAutonomous = () => {},
}) {
  const runScenario = (key) => {
    onReset();
    setTimeout(() => onSimulate(key, true), 200);
  };

  return (
    <div
      className="rounded-2xl overflow-hidden"
      style={{ background: 'rgba(6,8,20,0.8)', border: '1px solid rgba(255,255,255,0.06)', backdropFilter: 'blur(20px)' }}
    >
      {/* ── Header ── */}
      <div className="flex items-center justify-between px-4 py-3" style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
        <div className="flex items-center gap-2">
          <div
            className="w-7 h-7 rounded-lg flex items-center justify-center"
            style={{ background: 'rgba(249,115,22,0.12)', border: '1px solid rgba(249,115,22,0.25)' }}
          >
            <FlaskConical className="w-3.5 h-3.5" style={{ color: '#fb923c' }} />
          </div>
          <div>
            <p className="text-[9px] font-black uppercase tracking-[0.18em] text-gray-400 font-mono leading-none">Anomaly Injector</p>
            <p className="text-[8px] text-gray-600 font-mono mt-0.5">Hackathon Demo Scenarios</p>
          </div>
        </div>

        {/* Controls */}
        <div className="flex items-center gap-2">
          <button
            onClick={onToggleAutonomous}
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg font-mono text-[9px] font-black uppercase tracking-wider transition-all"
            style={autonomousMode ? {
              background: 'rgba(148,55,255,0.15)',
              border: '1px solid rgba(148,55,255,0.4)',
              color: '#c084fc',
              boxShadow: '0 0 12px rgba(148,55,255,0.2)',
            } : {
              background: 'rgba(255,255,255,0.03)',
              border: '1px solid rgba(255,255,255,0.08)',
              color: '#6b7280',
            }}
          >
            {autonomousMode ? <Bot className="w-3 h-3" /> : <User className="w-3 h-3" />}
            {autonomousMode ? 'AUTO' : 'MANUAL'}
          </button>

          <button
            onClick={onReset}
            className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg font-mono text-[9px] font-bold uppercase tracking-wider transition-all hover:scale-105"
            style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.07)', color: '#6b7280' }}
          >
            <RefreshCw className="w-3 h-3" />
            Reset
          </button>
        </div>
      </div>

      {/* ── Autonomous banner ── */}
      {autonomousMode && (
        <div className="mx-4 mt-3 px-3 py-2 rounded-xl flex items-center gap-2 text-[9px] font-mono" style={{ background: 'rgba(148,55,255,0.08)', border: '1px solid rgba(148,55,255,0.2)', color: '#c084fc' }}>
          <Bot className="w-3.5 h-3.5 flex-shrink-0" />
          <span><strong>AUTONOMOUS MODE</strong> — AI Chief Architect auto-executes remediations.</span>
        </div>
      )}

      {/* ── Scenario cards ── */}
      <div className="p-4">
        <div className="flex items-center gap-2 mb-3">
          <Play className="w-3 h-3" style={{ color: 'rgba(255,255,255,0.3)' }} />
          <span className="text-[8px] font-black uppercase tracking-[0.18em] text-gray-600 font-mono">Preset Judge Demo Scenarios</span>
        </div>

        <div className="grid grid-cols-2 gap-2">
          {SCENARIOS.map((s) => (
            <button
              key={s.key}
              onClick={() => runScenario(s.key)}
              className="text-left p-3 rounded-xl transition-all group hover:scale-[1.02]"
              style={{
                background: `rgba(${s.colorRgb},0.04)`,
                border: `1px solid rgba(${s.colorRgb},0.15)`,
              }}
            >
              <div className="flex items-center justify-between mb-2">
                <span
                  className="text-[7px] font-black font-mono uppercase tracking-widest px-1.5 py-0.5 rounded-full"
                  style={{ background: `rgba(${s.colorRgb},0.12)`, color: s.color, border: `1px solid rgba(${s.colorRgb},0.25)` }}
                >
                  DEMO {s.id}
                </span>
                <span
                  className="w-1.5 h-1.5 rounded-full opacity-0 group-hover:opacity-100 transition-all"
                  style={{ background: s.color, boxShadow: `0 0 6px ${s.color}` }}
                />
              </div>
              <p className="text-[10px] font-black text-white leading-tight mb-1">{s.label}</p>
              <p className="text-[8px] leading-relaxed" style={{ color: 'rgba(255,255,255,0.3)' }}>{s.desc}</p>
            </button>
          ))}
        </div>
      </div>

      {/* ── Fine-grained toggles ── */}
      <details className="px-4 pb-4 group">
        <summary
          className="cursor-pointer select-none flex items-center gap-2 text-[8px] font-black uppercase tracking-[0.18em] font-mono mb-3"
          style={{ color: 'rgba(255,255,255,0.3)', listStyle: 'none' }}
        >
          <span className="group-open:rotate-90 transition-transform inline-block">›</span>
          Fine-Grained Manual Controls
        </summary>

        <div className="grid grid-cols-3 gap-2">
          {TOGGLES.map(({ key, stateKey, label, icon: Icon, color }) => {
            const active = state[stateKey];
            return (
              <button
                key={key}
                onClick={() => onSimulate(key, !active)}
                className="p-2.5 rounded-xl flex flex-col gap-2 transition-all hover:scale-[1.02]"
                style={active ? {
                  background: `rgba(${color.replace('#','').match(/.{2}/g).map(h=>parseInt(h,16)).join(',')},0.12)`,
                  border: `1px solid ${color}50`,
                  boxShadow: `0 0 12px ${color}20`,
                } : {
                  background: 'rgba(255,255,255,0.02)',
                  border: '1px solid rgba(255,255,255,0.06)',
                }}
              >
                <div className="flex items-center justify-between">
                  <Icon className="w-3.5 h-3.5" style={{ color: active ? color : '#6b7280' }} />
                  <span
                    className="w-1.5 h-1.5 rounded-full"
                    style={{ background: active ? color : '#374151', boxShadow: active ? `0 0 4px ${color}` : 'none' }}
                  />
                </div>
                <span className="text-[8px] font-black uppercase tracking-wider text-left" style={{ color: active ? '#fff' : '#6b7280' }}>
                  {label}
                </span>
              </button>
            );
          })}
        </div>
      </details>
    </div>
  );
}
