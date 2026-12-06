import React, { useState, useEffect } from 'react';
import { Database, Sparkles, Shield, Clock, HardDrive, RefreshCw } from 'lucide-react';

const API_BASE = "http://127.0.0.1:8000/api";

export default function DragonMemoryCrystal() {
  const [memories, setMemories] = useState([]);
  const [hoveredMemory, setHoveredMemory] = useState(null);
  const [loading, setLoading] = useState(false);

  const fetchMemoryRecords = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE}/memory`);
      if (res.ok) {
        const data = await res.json();
        setMemories(data.records || []);
      }
    } catch (err) {
      console.error("Failed to load memory crystals:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMemoryRecords();
    const interval = setInterval(fetchMemoryRecords, 10000);
    return () => clearInterval(interval);
  }, []);

  const getCrystalColor = (cat) => {
    if (cat.toLowerCase().includes("action") || cat.toLowerCase().includes("remediation")) {
      return {
        bg: "bg-purple-500/10 border-purple-500/35 hover:border-purple-500 shadow-glow-purple",
        text: "text-purple-400",
        node: "bg-purple-500"
      };
    }
    if (cat.toLowerCase().includes("failure") || cat.toLowerCase().includes("anomaly") || cat.toLowerCase().includes("threat")) {
      return {
        bg: "bg-red-500/10 border-red-500/35 hover:border-red-500 shadow-glow-danger",
        text: "text-red-400",
        node: "bg-red-500"
      };
    }
    return {
      bg: "bg-cyan-500/10 border-cyan-500/35 hover:border-cyan-500 shadow-glow-cyan",
      text: "text-cyan-400",
      node: "bg-cyan-500"
    };
  };

  return (
    <div className="glass-panel p-5 rounded-xl border border-gray-800 flex flex-col h-full">
      <div className="flex justify-between items-center mb-4">
        <h4 className="text-xs font-bold text-white uppercase tracking-widest font-mono flex items-center gap-2">
          <Database className="w-4 h-4 text-cyber-purple" /> DRAGON MEMORY CRYSTALS
        </h4>
        <button
          onClick={fetchMemoryRecords}
          className="p-1 rounded bg-gray-900 border border-gray-800 text-gray-400 hover:text-white hover:border-gray-700"
          title="Sync Memory Crystals"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
        </button>
      </div>

      <p className="text-[10px] text-gray-400 font-mono leading-relaxed mb-4">
        Incidents, mitigations, and decisions are crystallized into the memory layer. Hover over nodes to tap the dragon's historical consciousness.
      </p>

      {/* Crystals Node Grid */}
      <div className="flex-1 min-h-[140px] flex flex-wrap gap-3 items-start content-start overflow-y-auto max-h-[220px] p-1">
        {memories.length === 0 ? (
          <div className="w-full text-center py-8 text-[11px] font-mono text-gray-500 italic border border-dashed border-gray-800 rounded-lg">
            No memories crystallized yet. Run simulated stress to record experiences.
          </div>
        ) : (
          memories.map(mem => {
            const styles = getCrystalColor(mem.category);
            const meta = mem.metadata_json ? JSON.parse(mem.metadata_json) : {};
            
            return (
              <div
                key={mem.id}
                onMouseEnter={() => setHoveredMemory({ ...mem, meta })}
                onMouseLeave={() => setHoveredMemory(null)}
                className={`w-[45px] h-[45px] flex items-center justify-center rounded-xl border cursor-pointer transition-all duration-300 transform hover:scale-110 hover:-translate-y-1 ${styles.bg}`}
              >
                <div className={`w-3 h-3 rounded-full animate-pulse ${styles.node}`} />
              </div>
            );
          })
        )}
      </div>

      {/* Crystal Inspector details */}
      <div className="mt-4 bg-gray-950/70 border border-gray-800/80 rounded-lg p-3 min-h-[95px] font-mono">
        {hoveredMemory ? (
          <div>
            <div className="flex justify-between items-center text-[9px] mb-1.5">
              <span className="text-cyber-accent font-bold uppercase tracking-wider">
                {hoveredMemory.category}
              </span>
              <span className="text-gray-500 flex items-center gap-1">
                <Clock className="w-3 h-3" /> {new Date(hoveredMemory.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
              </span>
            </div>
            <p className="text-[11px] text-purple-200 font-sans leading-relaxed">
              {hoveredMemory.content}
            </p>
            {hoveredMemory.meta && hoveredMemory.meta.pre_health && (
              <div className="mt-2 grid grid-cols-2 gap-2 text-[9px] text-gray-400 border-t border-gray-800/60 pt-1.5">
                <div>Health Delta: <span className="text-red-400 font-bold">{hoveredMemory.meta.pre_health}%</span> → <span className="text-cyber-success font-bold">{hoveredMemory.meta.post_health}%</span></div>
                <div>Method: <span className="text-white font-bold">{hoveredMemory.meta.action_type || 'Agent'}</span></div>
              </div>
            )}
            {hoveredMemory.meta && hoveredMemory.meta.reasoning && (
              <p className="mt-1 text-[9px] text-gray-500 italic leading-snug font-sans">
                Reasoning: {hoveredMemory.meta.reasoning}
              </p>
            )}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center text-center h-[75px] text-[10px] text-gray-500 italic">
            <span>Hover a memory node to decode incident history...</span>
          </div>
        )}
      </div>

    </div>
  );
}
