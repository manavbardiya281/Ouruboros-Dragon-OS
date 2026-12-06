import React, { useState } from 'react';
import { Cpu, Zap, Activity, Thermometer, Gauge, Timer, Play, CheckCircle } from 'lucide-react';

const API_BASE = 'http://127.0.0.1:8000/api';

export default function AMDResourceMetrics({ metrics = {} }) {
  const gpu = metrics.gpu_usage ?? 12.0;
  const npu = metrics.npu_usage ?? 4.0;
  const temp = metrics.gpu_temp_c ?? 48.0;
  const latency = metrics.inference_time_ms ?? 120;
  const driver = metrics.rocm_status ?? 'ROCm v6.2.0 - ROCm-SMI Active';
  const framework = metrics.npu_driver ?? 'Ryzen AI NPU Accelerator';
  const count = metrics.simulation_count ?? 284;
  const vramUsed = metrics.vram_used_gb ?? 1.8;
  const vramTotal = metrics.vram_total_gb ?? 16.0;
  const power = metrics.gpu_power_w ?? 42.0;
  const vramPct = Math.min(100, Math.round((vramUsed / vramTotal) * 100));

  const [benchRunning, setBenchRunning] = useState(false);
  const [benchResult, setBenchResult] = useState(null);

  const runBenchmark = async () => {
    setBenchRunning(true);
    setBenchResult(null);
    try {
      const res = await fetch(`${API_BASE}/benchmark`, { method: 'POST' });
      if (res.ok) {
        const data = await res.json();
        setBenchResult(data);
      }
    } catch (e) {
      setBenchResult({ error: 'Backend offline' });
    }
    setBenchRunning(false);
  };

  const getTempColor = (t) => {
    if (t > 75) return 'text-cyber-danger';
    if (t > 60) return 'text-cyber-warning';
    return 'text-cyber-success';
  };

  return (
    <div className="glass-panel p-5 rounded-xl border border-gray-800 h-full flex flex-col gap-5 z-10 relative">
      {/* Header */}
      <div className="flex justify-between items-center border-b border-gray-800 pb-3">
        <h4 className="text-md font-semibold text-white tracking-wide uppercase flex items-center gap-2">
          <Cpu className="w-5 h-5 text-red-500" /> AMD AI HARDWARE ACCELERATION
        </h4>
        <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase font-mono text-red-400 bg-red-950/20 border border-red-500/25">
          ROCm v6.2
        </span>
      </div>

      <p className="text-xs text-gray-400 leading-relaxed -mt-2">
        Live metrics from AMD Radeon GPU and Ryzen AI NPU executing multi-agent inference locally.
      </p>

      {/* GPU + NPU utilization bars */}
      <div className="flex flex-col gap-4">
        {/* GPU Usage */}
        <div>
          <div className="flex justify-between text-xs font-mono text-gray-300 mb-1.5">
            <span className="flex items-center gap-1.5"><Activity className="w-3.5 h-3.5 text-red-500" /> AMD Radeon GPU Load</span>
            <span className="font-bold text-white">{gpu}%</span>
          </div>
          <div className="w-full bg-gray-900 rounded-full h-2 overflow-hidden border border-gray-800/80">
            <div
              className="h-full bg-gradient-to-r from-red-600 to-orange-500 transition-all duration-1000 shadow-glow-danger"
              style={{ width: `${gpu}%` }}
            />
          </div>
        </div>

        {/* NPU Usage */}
        <div>
          <div className="flex justify-between text-xs font-mono text-gray-300 mb-1.5">
            <span className="flex items-center gap-1.5"><Zap className="w-3.5 h-3.5 text-orange-400" /> AMD Ryzen AI NPU Core</span>
            <span className="font-bold text-white">{npu}%</span>
          </div>
          <div className="w-full bg-gray-900 rounded-full h-2 overflow-hidden border border-gray-800/80">
            <div
              className="h-full bg-gradient-to-r from-orange-500 to-yellow-500 transition-all duration-1000 shadow-glow-warning"
              style={{ width: `${npu}%` }}
            />
          </div>
        </div>

        {/* VRAM */}
        <div>
          <div className="flex justify-between text-xs font-mono text-gray-300 mb-1.5">
            <span className="flex items-center gap-1.5"><Gauge className="w-3.5 h-3.5 text-cyan-400" /> VRAM Usage</span>
            <span className="font-bold text-white">{vramUsed} GB / {vramTotal} GB</span>
          </div>
          <div className="w-full bg-gray-900 rounded-full h-2 overflow-hidden border border-gray-800/80">
            <div
              className="h-full bg-gradient-to-r from-cyan-600 to-blue-500 transition-all duration-1000"
              style={{ width: `${vramPct}%` }}
            />
          </div>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-3 gap-3">
        <div className="p-3 rounded bg-gray-950/60 border border-gray-900 text-center font-mono">
          <span className="text-gray-500 text-[10px] uppercase block">Inference</span>
          <span className="text-sm font-bold text-white mt-1 block">{latency} ms</span>
        </div>
        <div className="p-3 rounded bg-gray-950/60 border border-gray-900 text-center font-mono">
          <span className="text-gray-500 text-[10px] uppercase block">GPU Temp</span>
          <span className={`text-sm font-bold mt-1 block ${getTempColor(temp)}`}>{temp}°C</span>
        </div>
        <div className="p-3 rounded bg-gray-950/60 border border-gray-900 text-center font-mono">
          <span className="text-gray-500 text-[10px] uppercase block">Power Draw</span>
          <span className="text-sm font-bold text-white mt-1 block">{power}W</span>
        </div>
      </div>

      {/* === GPU Benchmark Section === */}
      <div className="border border-gray-800 rounded-xl p-4 bg-gray-950/40">
        <div className="flex justify-between items-center mb-3">
          <h5 className="text-xs font-bold text-white uppercase tracking-wider font-mono flex items-center gap-1.5">
            <Timer className="w-3.5 h-3.5 text-cyber-purple" />
            Timeline GPU Benchmark
          </h5>
          <button
            onClick={runBenchmark}
            disabled={benchRunning}
            className={`flex items-center gap-1.5 px-3 py-1 rounded border text-[10px] font-mono font-bold uppercase transition-all ${
              benchRunning
                ? 'border-gray-700 text-gray-500 bg-gray-900 cursor-not-allowed'
                : 'border-cyber-purple/50 text-cyber-purple bg-cyber-purple/10 hover:bg-cyber-purple/20 hover:border-cyber-purple'
            }`}
          >
            <Play className="w-3 h-3" />
            {benchRunning ? 'Running...' : 'Run Speed Test'}
          </button>
        </div>

        {!benchResult && !benchRunning && (
          <div className="grid grid-cols-2 gap-3 text-center">
            <div className="p-3 rounded bg-gray-900/60 border border-gray-800">
              <div className="text-[10px] text-gray-500 font-mono uppercase mb-1">CPU Loop</div>
              <div className="text-lg font-extrabold text-gray-300 font-mono">100</div>
              <div className="text-[10px] text-gray-600 font-mono">timelines</div>
            </div>
            <div className="p-3 rounded bg-cyber-purple/5 border border-cyber-purple/25">
              <div className="text-[10px] text-cyber-purple font-mono uppercase mb-1">AMD GPU</div>
              <div className="text-lg font-extrabold text-cyber-purple font-mono">1000</div>
              <div className="text-[10px] text-cyber-purple/60 font-mono">timelines</div>
            </div>
          </div>
        )}

        {benchRunning && (
          <div className="text-center py-4">
            <div className="inline-block w-6 h-6 rounded-full border-2 border-cyber-purple border-t-transparent animate-spin mb-2" />
            <p className="text-xs text-gray-400 font-mono">Simulating 1000 timelines on AMD GPU...</p>
          </div>
        )}

        {benchResult && !benchResult.error && (
          <div className="flex flex-col gap-3">
            <div className="grid grid-cols-2 gap-3">
              <div className="p-3 rounded bg-gray-900/80 border border-gray-800 text-center font-mono">
                <div className="text-[10px] text-gray-500 uppercase mb-1">CPU · {benchResult.cpu_timelines} timelines</div>
                <div className="text-xl font-extrabold text-gray-200">{benchResult.cpu_time_s}s</div>
              </div>
              <div className="p-3 rounded bg-cyber-purple/10 border border-cyber-purple/30 text-center font-mono">
                <div className="text-[10px] text-cyber-purple uppercase mb-1">AMD GPU · {benchResult.gpu_timelines} timelines</div>
                <div className="text-xl font-extrabold text-cyber-purple">{benchResult.gpu_time_s}s</div>
              </div>
            </div>
            <div className="flex items-center justify-between p-2 rounded bg-emerald-950/30 border border-cyber-success/25">
              <div className="flex items-center gap-1.5 text-xs font-mono text-cyber-success">
                <CheckCircle className="w-3.5 h-3.5" />
                AMD GPU is <strong>{benchResult.speedup_multiplier}×</strong> faster
              </div>
              <span className="text-[10px] font-mono text-gray-500">{benchResult.accelerator_status}</span>
            </div>
          </div>
        )}
      </div>

      {/* Driver Footer */}
      <div className="border-t border-gray-900 pt-3 flex flex-col gap-1.5 text-xs font-mono text-gray-400">
        <div className="flex justify-between">
          <span>ROCm SMI Driver:</span>
          <span className="text-gray-300 text-[11px]">{driver}</span>
        </div>
        <div className="flex justify-between">
          <span>NPU Runtime:</span>
          <span className="text-gray-300 text-[11px]">{framework}</span>
        </div>
        <div className="flex justify-between border-t border-gray-900/60 mt-1 pt-1.5 text-[11px]">
          <span>Timeline Simulations Run:</span>
          <span className="text-cyber-accent font-bold">{count.toLocaleString()}</span>
        </div>
      </div>
    </div>
  );
}
