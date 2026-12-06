import React from 'react';
import { Cpu, Server, ShieldAlert, LineChart, MessageSquare, Play, ArrowRight, ArrowDown } from 'lucide-react';

export default function WorkflowVisualizer({ status = "Healthy", hasAlerts = false, hasThreats = false }) {
  
  const isCritical = status === "Breached" || status === "Critical";
  const isWarning = status === "Warning";

  const getStepStatusClass = (step) => {
    // Determine lighting based on active issues
    if (step === 1 || step === 2) {
      return 'border-cyber-accent text-cyber-accent bg-cyber-accent/5 shadow-glow-cyan';
    }
    
    if (step === 3) {
      if (hasAlerts || hasThreats) {
        return isCritical 
          ? 'border-cyber-danger text-cyber-danger bg-cyber-danger/5 shadow-glow-danger animate-pulse' 
          : 'border-cyber-warning text-cyber-warning bg-cyber-warning/5 shadow-glow-warning animate-pulse';
      }
      return 'border-cyber-success text-cyber-success bg-cyber-success/5 shadow-glow-success';
    }

    if (step === 4) {
      if (hasAlerts) {
        return 'border-cyber-warning text-cyber-warning bg-cyber-warning/5 shadow-glow-warning';
      }
      return 'border-gray-800 text-gray-500 bg-gray-950/20';
    }

    if (step === 5) {
      if (hasThreats || hasAlerts) {
        return 'border-cyber-purple text-cyber-purple bg-cyber-purple/5 shadow-glow-purple';
      }
      return 'border-gray-800 text-gray-500 bg-gray-950/20';
    }

    if (step === 6) {
      if (hasThreats || hasAlerts) {
        return isCritical 
          ? 'border-cyber-danger text-cyber-danger bg-cyber-danger/5 shadow-glow-danger' 
          : 'border-cyber-success text-cyber-success bg-cyber-success/5 shadow-glow-success';
      }
      return 'border-gray-800 text-gray-500 bg-gray-950/20';
    }

    return 'border-gray-800 text-gray-500';
  };

  return (
    <div className="glass-panel p-5 rounded-xl border border-gray-800 h-full flex flex-col justify-between z-10 relative">
      <div>
        <div className="flex justify-between items-center mb-4 border-b border-gray-800 pb-3">
          <h4 className="text-md font-semibold text-white tracking-wide uppercase flex items-center gap-2">
            <LineChart className="w-5 h-5 text-cyber-accent" /> MULTI-AGENT WORKFLOW ROUTER
          </h4>
          <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase font-mono text-cyber-success bg-cyber-success/10 border border-cyber-success/20">
            Live Stream
          </span>
        </div>

        <p className="text-xs text-gray-400 mb-6 leading-relaxed">
          Interactive pipeline mapping showing data flows and decision weights as they route through target agents.
        </p>

        {/* Visual Graph Layout */}
        <div className="flex flex-col items-center gap-2 font-mono text-[11px]">
          
          {/* Row 1: Telemetry Input */}
          <div className={`p-3 rounded-lg border w-full flex items-center gap-3 justify-between transition-all duration-300 ${getStepStatusClass(1)}`}>
            <div className="flex items-center gap-2">
              <Cpu className="w-4 h-4" />
              <span className="font-bold">[STEP 1] telemetry_feed.py</span>
            </div>
            <span className="text-[10px] text-gray-400">Collector Active</span>
          </div>

          <ArrowDown className="w-4 h-4 text-cyber-accent/50 animate-bounce" />

          {/* Row 2: Coordinator Orchestrator */}
          <div className={`p-3 rounded-lg border w-full flex items-center gap-3 justify-between transition-all duration-300 ${getStepStatusClass(2)}`}>
            <div className="flex items-center gap-2">
              <Server className="w-4 h-4" />
              <span className="font-bold">[STEP 2] coordinator.py</span>
            </div>
            <span className="text-[10px] text-gray-400">Handshaking</span>
          </div>

          <ArrowDown className="w-4 h-4 text-cyber-accent/50" />

          {/* Row 3: ML Detection (Prediction & Defense) */}
          <div className={`p-3 rounded-lg border w-full flex items-center gap-3 justify-between transition-all duration-300 ${getStepStatusClass(3)}`}>
            <div className="flex items-center gap-2">
              <ShieldAlert className="w-4 h-4" />
              <span className="font-bold">[STEP 3] defense_detector.py</span>
            </div>
            <span className="text-[10px] font-bold">
              {hasAlerts || hasThreats ? 'ANOMALY DETECTED (ML)' : 'SCANNING OK'}
            </span>
          </div>

          <ArrowDown className="w-4 h-4 text-cyber-accent/50" />

          {/* Row 4: Timeline Engine Projections */}
          <div className={`p-3 rounded-lg border w-full flex items-center gap-3 justify-between transition-all duration-300 ${getStepStatusClass(4)}`}>
            <div className="flex items-center gap-2">
              <LineChart className="w-4 h-4" />
              <span className="font-bold">[STEP 4] timeline_engine.py</span>
            </div>
            <span className="text-[10px]">
              {hasAlerts ? 'SIMULATING FUTURE CORES' : 'STABLE'}
            </span>
          </div>

          <ArrowDown className="w-4 h-4 text-cyber-accent/50" />

          {/* Row 5: LLM Advisor recommendations */}
          <div className={`p-3 rounded-lg border w-full flex items-center gap-3 justify-between transition-all duration-300 ${getStepStatusClass(5)}`}>
            <div className="flex items-center gap-2">
              <MessageSquare className="w-4 h-4" />
              <span className="font-bold">[STEP 5] advisor_agent.py</span>
            </div>
            <span className="text-[10px]">
              {hasAlerts || hasThreats ? 'LLM CONSULTING' : 'STANDBY'}
            </span>
          </div>

          <ArrowDown className="w-4 h-4 text-cyber-accent/50" />

          {/* Row 6: Remediation Decision */}
          <div className={`p-3 rounded-lg border w-full flex items-center gap-3 justify-between transition-all duration-300 ${getStepStatusClass(6)}`}>
            <div className="flex items-center gap-2">
              <Play className="w-4 h-4" />
              <span className="font-bold">[STEP 6] optimization_agent.py</span>
            </div>
            <span className="text-[10px] font-bold">
              {hasAlerts || hasThreats ? 'REMEDIATION STAGED' : 'IDLE'}
            </span>
          </div>

        </div>
      </div>

      <div className="border-t border-gray-900 mt-5 pt-3 text-[10px] text-gray-500 font-mono text-center">
        Telemetry triggers IsolationForest outlier scores, forcing timeline projections and LLM synthesis.
      </div>
    </div>
  );
}
