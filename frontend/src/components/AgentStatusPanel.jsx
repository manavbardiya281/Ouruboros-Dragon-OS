import React from 'react';
import { Shield, CheckCircle, Activity, Info, Server } from 'lucide-react';

export default function AgentStatusPanel({ agents = [] }) {
  
  const getStatusBadge = (status) => {
    switch (status) {
      case 'Running':
        return (
          <span className="flex items-center gap-1.5 px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider font-mono text-cyber-success bg-cyber-success/10 border border-cyber-success/20 animate-pulse">
            <span className="h-1.5 w-1.5 rounded-full bg-cyber-success animate-ping" />
            RUNNING
          </span>
        );
      case 'Active':
        return (
          <span className="flex items-center gap-1.5 px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider font-mono text-cyber-accent bg-cyber-accent/10 border border-cyber-accent/20">
            <span className="h-1.5 w-1.5 rounded-full bg-cyber-accent" />
            STANDBY
          </span>
        );
      case 'Idle':
        return (
          <span className="flex items-center gap-1.5 px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider font-mono text-gray-400 bg-gray-900 border border-gray-800">
            IDLE
          </span>
        );
      default:
        return (
          <span className="flex items-center gap-1.5 px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider font-mono text-gray-500 bg-gray-900 border border-gray-800">
            OFFLINE
          </span>
        );
    }
  };

  return (
    <div className="glass-panel p-5 rounded-xl border border-gray-800 h-full flex flex-col justify-between z-10 relative">
      <div>
        <div className="flex justify-between items-center mb-4 border-b border-gray-800 pb-3">
          <h4 className="text-md font-semibold text-white tracking-wide uppercase flex items-center gap-2">
            <Server className="w-5 h-5 text-cyber-accent" /> AGENT STATUS CONTROL BOARD
          </h4>
          <span className="text-xs text-cyber-accent font-mono uppercase">5 AGENTS SYNCED</span>
        </div>

        <p className="text-xs text-gray-400 mb-4 leading-relaxed font-sans">
          Real-time status monitor of the active LangGraph-orchestrated agents processing telemetry and system vulnerabilities.
        </p>

        <div className="flex flex-col gap-3">
          {agents.length === 0 ? (
            <div className="text-xs text-gray-500 italic py-6 text-center">Loading agent configurations...</div>
          ) : (
            agents.map((agent, idx) => (
              <div 
                key={idx} 
                className="p-3 rounded-lg bg-gray-900/40 border border-gray-800/80 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 hover:bg-gray-900/60 transition-all"
              >
                <div>
                  <h5 className="text-xs font-bold text-white tracking-wide font-mono uppercase">{agent.name}</h5>
                  <p className="text-[11px] text-gray-400 mt-1 leading-normal flex items-start gap-1">
                    <Info className="w-3.5 h-3.5 text-cyber-accent flex-shrink-0 mt-0.5" />
                    {agent.activity}
                  </p>
                </div>
                <div className="flex-shrink-0">
                  {getStatusBadge(agent.status)}
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      <div className="border-t border-gray-900 mt-5 pt-3 text-[10px] text-gray-500 font-mono flex justify-between">
        <span>Scheduler Tickrate: 2000ms</span>
        <span>Version: L-Graph v0.2</span>
      </div>
    </div>
  );
}
