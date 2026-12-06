import React from 'react';
import { ResponsiveContainer, AreaChart, Area, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend } from 'recharts';
import { Activity, Route } from 'lucide-react';

export default function ChartsPanel({ history = [], timelines = [] }) {
  // 1. Prepare Telemetry History Chart Data
  const telemetryData = history.map((item, idx) => ({
    name: idx,
    cpu: item.cpu_usage,
    memory: item.memory_usage,
    timestamp: new Date(item.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })
  }));

  // 2. Prepare Multi-Timeline Projection Chart Data
  // Ticks represent minutes: 0, 2, 4, 6, 8, 10
  const timelineTicks = [0, 2, 4, 6, 8, 10];
  const simulationChartData = timelineTicks.map((minutes, idx) => {
    const dataPoint = { name: `+${minutes}m` };
    
    // Find progressions for each timeline
    timelines.forEach(sim => {
      const name = sim.timeline_name;
      const progression = sim.health_progression || [];
      const val = progression[idx] !== undefined ? progression[idx] : 100;
      
      if (name.includes("Timeline A")) {
        dataPoint["Status Quo (Do Nothing)"] = val;
      } else if (name.includes("Timeline B")) {
        dataPoint["Conservative Mitigation"] = val;
      } else if (name.includes("Timeline C")) {
        dataPoint["Aggressive Remediation"] = val;
      }
    });

    return dataPoint;
  });

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 z-10 relative">
      
      {/* Real-time Telemetry Trend */}
      <div className="glass-panel p-5 rounded-xl border border-gray-800">
        <div className="flex items-center gap-2 mb-4 border-b border-gray-800 pb-3">
          <Activity className="w-5 h-5 text-cyber-accent animate-pulse" />
          <h4 className="text-md font-semibold text-white tracking-wide">REAL-TIME SYSTEM METRICS FLOW</h4>
        </div>
        
        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={telemetryData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="colorCpu" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#00f0ff" stopOpacity={0.2}/>
                  <stop offset="95%" stopColor="#00f0ff" stopOpacity={0.0}/>
                </linearGradient>
                <linearGradient id="colorMem" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#9437ff" stopOpacity={0.2}/>
                  <stop offset="95%" stopColor="#9437ff" stopOpacity={0.0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
              <XAxis dataKey="timestamp" stroke="rgba(255,255,255,0.4)" tick={{ fontSize: 9 }} hide={telemetryData.length === 0} />
              <YAxis domain={[0, 100]} stroke="rgba(255,255,255,0.4)" tick={{ fontSize: 10 }} />
              <Tooltip 
                contentStyle={{ background: '#0a1020', border: '1px solid rgba(42, 60, 100, 0.6)', borderRadius: '8px' }}
                labelStyle={{ color: '#aaa', fontSize: 11 }}
                itemStyle={{ color: '#fff', fontSize: 12 }}
              />
              <Legend verticalAlign="top" height={36} iconType="circle" wrapperStyle={{ fontSize: 11 }} />
              <Area type="monotone" name="CPU Usage (%)" dataKey="cpu" stroke="#00f0ff" strokeWidth={2} fillOpacity={1} fill="url(#colorCpu)" />
              <Area type="monotone" name="RAM Usage (%)" dataKey="memory" stroke="#9437ff" strokeWidth={2} fillOpacity={1} fill="url(#colorMem)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Multi-Timeline Projections */}
      <div className="glass-panel p-5 rounded-xl border border-gray-800">
        <div className="flex items-center gap-2 mb-4 border-b border-gray-800 pb-3">
          <Route className="w-5 h-5 text-cyber-success" />
          <h4 className="text-md font-semibold text-white tracking-wide">MULTI-TIMELINE FUTURE FORECASTS</h4>
        </div>
        
        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={simulationChartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
              <XAxis dataKey="name" stroke="rgba(255,255,255,0.4)" tick={{ fontSize: 10 }} />
              <YAxis domain={[0, 100]} label={{ value: 'Projected Health (%)', angle: -90, position: 'insideLeft', offset: 5, fill: 'rgba(255,255,255,0.4)', fontSize: 10 }} stroke="rgba(255,255,255,0.4)" tick={{ fontSize: 10 }} />
              <Tooltip 
                contentStyle={{ background: '#0a1020', border: '1px solid rgba(42, 60, 100, 0.6)', borderRadius: '8px' }}
                itemStyle={{ fontSize: 12 }}
              />
              <Legend verticalAlign="top" height={36} iconType="plainline" wrapperStyle={{ fontSize: 11 }} />
              
              <Line 
                type="monotone" 
                name="Status Quo (Do Nothing)" 
                dataKey="Status Quo (Do Nothing)" 
                stroke="#ff0055" 
                strokeDasharray="5 5"
                strokeWidth={2} 
                dot={{ r: 3 }}
              />
              
              <Line 
                type="monotone" 
                name="Conservative Mitigation" 
                dataKey="Conservative Mitigation" 
                stroke="#ffaa00" 
                strokeDasharray="4 4"
                strokeWidth={2} 
                dot={{ r: 3 }}
              />
              
              <Line 
                type="monotone" 
                name="Aggressive Remediation" 
                dataKey="Aggressive Remediation" 
                stroke="#00ff66" 
                strokeWidth={3} 
                dot={{ r: 4 }}
                activeDot={{ r: 6 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

    </div>
  );
}
