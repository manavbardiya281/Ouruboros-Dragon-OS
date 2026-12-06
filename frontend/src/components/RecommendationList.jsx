import React, { useState } from 'react';
import { Play, CheckCircle, HelpCircle, Loader2, Sparkles, Terminal } from 'lucide-react';

export default function RecommendationList({ recommendations = [], advisorAdvice = '', onExecute = () => {}, isExecuting = false }) {
  const [feedbackAction, setFeedbackAction] = useState(null);

  const handleRun = async (action) => {
    const result = await onExecute(action.id, action.command);
    if (result?.success) setFeedbackAction(action);
  };

  const handleFeedback = (ok) => {
    if (feedbackAction) {
      onExecute(feedbackAction.id, feedbackAction.command, true, ok);
      setFeedbackAction(null);
    }
  };

  return (
    <div
      className="rounded-2xl flex flex-col gap-0 overflow-hidden"
      style={{ background: 'rgba(6,8,20,0.8)', border: '1px solid rgba(255,255,255,0.06)', backdropFilter: 'blur(20px)' }}
    >
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3" style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 rounded-lg flex items-center justify-center" style={{ background: 'rgba(0,240,255,0.08)', border: '1px solid rgba(0,240,255,0.2)' }}>
            <Sparkles className="w-3 h-3 text-[#00f0ff]" />
          </div>
          <span className="text-[9px] font-black uppercase tracking-[0.18em] text-gray-400 font-mono">System Optimizations</span>
        </div>
        {/* Live pulse */}
        <span className="flex h-2 w-2 relative">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full opacity-75" style={{ background: '#00f0ff' }} />
          <span className="relative inline-flex rounded-full h-2 w-2" style={{ background: '#00f0ff' }} />
        </span>
      </div>

      <div className="p-4 flex flex-col gap-3">
        {/* Advisor block */}
        {advisorAdvice && (
          <div className="rounded-xl p-3" style={{ background: 'rgba(148,55,255,0.06)', border: '1px solid rgba(148,55,255,0.18)' }}>
            <div className="flex items-center gap-1.5 mb-2">
              <Sparkles className="w-3 h-3 text-[#c084fc]" />
              <span className="text-[8px] font-black uppercase tracking-[0.15em] text-[#c084fc] font-mono">Ollama Llama 3 Advisor</span>
            </div>
            <pre className="text-[9px] font-mono whitespace-pre-wrap leading-relaxed overflow-x-auto max-h-32 select-text" style={{ color: 'rgba(255,255,255,0.5)' }}>
              {advisorAdvice}
            </pre>
          </div>
        )}

        {/* Empty state */}
        {recommendations.length === 0 && (
          <div className="flex flex-col items-center justify-center py-8 text-center">
            <div className="w-12 h-12 rounded-2xl flex items-center justify-center mb-3" style={{ background: 'rgba(0,255,102,0.08)', border: '1px solid rgba(0,255,102,0.2)' }}>
              <CheckCircle className="w-6 h-6" style={{ color: '#00ff66' }} />
            </div>
            <p className="text-xs font-black text-white uppercase tracking-wider">System State Ideal</p>
            <p className="text-[9px] mt-1 font-mono" style={{ color: 'rgba(255,255,255,0.3)' }}>No active issues requiring optimization.</p>
          </div>
        )}

        {/* Action cards */}
        {recommendations.map((action, idx) => {
          const isDefense = action.action_type === 'Security Defense';
          const accentColor = isDefense ? '#ff0055' : '#00f0ff';
          const accentRgb   = isDefense ? '255,0,85' : '0,240,255';
          return (
            <div
              key={idx}
              className="rounded-xl p-3 flex flex-col gap-2.5"
              style={{ background: `rgba(${accentRgb},0.03)`, border: `1px solid rgba(${accentRgb},0.12)` }}
            >
              {/* Action type + ID */}
              <div className="flex items-center justify-between">
                <span
                  className="text-[7px] font-black uppercase tracking-widest px-2 py-0.5 rounded-full font-mono"
                  style={{ background: `rgba(${accentRgb},0.1)`, border: `1px solid rgba(${accentRgb},0.25)`, color: accentColor }}
                >
                  {action.action_type || 'Optimization'}
                </span>
                <span className="text-[8px] font-mono" style={{ color: 'rgba(255,255,255,0.25)' }}>ID: #{action.id}</span>
              </div>

              {/* Description */}
              <p className="text-[11px] font-bold text-white leading-snug">{action.description}</p>

              {/* Command */}
              <div
                className="flex items-center gap-2 rounded-lg px-2.5 py-1.5"
                style={{ background: 'rgba(0,0,0,0.4)', border: '1px solid rgba(255,255,255,0.06)' }}
              >
                <Terminal className="w-3 h-3 flex-shrink-0" style={{ color: 'rgba(255,255,255,0.25)' }} />
                <code className="text-[9px] font-mono flex-1 truncate" style={{ color: accentColor }}>{action.command}</code>
              </div>

              {/* Run button */}
              <button
                onClick={() => handleRun(action)}
                disabled={isExecuting}
                className="w-full py-2 rounded-xl font-mono font-black text-[10px] uppercase tracking-widest flex items-center justify-center gap-1.5 transition-all hover:scale-[1.02] disabled:opacity-40"
                style={{
                  background: `linear-gradient(135deg, rgba(${accentRgb},0.25), rgba(${accentRgb},0.1))`,
                  border: `1px solid rgba(${accentRgb},0.4)`,
                  color: accentColor,
                  boxShadow: `0 0 16px rgba(${accentRgb},0.12)`,
                }}
              >
                {isExecuting ? (
                  <><Loader2 className="w-3.5 h-3.5 animate-spin" /> Executing…</>
                ) : (
                  <><Play className="w-3.5 h-3.5 fill-current" /> RUN</>
                )}
              </button>
            </div>
          );
        })}
      </div>

      {/* Feedback prompt */}
      {feedbackAction && (
        <div className="mx-4 mb-4 p-3 rounded-xl" style={{ background: 'rgba(148,55,255,0.08)', border: '1px solid rgba(148,55,255,0.25)' }}>
          <div className="flex items-start gap-2">
            <HelpCircle className="w-4 h-4 text-[#c084fc] flex-shrink-0 mt-0.5" />
            <div>
              <p className="text-[9px] font-black uppercase tracking-widest text-white font-mono">Learning Agent: Confirm Result</p>
              <p className="text-[9px] mt-1 font-mono" style={{ color: 'rgba(255,255,255,0.4)' }}>Did the remediation restore the system?</p>
              <div className="flex gap-2 mt-2.5">
                <button
                  onClick={() => handleFeedback(true)}
                  className="px-3 py-1.5 rounded-lg text-[9px] font-black uppercase tracking-wider font-mono transition-all hover:scale-105"
                  style={{ background: 'rgba(0,255,102,0.15)', border: '1px solid rgba(0,255,102,0.35)', color: '#00ff66' }}
                >
                  ✓ Success
                </button>
                <button
                  onClick={() => handleFeedback(false)}
                  className="px-3 py-1.5 rounded-lg text-[9px] font-black uppercase tracking-wider font-mono transition-all hover:scale-105"
                  style={{ background: 'rgba(255,0,85,0.15)', border: '1px solid rgba(255,0,85,0.35)', color: '#ff0055' }}
                >
                  ✗ Failure
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
