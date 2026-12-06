import React, { useEffect, useState } from 'react';
import { Terminal, Shield, ShieldAlert, Wifi } from 'lucide-react';

export default function ThreatDefenseLogs({ threats = [], status = "Healthy" }) {
  const [logs, setLogs] = useState([]);

  // Generate dynamic system logs for visual polish
  useEffect(() => {
    // Add default log items
    const baseLogs = [
      "SYSTEM INITIATED: Ouroboros Core Engine Online",
      "MONITORING: Background telemetry listener started (polling PID: 12154)",
      "FIREWALL: Active rule table verified. Filtering: True",
      "SECURITY: Sandbox environment active"
    ].map(text => ({
      time: new Date().toLocaleTimeString(),
      text,
      type: 'info'
    }));
    
    setLogs(baseLogs);
  }, []);

  // Poll simulated security updates and appends to the log terminal
  useEffect(() => {
    const timer = setInterval(() => {
      const logTemplates = [
        { text: "PORT SCAN CHECK: Audited TCP connections, 0 abnormalities", type: 'info' },
        { text: "PROCESS INSPECTION: Verified active task signatures against rules", type: 'info' },
        { text: "FIREWALL: Filter table refreshed, rules synchronized", type: 'success' },
        { text: "TELEMETRY: Time-series database pruned successfully", type: 'info' },
        { text: "AI ORCHESTRATOR: Running model prediction analysis", type: 'purple' }
      ];

      // If threat is present, inject warning logs
      let logToAdd = logTemplates[Math.floor(Math.random() * logTemplates.length)];
      if (threats.length > 0) {
        logToAdd = { 
          text: `INTRUSION ALERT: Detected rogue process matching threat signature! Details: ${threats[0].description}`, 
          type: 'danger' 
        };
      }

      setLogs(prev => [
        { time: new Date().toLocaleTimeString(), ...logToAdd },
        ...prev.slice(0, 18)
      ]);

    }, 4500);

    return () => clearInterval(timer);
  }, [threats]);

  return (
    <div className="glass-panel p-5 rounded-xl border border-gray-800 h-full flex flex-col justify-between z-10 relative">
      <div>
        <div className="flex justify-between items-center mb-4 border-b border-gray-800 pb-3">
          <h4 className="text-md font-semibold text-white tracking-wide uppercase flex items-center gap-2">
            <Terminal className="w-5 h-5 text-cyber-danger" /> SECURITY LOG & FIREWALL DEFENSE
          </h4>
          <span className="flex items-center gap-1.5 text-xs text-gray-400 font-mono">
            <Wifi className="w-3.5 h-3.5 text-cyber-success" /> SECURE TUNNEL
          </span>
        </div>

        {/* Threat Alert Panel */}
        {threats.length > 0 && (
          <div className="p-3 mb-4 rounded bg-cyber-danger/10 border border-cyber-danger/30 text-cyber-danger flex items-start gap-2.5 danger-scan scanner-container">
            <ShieldAlert className="w-5 h-5 flex-shrink-0 mt-0.5" />
            <div>
              <span className="font-extrabold uppercase text-[11px] tracking-wider font-mono">SYSTEM BREACHED - LIVE TARGET THREAT</span>
              <p className="text-xs text-gray-300 mt-1 font-semibold">{threats[0].name}</p>
              <p className="text-[11px] text-gray-400 mt-0.5">{threats[0].description}</p>
            </div>
          </div>
        )}

        {/* Log terminal */}
        <div className="w-full bg-gray-950 p-4 rounded-lg border border-gray-900 font-mono text-xs h-56 overflow-y-auto flex flex-col gap-1.5 scrollbar-thin">
          {logs.map((log, idx) => {
            const getColor = (type) => {
              if (type === 'danger') return 'text-cyber-danger font-bold';
              if (type === 'warning') return 'text-cyber-warning';
              if (type === 'success') return 'text-cyber-success';
              if (type === 'purple') return 'text-cyber-purple';
              return 'text-gray-400';
            };

            return (
              <div key={idx} className="flex gap-2">
                <span className="text-gray-600 font-semibold flex-shrink-0 select-none">[{log.time}]</span>
                <span className={getColor(log.type)}>{log.text}</span>
              </div>
            );
          })}
        </div>
      </div>
      
      {/* Firewall state bar */}
      <div className="mt-4 border-t border-gray-900 pt-3 flex justify-between text-xs font-mono text-gray-400">
        <span className="flex items-center gap-1.5">
          <Shield className="w-4 h-4 text-cyber-success" /> Firewall: Filtering Active
        </span>
        <span className={status === 'Breached' ? 'text-cyber-danger' : 'text-cyber-success'}>
          IPS Status: {status === 'Breached' ? 'MITIGATION ENABLED' : 'SCANNING'}
        </span>
      </div>
    </div>
  );
}
