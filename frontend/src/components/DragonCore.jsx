import React, { useState, useEffect } from 'react';
import { Activity, Shield, Sparkles, Orbit, Cpu, Database, Flame } from 'lucide-react';

export default function DragonCore({
  cpu = 15,
  ram = 45,
  status = "Healthy",
  threats = [],
  timelines = [],
  bestTimeline = "",
  dreamsState = { dreams_simulated: 14200, weaknesses_found: 18, high_risk_futures: 2 },
  activeMode = "normal", // 'normal' | 'oracle'
  onSelectTimeline = () => {},
  onOpenChat = () => {}
}) {
  const safeThreats = threats || [];
  const safeTimelines = timelines || [];

  // Determine state code
  let stateMode = "calm"; // calm | alert | rage | oracle
  
  if (activeMode === "oracle") {
    stateMode = "oracle";
  } else if (status === "Breached" || status === "Critical" || safeThreats.length > 0) {
    stateMode = "rage";
  } else if (status === "Warning" || cpu > 70 || ram > 75) {
    stateMode = "alert";
  }

  // Generate particles based on state
  const [particles, setParticles] = useState([]);
  const [futuresCount, setFuturesCount] = useState(14200);

  // High-frequency GPU Futures Simulation counter ticker
  useEffect(() => {
    const ticker = setInterval(() => {
      setFuturesCount(prev => {
        if (prev > 35000) return 14200;
        return prev + Math.floor(Math.random() * 85) + 35;
      });
    }, 150);
    return () => clearInterval(ticker);
  }, []);

  useEffect(() => {
    const interval = setInterval(() => {
      let color = "rgba(0, 240, 255, 0.6)"; // cyan for calm
      if (stateMode === "rage") color = "rgba(255, 0, 85, 0.75)"; // red
      else if (stateMode === "alert") color = "rgba(255, 170, 0, 0.7)"; // yellow
      else if (stateMode === "oracle") color = "rgba(148, 55, 255, 0.75)"; // purple

      setParticles(prev => [
        ...prev.slice(-35), // keep max 35 particles
        {
          id: Math.random(),
          x: 45 + Math.random() * 10,
          y: 45 + Math.random() * 10,
          vx: (Math.random() - 0.5) * 2,
          vy: -Math.random() * 3 - 1,
          size: Math.random() * 4 + 2,
          color,
          life: 1.0
        }
      ]);
    }, stateMode === "rage" ? 80 : stateMode === "alert" ? 150 : 250);

    return () => clearInterval(interval);
  }, [stateMode]);

  // Update particles life
  useEffect(() => {
    const handle = requestAnimationFrame(function update() {
      setParticles(prev => 
        prev
          .map(p => ({ ...p, x: p.x + p.vx, y: p.y + p.vy, life: p.life - 0.03, size: p.size * 0.95 }))
          .filter(p => p.life > 0)
      );
      requestAnimationFrame(update);
    });
    return () => cancelAnimationFrame(handle);
  }, []);

  // Determine dragon color palette based on state
  const allColors = {
    calm: {
      eyes: "#00ff66",
      scales: "url(#calmGradient)",
      glow: "rgba(0, 240, 255, 0.4)",
      ringCpu: "stroke-cyan-500/40",
      ringRam: "stroke-emerald-500/40",
      ringSec: "stroke-cyan-500/40",
      shadowGlow: "shadow-glow-cyan"
    },
    alert: {
      eyes: "#ffaa00",
      scales: "url(#alertGradient)",
      glow: "rgba(255, 170, 0, 0.55)",
      ringCpu: "stroke-amber-500/50",
      ringRam: "stroke-yellow-500/50",
      ringSec: "stroke-amber-500/50",
      shadowGlow: "shadow-glow-warning"
    },
    rage: {
      eyes: "#ff0055",
      scales: "url(#rageGradient)",
      glow: "rgba(255, 0, 85, 0.75)",
      ringCpu: "stroke-red-600/70",
      ringRam: "stroke-red-500/70",
      ringSec: "stroke-red-600/70 animate-pulse",
      shadowGlow: "shadow-glow-danger"
    },
    oracle: {
      eyes: "#d946ef",
      scales: "url(#oracleGradient)",
      glow: "rgba(148, 55, 255, 0.75)",
      ringCpu: "stroke-purple-500/60",
      ringRam: "stroke-pink-500/60",
      ringSec: "stroke-purple-500/60",
      shadowGlow: "shadow-glow-purple"
    }
  };
  const colors = allColors[stateMode] || allColors.calm;

  // Helper values for rendering rings
  const cpuSpeed = cpu > 80 ? "animate-spin-fast" : "animate-spin-slow";
  const statusGlow = stateMode === "rage" ? "critical-pulse" : "";

  // Dynamic Speech bubble text based on dragon emotional state
  const getSpeechBubbleText = () => {
    if (stateMode === "rage") {
      return "CRITICAL THREAT: Port scan / ransomware stress active. IsolationForest fitting outlier sockets. Trigger Portal Gamma mitigation now!";
    }
    if (stateMode === "alert") {
      return `WARNING: CPU/RAM metrics drifted. CPU at ${cpu}%, RAM at ${ram}%. Throttling process affinities recommended.`;
    }
    if (stateMode === "oracle") {
      return "ORACLE DETECTED: Simulating parallel infrastructure timelines. Portal Gamma maps optimal 98% success rate.";
    }
    return "NOMINAL: Host infrastructure stable. Analyzing background database anomalies. Guardian dreams engaged.";
  };

  return (
    <div className="relative flex flex-col items-center justify-center w-full min-h-[560px] py-4 select-none">
      
      {/* Dragon Companion Speech Bubble */}
      <div className="w-[340px] md:w-[380px] bg-black/75 backdrop-blur-md border border-cyber-purple/30 rounded-xl p-3.5 mb-6 relative shadow-glow-purple transition-all duration-300 z-35">
        <div className="flex items-center gap-1.5 mb-1.5">
          <Sparkles className="w-3.5 h-3.5 text-cyber-accent animate-pulse" />
          <span className="text-[9px] font-mono font-bold tracking-widest text-cyber-accent">🐉 DRAGON NARRATOR</span>
        </div>
        <p className="text-[11px] font-mono leading-relaxed text-purple-200">
          {getSpeechBubbleText()}
        </p>
        <div className="absolute bottom-[-6px] left-[50%] -translate-x-1/2 w-3 h-3 bg-black border-r border-b border-cyber-purple/30 rotate-45" />
      </div>

      {/* GPU Futures Counter Overlay */}
      <div className="absolute top-[100px] right-[10px] md:right-[30px] bg-black/70 border border-purple-500/30 px-3 py-2 rounded-lg text-center font-mono shadow-md z-30 min-w-[130px]">
        <div className="text-[8px] text-gray-500 uppercase tracking-widest font-bold">ROCm FUTURE SIMS</div>
        <div className="text-xs font-extrabold text-purple-400 animate-pulse mt-0.5">
          {futuresCount.toLocaleString()}
        </div>
        <div className="text-[7px] text-gray-400 uppercase tracking-widest mt-0.5">1,824 Sim / Sec</div>
      </div>

      {/* Outer Orbit Dashboard Rings */}
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-0">
        <svg viewBox="0 0 400 400" className="w-full max-w-[500px] aspect-square transition-all duration-500">
          <defs>
            {/* Gradients */}
            <linearGradient id="calmGradient" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#00f0ff" />
              <stop offset="100%" stopColor="#00ff66" />
            </linearGradient>
            <linearGradient id="alertGradient" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#ffaa00" />
              <stop offset="100%" stopColor="#ffaa00" />
            </linearGradient>
            <linearGradient id="rageGradient" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#ff0055" />
              <stop offset="100%" stopColor="#930030" />
            </linearGradient>
            <linearGradient id="oracleGradient" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#9437ff" />
              <stop offset="100%" stopColor="#f43f5e" />
            </linearGradient>
            <filter id="glowFilter" x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="8" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          {/* 1. CPU Telemetry Ring (Inner) */}
          <circle
            cx="200"
            cy="200"
            r="85"
            fill="none"
            className={`${colors.ringCpu} ${cpuSpeed}`}
            strokeWidth="2.5"
            strokeDasharray="6, 12, 18, 12"
          />

          {/* 2. RAM Telemetry Ring */}
          <circle
            cx="200"
            cy="200"
            r="115"
            fill="none"
            className={`${colors.ringRam} animate-spin-reverse-slow`}
            strokeWidth="3.5"
            strokeDasharray="40, 20, 10, 20"
            style={{
              strokeDashoffset: `${(100 - ram) * 1.5}`,
              filter: `drop-shadow(0 0 6px ${colors.glow})`
            }}
          />

          {/* 3. Security Ring (Hex/Dash) */}
          <circle
            cx="200"
            cy="200"
            r="145"
            fill="none"
            className={`${colors.ringSec} ${statusGlow}`}
            strokeWidth="1.5"
            strokeDasharray="5, 3"
            style={{
              opacity: stateMode === "rage" ? 1 : 0.4
            }}
          />

          {/* 4. Timeline Orbit Ring (Outer - Active in Oracle Mode) */}
          <circle
            cx="200"
            cy="200"
            r="175"
            fill="none"
            className={`stroke-purple-500/30 transition-all duration-1000 ${
              stateMode === "oracle" ? "stroke-purple-500/70 scale-100 opacity-100" : "scale-75 opacity-10"
            }`}
            strokeWidth="2"
            strokeDasharray="15, 30"
          />
        </svg>
      </div>

      {/* Floating Particles Canvas/SVG */}
      <div className="absolute inset-0 pointer-events-none z-10">
        <svg viewBox="0 0 100 100" className="w-full h-full">
          {particles.map(p => (
            <circle
              key={p.id}
              cx={p.x}
              cy={p.y}
              r={p.size / 5}
              fill={p.color}
              style={{ opacity: p.life }}
            />
          ))}
        </svg>
      </div>

      {/* The Central Cyber Dragon Avatar - 2x Sizing */}
      <div
        onClick={onOpenChat}
        className={`relative z-20 cursor-pointer w-[320px] h-[320px] md:w-[350px] md:h-[350px] rounded-full flex items-center justify-center transition-all duration-500 hover:scale-105 active:scale-95 ${colors.shadowGlow} bg-black/40 border border-gray-800/25`}
        style={{
          boxShadow: `inset 0 0 45px rgba(0, 0, 0, 0.95), 0 0 45px ${colors.glow}`
        }}
      >
        {/* Dragon Head & Swaying Tail SVG */}
        <svg
          viewBox="0 0 100 100"
          className={`w-[260px] h-[260px] md:w-[290px] md:h-[290px] transition-all duration-500 ${
            stateMode === "calm" ? "animate-dragon-calm" :
            stateMode === "alert" ? "animate-dragon-alert" :
            stateMode === "rage" ? "animate-dragon-rage" :
            "animate-dragon-oracle"
          }`}
        >
          {/* Gentle Swaying Dragon Tail */}
          <path
            d="M 50,82 C 34,92 30,95 50,98 C 70,99 68,95 50,86"
            fill={colors.scales}
            stroke={colors.glow}
            strokeWidth="1.2"
            className="animate-tail-sway"
          />

          {/* Dragon Wings */}
          <g className="wings-layer">
            {/* Left Wing */}
            <path
              d="M 45,35 C 25,20 15,10 5,22 C -2,32 8,50 35,42 C 40,40 43,37 45,35 Z"
              fill={colors.scales}
              opacity={stateMode === "rage" ? 0.95 : 0.35}
              className={stateMode === "rage" ? "animate-wing-left-rage" : "animate-wing-left-calm"}
            />
            {/* Right Wing */}
            <path
              d="M 55,35 C 75,20 85,10 95,22 C 102,32 92,50 65,42 C 60,40 57,37 55,35 Z"
              fill={colors.scales}
              opacity={stateMode === "rage" ? 0.95 : 0.35}
              className={stateMode === "rage" ? "animate-wing-right-rage" : "animate-wing-right-calm"}
            />
          </g>

          {/* Dragon Neck & Chest */}
          <path
            d="M 40,65 C 40,85 45,95 50,95 C 55,95 60,85 60,65 Z"
            fill="#090b16"
            stroke={colors.glow}
            strokeWidth="1.5"
          />
          {/* Glowing Neck Lines */}
          <path
            d="M 46,75 C 46,85 50,90 50,90 C 50,90 54,85 54,75"
            fill="none"
            stroke={stateMode === "rage" ? "#ff0055" : stateMode === "alert" ? "#ffaa00" : stateMode === "oracle" ? "#9437ff" : "#00f0ff"}
            strokeWidth="1.5"
            opacity="0.8"
            className="animate-pulse"
          />

          {/* Cyber Horns */}
          <path
            d="M 42,26 C 35,12 25,12 18,18 C 30,22 36,25 40,28"
            fill="none"
            stroke={colors.glow}
            strokeWidth="2"
            strokeLinecap="round"
          />
          <path
            d="M 58,26 C 65,12 75,12 82,18 C 70,22 64,25 60,28"
            fill="none"
            stroke={colors.glow}
            strokeWidth="2"
            strokeLinecap="round"
          />

          {/* Dragon Head Structure (Futuristic angles) */}
          <polygon
            points="38,30 50,22 62,30 65,45 50,55 35,45"
            fill="#090c19"
            stroke={colors.glow}
            strokeWidth="2"
          />
          {/* Snout Details */}
          <polygon
            points="42,42 50,37 58,42 55,56 45,56"
            fill="#05060c"
            stroke={colors.glow}
            strokeWidth="1.5"
          />

          {/* Glowing Eyes with Pulsing animation */}
          <circle cx="44" cy="35" r="2.5" fill={colors.eyes} filter="url(#glowFilter)" className="animate-eye-pulse" />
          <circle cx="56" cy="35" r="2.5" fill={colors.eyes} filter="url(#glowFilter)" className="animate-eye-pulse" />
          
          {/* Oracle forehead crystal */}
          {stateMode === "oracle" && (
            <polygon
              points="50,27 52,31 50,35 48,31"
              fill="#ff00ff"
              filter="url(#glowFilter)"
              className="animate-pulse"
            />
          )}

          {/* Cybernetic details (Lines/accents) */}
          <line x1="50" y1="22" x2="50" y2="30" stroke="#00f0ff" strokeWidth="1" opacity="0.6" />
          <path d="M 38,40 L 32,45 L 34,48" fill="none" stroke={colors.glow} strokeWidth="1" />
          <path d="M 62,40 L 68,45 L 66,48" fill="none" stroke={colors.glow} strokeWidth="1" />

          {/* Threat indicator alerts */}
          {stateMode === "rage" && (
            <g className="animate-pulse">
              <path d="M 40,52 L 50,47 L 60,52" fill="none" stroke="#ff0055" strokeWidth="2.5" />
            </g>
          )}
        </svg>

        {/* Dragon Speech bubble / Interactive Hint */}
        <div className="absolute -bottom-6 bg-gray-950/90 border border-cyber-accent/30 text-cyber-accent text-[9px] font-mono tracking-widest px-2.5 py-1 rounded-full uppercase shadow-glow-cyan animate-pulse">
          {stateMode === "calm" ? "🐉 CLICK TO CHAT" : 
           stateMode === "alert" ? "⚠️ SYSTEM DISTRESS" :
           stateMode === "rage" ? "🔥 RAGE MODE ACTIVE" : "🔮 FUTURE UNFOLDING"}
        </div>
      </div>

      {/* Holographic Timeline Portals - Rendered only in Oracle Mode */}
      {stateMode === "oracle" && (
        <div className="absolute inset-0 pointer-events-auto z-30 flex items-center justify-center">
          
          {/* Portal Alpha (Left-Top) */}
          <div 
            onClick={() => onSelectTimeline("Timeline A: Status Status (Do Nothing)")}
            className="absolute left-[-30px] top-[40px] md:left-[0px] md:top-[60px] cursor-pointer dragon-glass p-3.5 rounded-xl border border-cyan-500/30 hover:border-cyan-500 text-left transition-all duration-300 animate-portal shadow-lg w-[140px] md:w-[170px]"
            style={{ "--portal-glow": "rgba(6, 182, 212, 0.4)", animationDelay: "0s" }}
          >
            <div className="flex items-center gap-1.5 text-cyan-400 font-bold font-mono text-xs mb-1">
              <Orbit className="w-4 h-4 animate-spin" /> Alpha Portal
            </div>
            <div className="text-[10px] text-gray-300 font-sans leading-tight">
              Status Quo (No execution penalty)
            </div>
            <div className="h-[1px] bg-cyan-500/20 my-2" />
            <div className="grid grid-cols-2 gap-1 font-mono text-[9px]">
              <div>Success: <span className="text-cyan-400 font-bold">100%</span></div>
              <div>Risk: <span className="text-emerald-400 font-bold">Low</span></div>
              <div>Est Health: <span className="text-gray-300">55%</span></div>
              <div>ROCm: <span className="text-cyan-400">Idle</span></div>
            </div>
            <div className="mt-2 text-center text-[8px] font-mono text-cyan-400/70 uppercase">Click to Select</div>
          </div>

          {/* Portal Beta (Right-Top) */}
          <div 
            onClick={() => onSelectTimeline("Timeline B: Conservative Mitigation")}
            className="absolute right-[-30px] top-[40px] md:right-[0px] md:top-[60px] cursor-pointer dragon-glass p-3.5 rounded-xl border border-amber-500/30 hover:border-amber-500 text-left transition-all duration-300 animate-portal shadow-lg w-[140px] md:w-[170px]"
            style={{ "--portal-glow": "rgba(245, 158, 11, 0.4)", animationDelay: "1.3s" }}
          >
            <div className="flex items-center gap-1.5 text-amber-400 font-bold font-mono text-xs mb-1">
              <Orbit className="w-4 h-4 animate-spin" /> Beta Portal
            </div>
            <div className="text-[10px] text-gray-300 font-sans leading-tight">
              Throttle Core Affinities
            </div>
            <div className="h-[1px] bg-amber-500/20 my-2" />
            <div className="grid grid-cols-2 gap-1 font-mono text-[9px]">
              <div>Success: <span className="text-amber-400 font-bold">85%</span></div>
              <div>Risk: <span className="text-amber-400 font-bold">Med</span></div>
              <div>Est Health: <span className="text-gray-300">82%</span></div>
              <div>ROCm: <span className="text-amber-400">Light</span></div>
            </div>
            <div className="mt-2 text-center text-[8px] font-mono text-amber-400/70 uppercase">Click to Select</div>
          </div>

          {/* Portal Gamma (Bottom-Center) */}
          <div 
            onClick={() => onSelectTimeline("Timeline C: Aggressive Remediation")}
            className="absolute bottom-[-30px] md:bottom-[0px] cursor-pointer dragon-glass p-3.5 rounded-xl border border-purple-500/40 hover:border-purple-500 text-left transition-all duration-300 animate-portal shadow-lg w-[160px] md:w-[190px]"
            style={{ "--portal-glow": "rgba(168, 85, 247, 0.5)", animationDelay: "2.6s" }}
          >
            <div className="flex items-center gap-1.5 text-purple-400 font-bold font-mono text-xs mb-1">
              <Orbit className="w-4 h-4 animate-spin" /> Gamma Portal
            </div>
            <div className="text-[10px] text-gray-200 font-sans leading-tight">
              Isolate Process & Purge Sockets
            </div>
            <div className="h-[1px] bg-purple-500/20 my-2" />
            <div className="grid grid-cols-2 gap-1 font-mono text-[9px]">
              <div>Success: <span className="text-emerald-400 font-bold">96%</span></div>
              <div>Risk: <span className="text-purple-400 font-bold">Minimal</span></div>
              <div>Est Health: <span className="text-emerald-400 font-bold">98%</span></div>
              <div>ROCm: <span className="text-purple-400">Turbo</span></div>
            </div>
            <div className="mt-2 text-center text-[8px] font-mono text-purple-400/70 uppercase">Click to Select</div>
          </div>
        </div>
      )}

    </div>
  );
}
