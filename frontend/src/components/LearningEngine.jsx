import React from 'react';
import { Brain, Star, CheckCircle, TrendingUp, Sparkles } from 'lucide-react';

export default function LearningEngine({ stats = {} }) {
  const coeff = stats.accuracy_coefficient ?? 0.85;
  const total = stats.total_feedbacks ?? 0;
  const successRate = stats.success_rate ?? 1.0;
  const history = stats.recent_history ?? [];

  const percentageCoeff = Math.round(coeff * 100);
  const percentageSuccess = Math.round(successRate * 100);

  return (
    <div className="glass-panel p-5 rounded-xl border border-gray-800 h-full flex flex-col justify-between z-10 relative">
      <div>
        <div className="flex justify-between items-center mb-4 border-b border-gray-800 pb-3">
          <h4 className="text-md font-semibold text-white tracking-wide uppercase flex items-center gap-2">
            <Brain className="w-5 h-5 text-cyber-purple" /> AGENT REINFORCEMENT ENGINE
          </h4>
          <span className="text-xs text-cyber-purple font-mono uppercase tracking-wider font-bold">Feedback Loop Active</span>
        </div>

        {/* Center Panel Grid */}
        <div className="grid grid-cols-2 gap-4 mb-5">
          {/* Radial Accuracy Gauge */}
          <div className="p-4 rounded-lg bg-gray-900/40 border border-gray-800 flex flex-col items-center justify-center text-center">
            <span className="text-gray-400 text-[10px] font-bold uppercase tracking-wider font-mono">Prediction Weight</span>
            
            <div className="relative flex items-center justify-center mt-3 mb-2">
              <svg className="w-20 h-20 transform -rotate-90">
                <circle cx="40" cy="40" r="34" className="stroke-gray-800 fill-none" strokeWidth="6" />
                <circle 
                  cx="40" 
                  cy="40" 
                  r="34" 
                  className="stroke-cyber-purple fill-none transition-all duration-1000 shadow-glow-purple" 
                  strokeWidth="6" 
                  strokeDasharray="213" 
                  strokeDashoffset={213 - (213 * percentageCoeff) / 100}
                />
              </svg>
              <div className="absolute font-mono font-bold text-lg text-white">
                {percentageCoeff}%
              </div>
            </div>
            
            <span className="text-[11px] text-gray-300 font-mono">Confidence multiplier: {coeff.toFixed(2)}x</span>
          </div>

          {/* Success rate statistic */}
          <div className="p-4 rounded-lg bg-gray-900/40 border border-gray-800 flex flex-col items-center justify-center text-center">
            <span className="text-gray-400 text-[10px] font-bold uppercase tracking-wider font-mono">Remediation Success</span>
            
            <div className="text-3xl font-extrabold text-cyber-success font-mono mt-3 mb-2 text-glow-success">
              {percentageSuccess}%
            </div>
            
            <div className="flex flex-col text-[10px] text-gray-400 font-mono mt-1">
              <span>RESOLVED: {total} Actions</span>
              <span>OUTCOME: Expected</span>
            </div>
          </div>
        </div>

        {/* Action log feed */}
        <h5 className="text-xs font-bold text-white uppercase tracking-wider mb-2 font-mono flex items-center gap-1.5">
          <Star className="w-3.5 h-3.5 text-yellow-500" /> Reinforcement History Log
        </h5>

        {history.length === 0 ? (
          <p className="text-xs text-gray-500 italic py-6 text-center border border-dashed border-gray-900 rounded bg-gray-950/20">
            No reinforcement feedback logged yet. Run a remediation command to train agents.
          </p>
        ) : (
          <div className="max-h-36 overflow-y-auto flex flex-col gap-2 pr-1">
            {history.slice(0, 4).map((feed, idx) => (
              <div key={idx} className="p-2 rounded bg-gray-950/70 border border-gray-900 flex justify-between items-center text-[11px] font-mono">
                <div className="truncate pr-2">
                  <span className={feed.rating === 1 ? 'text-cyber-success' : 'text-cyber-danger'}>
                    ● {feed.rating === 1 ? 'SUCCESS' : 'FAILED'}
                  </span>
                  <span className="text-gray-300 ml-2">Action ID: #{feed.action_id}</span>
                </div>
                <div className="flex-shrink-0 flex items-center gap-1 text-cyber-accent">
                  <TrendingUp className="w-3 h-3 text-cyber-success" />
                  <span>+{Math.round(feed.system_health_post - feed.system_health_pre)}% Health</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="border-t border-gray-900 mt-4 pt-3 text-[10px] text-gray-500 font-mono leading-relaxed">
        The Learning Agent tracks the delta between the pre-execution system health and post-execution recovery level, reinforcing high-scoring future timelines.
      </div>
    </div>
  );
}
