import React, { useEffect, useState } from 'react';
import { Brain, TrendingDown, TrendingUp, Shield, Zap, Sparkles } from 'lucide-react';

export default function AIExplainabilityPanel({ explainability = {}, bestTimeline = '', successRate = 95, decisionReasoning = '' }) {
  const [animated, setAnimated] = useState(false);

  useEffect(() => {
    setAnimated(false);
    const t = setTimeout(() => setAnimated(true), 150);
    return () => clearTimeout(t);
  }, [explainability]);

  const cpuRisk      = explainability.cpu_risk_reduced_pct ?? 0;
  const memStability = explainability.memory_stability_improved_pct ?? 0;
  const threatExposure = explainability.threat_exposure_reduced_pct ?? 0;
  const reasoning    = explainability.reasoning || decisionReasoning || 'System operating within nominal parameters. No corrective action required.';

  const metrics = [
    { label: 'CPU Risk Reduction',   value: cpuRisk,         prefix: '-', icon: TrendingDown, colorRgb: '0,240,255',   color: '#00f0ff' },
    { label: 'Memory Stability Gain', value: memStability,   prefix: '+', icon: TrendingUp,   colorRgb: '0,255,102',   color: '#00ff66' },
    { label: 'Threat Exposure Drop',  value: threatExposure, prefix: '-', icon: Shield,        colorRgb: '255,0,85',    color: '#ff0055' },
  ];

  const timelineLabel = bestTimeline
    ? bestTimeline.replace(/^Timeline [A-Z]: /i, '')
    : '—';

  const successColor = successRate >= 80 ? '#00ff66' : successRate >= 50 ? '#ffaa00' : '#ff0055';

  return (
    <div
      className="rounded-2xl flex flex-col gap-4 p-4"
      style={{ background: 'rgba(6,8,20,0.8)', border: '1px solid rgba(148,55,255,0.12)', backdropFilter: 'blur(20px)' }}
    >
      {/* Header */}
      <div className="flex items-center justify-between" style={{ borderBottom: '1px solid rgba(255,255,255,0.05)', paddingBottom: '12px' }}>
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 rounded-lg flex items-center justify-center" style={{ background: 'rgba(148,55,255,0.12)', border: '1px solid rgba(148,55,255,0.25)' }}>
            <Brain className="w-3 h-3 text-[#c084fc]" />
          </div>
          <span className="text-[9px] font-black uppercase tracking-[0.18em] text-gray-400 font-mono">AI Explainability</span>
        </div>
        <span
          className="text-[7px] font-black font-mono uppercase tracking-widest px-2 py-0.5 rounded-full"
          style={{ background: 'rgba(148,55,255,0.1)', border: '1px solid rgba(148,55,255,0.25)', color: '#c084fc' }}
        >
          Why this decision?
        </span>
      </div>

      {/* Timeline + Success Rate */}
      <div className="grid grid-cols-2 gap-2">
        <div className="rounded-xl p-3 text-center" style={{ background: 'rgba(0,240,255,0.04)', border: '1px solid rgba(0,240,255,0.1)' }}>
          <span className="block text-[8px] text-gray-600 font-mono uppercase tracking-widest mb-1.5">Selected Timeline</span>
          <span className="block text-[10px] font-black text-[#00f0ff] font-mono leading-snug">{timelineLabel}</span>
        </div>
        <div className="rounded-xl p-3 text-center" style={{ background: 'rgba(0,0,0,0.3)', border: '1px solid rgba(255,255,255,0.06)' }}>
          <span className="block text-[8px] text-gray-600 font-mono uppercase tracking-widest mb-1">Success Rate</span>
          <span className="block text-xl font-black font-mono" style={{ color: successColor }}>{successRate}%</span>
        </div>
      </div>

      {/* Metric bars */}
      <div className="flex flex-col gap-3">
        {metrics.map((m) => {
          const I = m.icon;
          return (
            <div key={m.label}>
              <div className="flex items-center justify-between mb-1.5">
                <span className="flex items-center gap-1.5 text-[9px] font-mono" style={{ color: 'rgba(255,255,255,0.5)' }}>
                  <I className="w-3 h-3" style={{ color: m.color }} />
                  {m.label}
                </span>
                <span className="text-[10px] font-black font-mono tabular-nums" style={{ color: m.value > 0 ? m.color : 'rgba(255,255,255,0.2)' }}>
                  {m.prefix}{m.value}%
                </span>
              </div>
              <div className="w-full h-1.5 rounded-full overflow-hidden" style={{ background: `rgba(${m.colorRgb},0.08)` }}>
                <div
                  className="h-full rounded-full transition-all duration-1000 ease-out"
                  style={{
                    width: animated ? `${Math.min(100, m.value)}%` : '0%',
                    background: `linear-gradient(90deg, ${m.color}60, ${m.color})`,
                    boxShadow: `0 0 8px ${m.color}50`,
                  }}
                />
              </div>
            </div>
          );
        })}
      </div>

      {/* Reasoning */}
      <div className="rounded-xl p-3" style={{ background: 'rgba(148,55,255,0.05)', border: '1px solid rgba(148,55,255,0.15)' }}>
        <p className="text-[10px] leading-relaxed" style={{ color: 'rgba(255,255,255,0.45)' }}>{reasoning}</p>
      </div>

      {/* Footer badge */}
      <div className="flex items-center gap-1.5 text-[8px] font-mono" style={{ color: 'rgba(255,255,255,0.2)' }}>
        <Zap className="w-3 h-3 text-[#c084fc]" />
        AI Chief Architect · Llama 3 / Deterministic Engine
      </div>
    </div>
  );
}
