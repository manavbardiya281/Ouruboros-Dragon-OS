import React from 'react';
import { Cpu, Database, HardDrive, Network, TrendingUp, TrendingDown, Minus } from 'lucide-react';

function MetricCard({ label, value, unit = '%', icon: Icon, color, sublabel, subvalue, trend }) {
  const colorMap = {
    cyan:   { text: 'text-[#00f0ff]', border: 'border-[#00f0ff]/20', glow: '0 0 20px rgba(0,240,255,0.15)', bg: 'rgba(0,240,255,0.06)', bar: '#00f0ff', trackBg: 'rgba(0,240,255,0.08)' },
    purple: { text: 'text-[#9437ff]', border: 'border-[#9437ff]/20', glow: '0 0 20px rgba(148,55,255,0.15)', bg: 'rgba(148,55,255,0.06)', bar: '#9437ff', trackBg: 'rgba(148,55,255,0.08)' },
    pink:   { text: 'text-pink-400',  border: 'border-pink-500/20',   glow: '0 0 20px rgba(236,72,153,0.15)', bg: 'rgba(236,72,153,0.06)', bar: '#ec4899', trackBg: 'rgba(236,72,153,0.08)' },
    amber:  { text: 'text-amber-400', border: 'border-amber-500/20',  glow: '0 0 20px rgba(245,158,11,0.15)', bg: 'rgba(245,158,11,0.06)', bar: '#f59e0b', trackBg: 'rgba(245,158,11,0.08)' },
    danger: { text: 'text-[#ff0055]', border: 'border-[#ff0055]/20', glow: '0 0 20px rgba(255,0,85,0.2)',   bg: 'rgba(255,0,85,0.06)',   bar: '#ff0055', trackBg: 'rgba(255,0,85,0.08)' },
    green:  { text: 'text-[#00ff66]', border: 'border-[#00ff66]/20', glow: '0 0 20px rgba(0,255,102,0.15)', bg: 'rgba(0,255,102,0.06)', bar: '#00ff66', trackBg: 'rgba(0,255,102,0.08)' },
  };

  const c = colorMap[color] || colorMap.cyan;
  const numVal = parseFloat(value) || 0;
  const pct = unit === '%' ? Math.min(numVal, 100) : 0;

  const TrendIcon = trend === 'up' ? TrendingUp : trend === 'down' ? TrendingDown : Minus;
  const trendColor = trend === 'up' ? 'text-[#ff0055]' : trend === 'down' ? 'text-[#00ff66]' : 'text-gray-500';

  return (
    <div
      className={`relative rounded-xl border ${c.border} p-4 flex flex-col gap-3 overflow-hidden transition-all duration-300 hover:scale-[1.02]`}
      style={{ background: 'rgba(6,8,20,0.7)', backdropFilter: 'blur(16px)', boxShadow: c.glow }}
    >
      {/* Subtle corner accent */}
      <div className="absolute top-0 right-0 w-12 h-12 rounded-bl-full opacity-30" style={{ background: c.bg }} />

      {/* Top row: label + icon */}
      <div className="flex items-center justify-between">
        <span className="text-[9px] font-bold uppercase tracking-[0.2em] text-gray-500 font-mono">{label}</span>
        <div className="p-1.5 rounded-lg" style={{ background: c.bg }}>
          <Icon className={`w-3.5 h-3.5 ${c.text}`} />
        </div>
      </div>

      {/* Value */}
      <div className="flex items-end gap-1.5">
        <span className={`text-2xl font-black font-mono leading-none ${c.text}`} style={{ textShadow: c.glow.replace('20px', '8px') }}>
          {value}
        </span>
        <span className="text-xs text-gray-600 font-mono mb-0.5">{unit}</span>
        <span className={`ml-auto mb-0.5 ${trendColor}`}>
          <TrendIcon className="w-3.5 h-3.5" />
        </span>
      </div>

      {/* Progress bar (only for % values) */}
      {unit === '%' && (
        <div className="w-full h-1 rounded-full overflow-hidden" style={{ background: c.trackBg }}>
          <div
            className="h-full rounded-full transition-all duration-700 ease-out"
            style={{ width: `${pct}%`, background: c.bar, boxShadow: `0 0 8px ${c.bar}60` }}
          />
        </div>
      )}

      {/* Sub info */}
      <div className="flex justify-between items-center text-[9px] font-mono">
        <span className="text-gray-600 uppercase tracking-wider">{sublabel}</span>
        <span className={`font-bold ${c.text} opacity-80`}>{subvalue}</span>
      </div>
    </div>
  );
}

export default function MetricsGrid({ telemetry = {}, status = 'Healthy' }) {
  const cpu  = parseFloat(telemetry.cpu_usage  ?? 0).toFixed(1);
  const mem  = parseFloat(telemetry.memory_usage ?? 0).toFixed(1);
  const disk = parseFloat(telemetry.disk_usage ?? 0).toFixed(1);
  const net  = telemetry.network_connections ?? 0;
  const traffic = parseFloat(telemetry.incoming_traffic_mbps ?? 0).toFixed(2);

  const cpuNum  = parseFloat(cpu);
  const memNum  = parseFloat(mem);
  const diskNum = parseFloat(disk);
  const breached = status === 'Breached' || status === 'Critical';

  return (
    <div className="grid grid-cols-1 gap-3">
      <MetricCard
        label="Processor Load"
        value={cpu} unit="%"
        icon={Cpu}
        color={cpuNum > 90 ? 'danger' : cpuNum > 75 ? 'amber' : 'cyan'}
        sublabel="Thread cores"
        subvalue={cpuNum > 80 ? 'CRITICAL' : 'OPERATIONAL'}
        trend={cpuNum > 70 ? 'up' : 'down'}
      />
      <MetricCard
        label="Memory Reserves"
        value={mem} unit="%"
        icon={Database}
        color={memNum > 90 ? 'danger' : memNum > 75 ? 'amber' : 'purple'}
        sublabel="Swap virtual"
        subvalue={memNum > 80 ? 'OOM RISK' : 'BUFFER FREE'}
        trend={memNum > 70 ? 'up' : 'down'}
      />
      <MetricCard
        label="Disk Partition"
        value={disk} unit="%"
        icon={HardDrive}
        color={diskNum > 90 ? 'danger' : diskNum > 75 ? 'amber' : 'pink'}
        sublabel="Mount volume"
        subvalue="[C:] STABLE"
        trend="minus"
      />
      <MetricCard
        label="Active Connections"
        value={net} unit=" sockets"
        icon={Network}
        color={breached ? 'danger' : 'green'}
        sublabel="Traffic speed"
        subvalue={`${traffic} Mbps`}
        trend={breached ? 'up' : 'minus'}
      />
    </div>
  );
}
