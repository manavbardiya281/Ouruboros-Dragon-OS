import React from 'react';
import { Shield, Sparkles, AlertTriangle, ChevronRight } from 'lucide-react';

export default function TimelineSimulator({ timelines = [], bestTimelineName = "" }) {
  
  const getTimelineTheme = (name) => {
    if (name.includes("Timeline A")) {
      return {
        border: "border-cyber-danger/30 hover:border-cyber-danger/80",
        shadow: "shadow-none hover:shadow-glow-danger",
        bg: "bg-cyber-danger/5",
        text: "text-cyber-danger",
        badge: "Status Quo",
        icon: <AlertTriangle className="w-5 h-5 text-cyber-danger" />
      };
    } else if (name.includes("Timeline B")) {
      return {
        border: "border-cyber-warning/30 hover:border-cyber-warning/80",
        shadow: "shadow-none hover:shadow-glow-warning",
        bg: "bg-cyber-warning/5",
        text: "text-cyber-warning",
        badge: "Mitigation",
        icon: <Shield className="w-5 h-5 text-cyber-warning" />
      };
    } else {
      return {
        border: "border-cyber-success/35 hover:border-cyber-success/90",
        shadow: "shadow-none hover:shadow-glow-success",
        bg: "bg-cyber-success/5",
        text: "text-cyber-success",
        badge: "Best Strategy",
        icon: <Sparkles className="w-5 h-5 text-cyber-success" />
      };
    }
  };

  return (
    <div className="z-10 relative">
      <div className="flex justify-between items-center mb-4">
        <h4 className="text-md font-semibold text-white tracking-wide uppercase">TIMELINE COMPARISON MATRIX</h4>
        <span className="text-xs text-cyber-accent font-mono">DYNAMIC RE-RANKING ACTIVE</span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {timelines.map((timeline, idx) => {
          const theme = getTimelineTheme(timeline.timeline_name);
          const isBest = timeline.timeline_name === bestTimelineName;
          
          return (
            <div 
              key={idx} 
              className={`glass-panel p-5 rounded-xl border flex flex-col justify-between transition-all duration-300 ${theme.border} ${theme.shadow} ${theme.bg}`}
            >
              {/* Header */}
              <div>
                <div className="flex justify-between items-start">
                  <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider font-mono border ${theme.text} border-current/25 bg-current/5`}>
                    {theme.badge}
                  </span>
                  
                  {isBest && (
                    <span className="flex items-center gap-1 text-[10px] font-bold text-cyber-success uppercase animate-pulse">
                      <Sparkles className="w-3 h-3" /> RECOMMENDED
                    </span>
                  )}
                </div>

                <h5 className="text-lg font-bold text-white mt-3 flex items-center gap-2">
                  {theme.icon}
                  {timeline.timeline_name.split(":")[1]?.trim() || timeline.timeline_name}
                </h5>

                {/* Score section */}
                <div className="flex items-end gap-2 mt-4">
                  <span className="text-4xl font-extrabold font-mono text-white tracking-tighter">
                    {timeline.score}
                  </span>
                  <span className="text-gray-400 text-xs font-mono pb-1">Confidence Score</span>
                </div>
                
                <div className="w-full bg-gray-900/80 rounded-full h-1 mt-2 overflow-hidden">
                  <div 
                    className={`h-full ${isBest ? 'bg-cyber-success' : (timeline.timeline_name.includes('Timeline A') ? 'bg-cyber-danger' : 'bg-cyber-warning')}`} 
                    style={{ width: `${timeline.score}%` }} 
                  />
                </div>

                {/* Action details */}
                <p className="text-gray-300 text-sm mt-4 leading-relaxed font-sans min-h-[48px]">
                  {timeline.recommendation_action}
                </p>
              </div>

              {/* Footer specs */}
              <div className="border-t border-gray-800 mt-5 pt-4 flex flex-col gap-2 text-xs font-mono text-gray-400">
                <div className="flex justify-between">
                  <span>Future Health:</span>
                  <span className={timeline.health_progression[5] > 80 ? 'text-cyber-success' : (timeline.health_progression[5] > 50 ? 'text-cyber-warning' : 'text-cyber-danger')}>
                    {timeline.health_progression[5]}%
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>Performance Level:</span>
                  <span className="text-white">{timeline.performance_progression[5]}%</span>
                </div>
                <div className="flex justify-between">
                  <span>Threat Containment:</span>
                  <span className={timeline.threat_progression[5] === 0 ? 'text-cyber-success' : 'text-cyber-danger'}>
                    {100 - timeline.threat_progression[5]}%
                  </span>
                </div>
              </div>

            </div>
          );
        })}
      </div>
    </div>
  );
}
