import React, { useEffect, useRef, useState } from 'react';
import { Terminal, Radio, Activity } from 'lucide-react';

const EVENT_TEMPLATES = {
  idle: [
    { text: "OUROBOROS > Coordinator heartbeat OK. All agents responsive.", type: "info" },
    { text: "PREDICTION > Linear trend regression on 15 telemetry samples. Slope Δ = 0.02. System stable.", type: "info" },
    { text: "DEFENSE > IsolationForest fit complete. Contamination parameter: 0.10. No outliers flagged.", type: "success" },
    { text: "TIMELINE > Generated 3 future projections. Best candidate: Timeline C (Score: 91.4).", type: "success" },
    { text: "ADVISOR > Llama 3 query not dispatched (system nominal).", type: "info" },
    { text: "OPTIMIZER > No pending remediation actions required.", type: "info" },
    { text: "LEARNING > Accuracy coefficient stable at 0.8500. Feedback loop idle.", type: "purple" },
    { text: "DB > Telemetry time-series written. 100-row sliding window prune applied.", type: "info" },
    { text: "AMD NPU > Inference engine in standby. 4% utilization. Temp 48°C.", type: "info" },
    { text: "ROCM > ROCm v6.2.0 active. SMI daemon healthy.", type: "success" },
  ],
  cpu_stress: [
    { text: "ALERT > CPU utilization exceeding critical threshold: 95.4%.", type: "danger" },
    { text: "PREDICTION > Forecasting CPU exhaustion in T-2 minutes. Slope Δ = +3.2/tick.", type: "danger" },
    { text: "COORDINATOR > CPU stress event detected. Routing to Prediction + Optimization agents.", type: "warn" },
    { text: "DEFENSE > IsolationForest CPU anomaly score: 0.89 (HIGH RISK). Outlier confirmed.", type: "danger" },
    { text: "TIMELINE > Status Quo score dropped to 22.1. Aggressive Remediation score: 89.7.", type: "warn" },
    { text: "ADVISOR > Querying Ollama Llama 3 for CPU remediation strategies...", type: "ai" },
    { text: "ADVISOR > Response: Throttle affinities, restrict non-critical cores, purge buffers.", type: "ai" },
    { text: "OPTIMIZER > Action staged: KILL_CPU_STRESS (Performance Tuning). Awaiting execution.", type: "warn" },
    { text: "AMD NPU > Inference load spike: 38%. GPU temp rising: 67°C.", type: "warn" },
    { text: "COORDINATOR > Alert propagated to all downstream agents. Remediation locked and loaded.", type: "danger" },
  ],
  port_scan: [
    { text: "ALERT > Unauthorized open socket detected on port 1337 (TCP LISTEN).", type: "danger" },
    { text: "DEFENSE > Port scan signature matched. External intrusion vector identified.", type: "danger" },
    { text: "DEFENSE > IsolationForest network anomaly score: 0.91 (CRITICAL). Attack confirmed.", type: "danger" },
    { text: "COORDINATOR > Security breach event. Routing emergency vector to Defense + Advisor agents.", type: "danger" },
    { text: "TIMELINE > Threat containment analysis: Do Nothing path leads to 0% containment in 10 min.", type: "warn" },
    { text: "ADVISOR > Emergency LLM query dispatched: cybersecurity threat mitigation protocol.", type: "ai" },
    { text: "ADVISOR > Response: ISOLATE socket. Block firewall port 1337. Kill rogue process.", type: "ai" },
    { text: "OPTIMIZER > Action staged: KILL_SUSPICIOUS_PROCESSES (Security Defense). Primed.", type: "danger" },
    { text: "AMD NPU > Security inference model active: Ryzen AI NPU load 68%.", type: "warn" },
    { text: "FIREWALL > IPS engaged. Packet filter table updated. Rule: BLOCK TCP:1337.", type: "success" },
  ],
  memory_stress: [
    { text: "ALERT > System RAM usage at 92.1%. Swap file threshold breached.", type: "danger" },
    { text: "PREDICTION > OOM killer trigger projected in T-3 minutes. Rising slope Δ = +2.8/tick.", type: "danger" },
    { text: "COORDINATOR > Memory leak event routed to Prediction + Timeline + Optimization.", type: "warn" },
    { text: "DEFENSE > Anomaly score: 0.87. Memory spike classified as outlier event.", type: "warn" },
    { text: "TIMELINE > Conservative Mitigation projects recovery to 78% health. Score: 67.2.", type: "warn" },
    { text: "ADVISOR > RAM optimization strategies requested from Llama 3 local model.", type: "ai" },
    { text: "ADVISOR > Response: FLUSH page cache, COMPACT SQLite buffers, RESTART UI widgets.", type: "ai" },
    { text: "OPTIMIZER > Action staged: PURGE_MEMORY_CACHES (Performance Tuning).", type: "warn" },
    { text: "AMD NPU > Memory stress model inference running: 52% NPU utilization.", type: "warn" },
    { text: "LEARNING > Pre-remediation health: 33.4%. Monitoring for post-recovery delta.", type: "purple" },
  ],
};

export default function LiveEventFeed({ status = "Healthy", simulatorState = {} }) {
  const [events, setEvents] = useState([]);
  const feedRef = useRef(null);
  const tickRef = useRef(0);

  // Determine active scenario
  const getScenario = () => {
    if (simulatorState.cpu_stress) return 'cpu_stress';
    if (simulatorState.port_scan || simulatorState.ransomware_attack) return 'port_scan';
    if (simulatorState.memory_stress) return 'memory_stress';
    return 'idle';
  };

  // Seed initial events
  useEffect(() => {
    const seed = [
      { time: new Date().toLocaleTimeString(), text: "OUROBOROS ENGINE ONLINE. Multi-timeline AI system initialized.", type: "success", id: 0 },
      { time: new Date().toLocaleTimeString(), text: "COORDINATOR > LangGraph orchestration pipeline ready. 5 agents registered.", type: "info", id: 1 },
      { time: new Date().toLocaleTimeString(), text: "DATABASE > SQLite telemetry store initialized. Sliding window active.", type: "info", id: 2 },
      { time: new Date().toLocaleTimeString(), text: "DEFENSE > IsolationForest model loaded. Contamination rate: 0.10.", type: "info", id: 3 },
    ];
    setEvents(seed);
    tickRef.current = 4;
  }, []);

  // Feed new events on interval
  useEffect(() => {
    const interval = setInterval(() => {
      const scenario = getScenario();
      const templates = EVENT_TEMPLATES[scenario];
      const template = templates[tickRef.current % templates.length];

      const newEvent = {
        id: tickRef.current,
        time: new Date().toLocaleTimeString(),
        text: template.text,
        type: template.type,
      };

      setEvents(prev => [newEvent, ...prev.slice(0, 39)]);
      tickRef.current++;
    }, 2800);

    return () => clearInterval(interval);
  }, [simulatorState]);

  // Auto-scroll to top (newest events are at top)
  useEffect(() => {
    if (feedRef.current) {
      feedRef.current.scrollTop = 0;
    }
  }, [events]);

  const getTextColor = (type) => {
    switch (type) {
      case 'danger': return 'text-cyber-danger font-semibold';
      case 'warn': return 'text-cyber-warning';
      case 'success': return 'text-cyber-success';
      case 'ai': return 'text-cyber-purple';
      case 'purple': return 'text-cyber-purple/80';
      default: return 'text-gray-400';
    }
  };

  const getPrefix = (type) => {
    switch (type) {
      case 'danger': return '⚠';
      case 'warn': return '◆';
      case 'success': return '✓';
      case 'ai': return '◈';
      default: return '›';
    }
  };

  const scenario = getScenario();
  const isActive = scenario !== 'idle';

  return (
    <div className={`glass-panel p-5 rounded-xl border flex flex-col z-10 relative h-full ${isActive ? 'border-cyber-danger/30' : 'border-gray-800'}`}>
      {/* Header */}
      <div className="flex justify-between items-center mb-4 border-b border-gray-800 pb-3 flex-shrink-0">
        <h4 className="text-md font-semibold text-white tracking-wide uppercase flex items-center gap-2">
          <Terminal className="w-5 h-5 text-cyber-accent" />
          LIVE AGENT REASONING FEED
        </h4>
        <div className="flex items-center gap-2">
          <span className={`flex items-center gap-1.5 text-[10px] font-bold uppercase font-mono px-2 py-0.5 rounded border ${isActive ? 'text-cyber-danger border-cyber-danger/30 bg-cyber-danger/10 animate-pulse' : 'text-cyber-success border-cyber-success/20 bg-cyber-success/5'}`}>
            <Radio className="w-3 h-3" />
            {isActive ? `INCIDENT: ${scenario.replace('_', ' ').toUpperCase()}` : 'NOMINAL'}
          </span>
        </div>
      </div>

      {/* Event Terminal */}
      <div
        ref={feedRef}
        className="flex-1 overflow-y-auto font-mono text-[11px] leading-relaxed bg-gray-950/80 rounded-lg border border-gray-900 p-3 flex flex-col gap-1.5 min-h-0"
        style={{ maxHeight: '420px' }}
      >
        {events.map((event) => (
          <div key={event.id} className="flex gap-2 items-start">
            <span className="text-gray-600 flex-shrink-0 select-none">[{event.time}]</span>
            <span className={`flex-shrink-0 ${getTextColor(event.type)}`}>{getPrefix(event.type)}</span>
            <span className={getTextColor(event.type)}>{event.text}</span>
          </div>
        ))}
        {/* Blinking cursor at bottom */}
        <div className="flex gap-2 items-start mt-1">
          <span className="text-gray-700 flex-shrink-0 select-none">{'>'}</span>
          <span className="terminal-cursor text-cyber-accent" />
        </div>
      </div>

      {/* Footer */}
      <div className="border-t border-gray-900 mt-3 pt-3 flex justify-between text-[10px] text-gray-500 font-mono flex-shrink-0">
        <span className="flex items-center gap-1">
          <Activity className="w-3 h-3" />
          Tick rate: 2.8s
        </span>
        <span>Buffer: {events.length} entries</span>
        <span className={isActive ? 'text-cyber-danger' : 'text-cyber-success'}>
          {isActive ? 'INCIDENT ACTIVE' : 'SYSTEM NOMINAL'}
        </span>
      </div>
    </div>
  );
}
