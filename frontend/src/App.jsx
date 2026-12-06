import React, { useEffect, useState, useCallback } from 'react';
import OuroborosLogo from './components/OuroborosLogo';
import MetricsGrid from './components/MetricsGrid';
import ChartsPanel from './components/ChartsPanel';
import TimelineSimulator from './components/TimelineSimulator';
import RecommendationList from './components/RecommendationList';
import ThreatDefenseLogs from './components/ThreatDefenseLogs';
import LearningEngine from './components/LearningEngine';
import SystemSimulator from './components/SystemSimulator';
import AgentStatusPanel from './components/AgentStatusPanel';
import WorkflowVisualizer from './components/WorkflowVisualizer';
import AMDResourceMetrics from './components/AMDResourceMetrics';
import LiveEventFeed from './components/LiveEventFeed';
import AIExplainabilityPanel from './components/AIExplainabilityPanel';
import SettingsPage from './components/SettingsPage';
import ConnectorWizard from './components/ConnectorWizard';

// Dragon Core Elements
import DragonCore from './components/DragonCore';
import DragonVoiceAssistant from './components/DragonVoiceAssistant';
import DragonChatPanel from './components/DragonChatPanel';
import DragonMemoryCrystal from './components/DragonMemoryCrystal';

import {
  Shield, Settings, Server, Cpu, Database, RefreshCw,
  AlertTriangle, Activity, Route, Info, Wifi, WifiOff,
  Sparkles, Star, ChevronRight, Zap, FolderOpen, Layers, Plus, Trash2
} from 'lucide-react';

const DEFAULT_API_BASE = "http://127.0.0.1:8000/api";

function getApiBase() {
  try {
    return localStorage.getItem('ouroboros_api_base') || DEFAULT_API_BASE;
  } catch {
    return DEFAULT_API_BASE;
  }
}

export default function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [apiBase, setApiBase] = useState(getApiBase);
  const API_BASE = apiBase;
  const [backendOnline, setBackendOnline] = useState(null);
  const [chatOpen, setChatOpen] = useState(false);
  const [dragonMode, setDragonMode] = useState("normal");

  // Workspaces & Projects State
  const [workspaces, setWorkspaces] = useState([]);
  const [activeWorkspaceId, setActiveWorkspaceId] = useState(1);
  const [projects, setProjects] = useState([]);
  const [activeProjectId, setActiveProjectId] = useState(1);
  const [connectors, setConnectors] = useState([]);
  const [isWizardOpen, setIsWizardOpen] = useState(false);
  const [newWsName, setNewWsName] = useState('');
  const [newProjName, setNewProjName] = useState('');
  const [newProjDesc, setNewProjDesc] = useState('');

  const [engineState, setEngineState] = useState({
    status: "Healthy",
    system_health: 100.0,
    telemetry: {
      cpu_usage: 12.0, memory_usage: 42.0,
      disk_usage: 50.0, network_connections: 10,
      incoming_traffic_mbps: 0.2
    },
    alerts: [],
    threats: [],
    timelines: [],
    best_timeline: "",
    success_rate: 95,
    explainability: {},
    recommended_actions: [],
    learning_stats: {},
    simulator_state: {},
    dreams_state: { dreams_simulated: 14200, weaknesses_found: 18, high_risk_futures: 2 },
    relationship_xp: 0,
    anomaly_risk: 0.05,
    advisor_advice: "",
    agent_statuses: [],
    amd_utilization: {},
    autonomous_mode: false
  });

  const [telemetryHistory, setTelemetryHistory] = useState([]);
  const [hardwareMetrics, setHardwareMetrics] = useState({});
  const [isExecuting, setIsExecuting] = useState(false);
  const [preExecutionHealth, setPreExecutionHealth] = useState(100.0);
  const [autonomousMode, setAutonomousMode] = useState(false);

  // Fetch Workspaces
  const fetchWorkspaces = async () => {
    try {
      const res = await fetch(`${API_BASE}/workspaces`);
      if (res.ok) setWorkspaces(await res.json());
    } catch (_) {}
  };

  // Fetch Projects for Active Workspace
  const fetchProjects = async (wsId) => {
    try {
      const res = await fetch(`${API_BASE}/workspaces/${wsId}/projects`);
      if (res.ok) {
        const data = await res.json();
        setProjects(data);
        if (data.length > 0) {
          // If current selected project isn't in new list, pick first
          if (!data.some(p => p.id === activeProjectId)) {
            setActiveProjectId(data[0].id);
          }
        }
      }
    } catch (_) {}
  };

  // Fetch Connectors for Active Project
  const fetchConnectors = async (pId) => {
    try {
      const res = await fetch(`${API_BASE}/projects/${pId}/connectors`);
      if (res.ok) setConnectors(await res.json());
    } catch (_) {}
  };

  // Workspace creation
  const handleCreateWorkspace = async () => {
    if (!newWsName.trim()) return;
    try {
      const res = await fetch(`${API_BASE}/workspaces`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: newWsName.trim() })
      });
      if (res.ok) {
        const data = await res.json();
        setNewWsName('');
        await fetchWorkspaces();
        setActiveWorkspaceId(data.workspace_id);
      }
    } catch (_) {}
  };

  // Project creation
  const handleCreateProject = async () => {
    if (!newProjName.trim()) return;
    try {
      const res = await fetch(`${API_BASE}/workspaces/${activeWorkspaceId}/projects`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: newProjName.trim(), description: newProjDesc.trim() })
      });
      if (res.ok) {
        const data = await res.json();
        setNewProjName('');
        setNewProjDesc('');
        await fetchProjects(activeWorkspaceId);
        setActiveProjectId(data.project_id);
      }
    } catch (_) {}
  };

  // Project deletion
  const handleDeleteProject = async (pId) => {
    if (pId === 1) return; // Prevent deleting default host
    if (!window.confirm("Are you sure you want to delete this project? All connectors and telemetry history will be removed.")) return;
    try {
      const res = await fetch(`${API_BASE}/projects/${pId}`, { method: 'DELETE' });
      if (res.ok) {
        await fetchProjects(activeWorkspaceId);
      }
    } catch (_) {}
  };

  const fetchStatus = async () => {
    try {
      const res = await fetch(`${API_BASE}/status?project_id=${activeProjectId}`);
      if (res.ok) {
        setEngineState(await res.json());
        setBackendOnline(true);
      }
    } catch (err) {
      setBackendOnline(false);
    }
  };

  const fetchHistory = async () => {
    try {
      const res = await fetch(`${API_BASE}/telemetry/history?project_id=${activeProjectId}`);
      if (res.ok) setTelemetryHistory(await res.json());
    } catch (_) {}
  };

  const fetchHardware = async () => {
    try {
      const res = await fetch(`${API_BASE}/hardware`);
      if (res.ok) setHardwareMetrics(await res.json());
    } catch (_) {}
  };

  // Run workspaces load on mount
  useEffect(() => {
    fetchWorkspaces();
  }, []);

  // Sync projects and connectors
  useEffect(() => {
    fetchProjects(activeWorkspaceId);
  }, [activeWorkspaceId]);

  useEffect(() => {
    fetchConnectors(activeProjectId);
    fetchStatus();
    fetchHistory();
  }, [activeProjectId]);

  useEffect(() => {
    fetchStatus();
    fetchHistory();
    fetchHardware();
    const s = setInterval(fetchStatus, 2000);
    const h = setInterval(fetchHistory, 4000);
    const hw = setInterval(fetchHardware, 3000);
    const conn = setInterval(() => fetchConnectors(activeProjectId), 5000);
    return () => { 
      clearInterval(s); 
      clearInterval(h); 
      clearInterval(hw); 
      clearInterval(conn); 
    };
  }, [activeProjectId]);

  const handleToggleAutonomous = async () => {
    const newMode = !autonomousMode;
    setAutonomousMode(newMode);
    try {
      await fetch(`${API_BASE}/autonomous`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ enabled: newMode })
      });
      fetchStatus();
    } catch (_) {}
  };

  const handleSimulate = async (stressType, enable) => {
    try {
      await fetch(`${API_BASE}/simulate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ stress_type: stressType, enable })
      });
      fetchStatus();
    } catch (_) {}
  };

  const handleReset = async () => {
    try {
      await fetch(`${API_BASE}/reset`, { method: 'POST' });
      fetchStatus();
      fetchHistory();
    } catch (_) {}
  };

  const handleExecuteRemediation = async (actionId, command, submitFeedback = false, rating = true) => {
    if (submitFeedback) {
      try {
        await fetch(`${API_BASE}/feedback`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            action_id: actionId, success: rating,
            pre_health: preExecutionHealth, post_health: engineState.system_health
          })
        });
        fetchStatus();
      } catch (_) {}
      return null;
    }
    setIsExecuting(true);
    setPreExecutionHealth(engineState.system_health);
    try {
      const res = await fetch(`${API_BASE}/remediate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action_id: actionId, command })
      });
      if (res.ok) {
        const result = await res.json();
        setTimeout(fetchStatus, 1000);
        setIsExecuting(false);
        return result;
      }
    } catch (_) {
      setIsExecuting(false);
    }
    return { success: false };
  };

  // XP / Level
  const relationshipXp = engineState.relationship_xp ?? 0;
  const dragonLevel = Math.floor(relationshipXp / 100) + 1;
  const dragonXpProgress = relationshipXp % 100;
  const getGuardianRank = (lvl) => {
    if (lvl >= 10) return "Legendary Protector";
    if (lvl >= 7) return "Sentinel Guardian";
    if (lvl >= 4) return "Threat Warden";
    return "Guardian Cadet";
  };

  const handleVoiceActionTrigger = (action) => {
    if (action === "simulate_ransomware") handleSimulate("ransomware", true);
    else if (action === "simulate_port_scan") handleSimulate("port_scan", true);
    else if (action === "simulate_cpu") handleSimulate("cpu", true);
    else if (action === "reset") { handleReset(); setDragonMode("normal"); }
    else if (action === "oracle") setDragonMode("oracle");
  };

  const handleExecuteTimelinePortal = async (timelineName) => {
    if (engineState.recommended_actions?.length > 0) {
      const action = engineState.recommended_actions[0];
      await handleExecuteRemediation(action.id, action.command);
    } else {
      handleReset();
    }
    setDragonMode("normal");
  };

  // Derive status
  const s = engineState.status;
  const isRage = s === "Breached" || s === "Critical" || engineState.threats?.length > 0;
  const isWarning = s === "Warning";
  const isOracle = dragonMode === "oracle";

  const statusColor = isRage ? "cyber-danger" : isWarning ? "cyber-warning" : "cyber-success";
  const statusText = isRage ? "CRITICAL ANOMALY DETECTED"
    : isWarning ? "TELEMETRY DRIFT WARNING"
    : "ALL SYSTEMS NOMINAL";
  const statusSub = isRage
    ? "IsolationForest: outlier sockets detected. Initiate Gamma Portal."
    : isWarning
    ? "Timeline Engine predicting bottleneck trends."
    : "Local telemetry stable. Dragon dreams engaged.";

  const TABS = [
    { id: 'dashboard', label: '🐉 Dragon OS', icon: <Sparkles className="w-3.5 h-3.5" /> },
    { id: 'orchestration', label: '⚙️ Agent Swarm', icon: <Activity className="w-3.5 h-3.5" /> },
    { id: 'hardware', label: '💎 AMD Hardware', icon: <Cpu className="w-3.5 h-3.5" /> },
    { id: 'settings', label: '⚙️ Settings', icon: <Settings className="w-3.5 h-3.5" /> },
  ];

  return (
    <div className="min-h-screen relative overflow-x-hidden pb-16">

      {/* Ambient overlays for rage/alert/oracle states */}
      {isRage && <div className="rage-screen-overlay" />}
      {isWarning && !isRage && <div className="alert-screen-overlay" />}
      {isOracle && <div className="oracle-screen-overlay" />}

      {/* Cyber Grid Background */}
      <div className="cyber-grid fixed inset-0 pointer-events-none z-0" />

      {/* ─── HEADER ─── */}
      <header className="sticky top-0 z-50 border-b border-white/[0.04] backdrop-blur-2xl" style={{ background: 'rgba(6,8,20,0.92)' }}>
        <div className="max-w-screen-2xl mx-auto px-4 md:px-8 h-16 flex items-center justify-between gap-4">

          {/* Brand */}
          <div className="flex items-center gap-3 flex-shrink-0">
            <div className="relative">
              <div className="absolute inset-0 rounded-xl blur-md opacity-60" style={{ background: 'radial-gradient(circle, rgba(148,55,255,0.5) 0%, transparent 70%)' }} />
              <OuroborosLogo className="w-9 h-9 relative z-10" />
            </div>
            <div>
              <h1 className="text-sm font-black tracking-tight leading-none" style={{ background: 'linear-gradient(90deg, #fff 0%, #c084fc 50%, #00f0ff 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
                PROJECT OUROBOROS
              </h1>
              <p className="text-[9px] text-gray-500 font-mono mt-0.5 hidden sm:block tracking-widest">AUTONOMOUS AI CYBER DEFENSE OS</p>
            </div>
          </div>

          {/* Center nav tabs */}
          <nav className="hidden md:flex items-center gap-0.5 rounded-xl p-1" style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)' }}>
            {TABS.map(tab => (
              <button
                key={tab.id}
                onClick={() => { setActiveTab(tab.id); if (tab.id !== 'dashboard') setDragonMode('normal'); }}
                className={`flex items-center gap-1.5 px-4 py-2 rounded-lg text-[11px] font-bold font-mono uppercase tracking-wider transition-all duration-200 ${
                  activeTab === tab.id
                    ? 'text-[#00f0ff]'
                    : 'text-gray-500 hover:text-gray-300'
                }`}
                style={activeTab === tab.id ? {
                  background: 'linear-gradient(135deg, rgba(148,55,255,0.2) 0%, rgba(0,240,255,0.08) 100%)',
                  border: '1px solid rgba(0,240,255,0.2)',
                  boxShadow: '0 0 16px rgba(0,240,255,0.1)'
                } : {}}
              >
                {tab.icon}
                {tab.label}
              </button>
            ))}
          </nav>

          {/* Right badges */}
          <div className="flex items-center gap-2 flex-shrink-0">
            {/* Dragon XP */}
            <div className="hidden lg:flex flex-col items-end gap-1 px-3 py-1.5 rounded-lg" style={{ background: 'rgba(148,55,255,0.08)', border: '1px solid rgba(148,55,255,0.2)' }}>
              <div className="flex items-center gap-1 text-[#c084fc] font-mono text-[9px] font-bold">
                <Star className="w-3 h-3 fill-current" />
                LVL {dragonLevel} · {getGuardianRank(dragonLevel)}
              </div>
              <div className="w-28 h-0.5 rounded-full overflow-hidden" style={{ background: 'rgba(148,55,255,0.15)' }}>
                <div className="h-full rounded-full transition-all duration-700" style={{ width: `${dragonXpProgress}%`, background: 'linear-gradient(90deg, #9437ff, #f472b6)' }} />
              </div>
            </div>

            {/* Backend status pill */}
            <div className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full font-mono text-[9px] font-bold transition-all ${
              backendOnline === null ? 'text-gray-400' :
              backendOnline ? 'text-[#00ff66]' : 'text-[#ff0055] animate-pulse'
            }`} style={{ background: backendOnline ? 'rgba(0,255,102,0.08)' : backendOnline === null ? 'rgba(255,255,255,0.04)' : 'rgba(255,0,85,0.08)', border: `1px solid ${backendOnline ? 'rgba(0,255,102,0.25)' : backendOnline === null ? 'rgba(255,255,255,0.08)' : 'rgba(255,0,85,0.25)'}` }}>
              {backendOnline ? <Wifi className="w-3 h-3" /> : <WifiOff className="w-3 h-3" />}
              <span className="hidden sm:inline">{backendOnline === null ? 'CONNECTING' : backendOnline ? 'ONLINE' : 'OFFLINE'}</span>
            </div>

            {/* AMD badge */}
            <div className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-full font-mono text-[9px] font-bold" style={{ background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.2)', color: '#f87171' }}>
              <Cpu className="w-3 h-3" />
              AMD NPU
            </div>
          </div>
        </div>
      </header>

      {/* ─── MAIN ─── */}
      <main className="max-w-screen-2xl mx-auto px-4 md:px-8 pt-6 relative z-10">

        {/* Backend Offline Banner */}
        {backendOnline === false && (
          <div className="mb-6 p-4 rounded-xl border border-cyber-danger/50 bg-cyber-danger/8 flex flex-col sm:flex-row items-start sm:items-center gap-4">
            <WifiOff className="w-7 h-7 text-cyber-danger flex-shrink-0" />
            <div className="flex-1">
              <h2 className="font-extrabold font-mono text-sm text-cyber-danger tracking-wider">BACKEND OFFLINE — ENGINE NOT RUNNING</h2>
              <code className="block text-[11px] font-mono text-cyber-accent bg-gray-950 mt-2 px-3 py-2 rounded border border-gray-800 w-fit">
                cd backend &nbsp;&amp;&amp;&nbsp; python run.py
              </code>
            </div>
          </div>
        )}

        <div className="flex flex-col lg:flex-row gap-6 items-start">

          {/* ─── LEFT SIDEBAR: Workspaces & Projects ─── */}
          <aside className="w-full lg:w-[260px] flex-shrink-0 flex flex-col gap-3">

            {/* ── Workspace Panel ── */}
            <div className="rounded-2xl p-4" style={{ background: 'rgba(6,8,20,0.8)', border: '1px solid rgba(255,255,255,0.06)', backdropFilter: 'blur(20px)' }}>
              {/* Header */}
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <div className="w-6 h-6 rounded-lg flex items-center justify-center" style={{ background: 'rgba(0,240,255,0.1)', border: '1px solid rgba(0,240,255,0.2)' }}>
                    <FolderOpen className="w-3 h-3 text-[#00f0ff]" />
                  </div>
                  <span className="text-[9px] font-black uppercase tracking-[0.18em] text-gray-400 font-mono">Workspace</span>
                </div>
                <div className="h-1.5 w-1.5 rounded-full bg-[#00f0ff] animate-pulse" />
              </div>

              {/* Workspace selector */}
              <select
                value={activeWorkspaceId}
                onChange={e => setActiveWorkspaceId(parseInt(e.target.value))}
                className="w-full px-3 py-2 rounded-xl text-[11px] font-mono text-white focus:outline-none mb-3 transition-all"
                style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', appearance: 'none' }}
              >
                {workspaces.map(ws => (
                  <option key={ws.id} value={ws.id} style={{ background: '#060814' }}>{ws.name}</option>
                ))}
              </select>

              {/* Add workspace */}
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="New workspace..."
                  value={newWsName}
                  onChange={e => setNewWsName(e.target.value)}
                  className="flex-1 min-w-0 px-3 py-1.5 rounded-lg text-[10px] font-mono text-white placeholder-gray-600 focus:outline-none transition-all"
                  style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)' }}
                  onKeyDown={e => e.key === 'Enter' && handleCreateWorkspace()}
                />
                <button
                  onClick={handleCreateWorkspace}
                  className="w-8 h-8 rounded-lg flex items-center justify-center transition-all hover:scale-105 flex-shrink-0"
                  style={{ background: 'rgba(0,240,255,0.1)', border: '1px solid rgba(0,240,255,0.2)', color: '#00f0ff' }}
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* ── Projects Panel ── */}
            <div className="rounded-2xl p-4 flex flex-col" style={{ background: 'rgba(6,8,20,0.8)', border: '1px solid rgba(255,255,255,0.06)', backdropFilter: 'blur(20px)' }}>
              {/* Header */}
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <div className="w-6 h-6 rounded-lg flex items-center justify-center" style={{ background: 'rgba(148,55,255,0.12)', border: '1px solid rgba(148,55,255,0.25)' }}>
                    <Layers className="w-3 h-3 text-[#c084fc]" />
                  </div>
                  <span className="text-[9px] font-black uppercase tracking-[0.18em] text-gray-400 font-mono">Projects</span>
                </div>
                <span className="text-[8px] font-mono px-1.5 py-0.5 rounded-full" style={{ background: 'rgba(148,55,255,0.12)', color: '#c084fc', border: '1px solid rgba(148,55,255,0.2)' }}>{projects.length} ACTIVE</span>
              </div>

              {/* Project cards */}
              <div className="space-y-1.5 max-h-[240px] overflow-y-auto mb-3 pr-0.5">
                {projects.map(proj => (
                  <div
                    key={proj.id}
                    onClick={() => setActiveProjectId(proj.id)}
                    className="group flex items-center justify-between px-3 py-2.5 rounded-xl cursor-pointer transition-all duration-200"
                    style={activeProjectId === proj.id ? {
                      background: 'linear-gradient(135deg, rgba(148,55,255,0.15) 0%, rgba(0,240,255,0.05) 100%)',
                      border: '1px solid rgba(148,55,255,0.35)',
                      boxShadow: '0 0 20px rgba(148,55,255,0.1)'
                    } : {
                      background: 'rgba(255,255,255,0.02)',
                      border: '1px solid rgba(255,255,255,0.05)'
                    }}
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <div className="w-2 h-2 rounded-full flex-shrink-0" style={{ background: activeProjectId === proj.id ? '#c084fc' : '#374151' }} />
                      <span className={`text-[11px] font-semibold truncate ${activeProjectId === proj.id ? 'text-white' : 'text-gray-500'}`}>{proj.name}</span>
                    </div>
                    {proj.id !== 1 && (
                      <button
                        onClick={(e) => { e.stopPropagation(); handleDeleteProject(proj.id); }}
                        className="opacity-0 group-hover:opacity-100 ml-1 p-0.5 rounded transition-all flex-shrink-0"
                        style={{ color: '#ff0055' }}
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    )}
                  </div>
                ))}
              </div>

              {/* Add project */}
              <div className="pt-3 flex flex-col gap-2" style={{ borderTop: '1px solid rgba(255,255,255,0.05)' }}>
                <input
                  type="text"
                  placeholder="Project name"
                  value={newProjName}
                  onChange={e => setNewProjName(e.target.value)}
                  className="w-full px-3 py-1.5 rounded-lg text-[10px] font-mono text-white placeholder-gray-600 focus:outline-none"
                  style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)' }}
                />
                <input
                  type="text"
                  placeholder="Description"
                  value={newProjDesc}
                  onChange={e => setNewProjDesc(e.target.value)}
                  className="w-full px-3 py-1.5 rounded-lg text-[10px] font-mono text-white placeholder-gray-600 focus:outline-none"
                  style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)' }}
                />
                <button
                  onClick={handleCreateProject}
                  className="w-full py-2 rounded-xl text-[10px] font-bold uppercase tracking-wider font-mono transition-all hover:scale-[1.02]"
                  style={{ background: 'linear-gradient(135deg, rgba(148,55,255,0.2) 0%, rgba(0,240,255,0.08) 100%)', border: '1px solid rgba(148,55,255,0.3)', color: '#c084fc' }}
                >
                  + ADD PROJECT
                </button>
              </div>
            </div>
          </aside>

          {/* ─── RIGHT CONTENT: Tabs & Core Observability ─── */}
          <div className="flex-1 min-w-0 w-full flex flex-col gap-6">

            {/* ─── DASHBOARD TAB ─── */}
            {activeTab === 'dashboard' && (
              <div className="flex flex-col gap-6 animate-fadeIn">

                {/* ── ROW 1: Status Strip ── */}
                <div
                  className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 px-5 py-4 rounded-2xl transition-all duration-500"
                  style={{
                    background: isRage
                      ? 'linear-gradient(135deg, rgba(255,0,85,0.08) 0%, rgba(255,0,85,0.03) 100%)'
                      : isWarning
                      ? 'linear-gradient(135deg, rgba(255,170,0,0.08) 0%, rgba(255,170,0,0.02) 100%)'
                      : 'linear-gradient(135deg, rgba(0,255,102,0.05) 0%, rgba(0,240,255,0.02) 100%)',
                    border: isRage ? '1px solid rgba(255,0,85,0.25)' : isWarning ? '1px solid rgba(255,170,0,0.2)' : '1px solid rgba(0,255,102,0.15)',
                    boxShadow: isRage ? '0 0 40px rgba(255,0,85,0.08) inset' : isWarning ? '0 0 40px rgba(255,170,0,0.06) inset' : '0 0 40px rgba(0,255,102,0.04) inset'
                  }}
                >
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0" style={{ background: isRage ? 'rgba(255,0,85,0.15)' : isWarning ? 'rgba(255,170,0,0.12)' : 'rgba(0,255,102,0.1)', border: isRage ? '1px solid rgba(255,0,85,0.3)' : isWarning ? '1px solid rgba(255,170,0,0.25)' : '1px solid rgba(0,255,102,0.2)' }}>
                      <AlertTriangle className={`w-4 h-4 ${isRage ? 'text-[#ff0055]' : isWarning ? 'text-[#ffaa00]' : 'text-[#00ff66]'}`} />
                    </div>
                    <div>
                      <p className={`font-black font-mono text-sm tracking-widest ${isRage ? 'text-[#ff0055]' : isWarning ? 'text-[#ffaa00]' : 'text-[#00ff66]'}`}>{statusText}</p>
                      <p className="text-[11px] text-gray-500 mt-0.5">{statusSub}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-6 font-mono flex-shrink-0">
                    <div className="text-right">
                      <div className="text-[9px] text-gray-600 uppercase tracking-widest mb-1">System Health</div>
                      <div className="text-3xl font-black text-white leading-none">{engineState.system_health}<span className="text-lg text-gray-500">%</span></div>
                    </div>
                    <div className="w-px h-10" style={{ background: 'rgba(255,255,255,0.07)' }} />
                    <div className="text-right">
                      <div className="text-[9px] text-gray-600 uppercase tracking-widest mb-1">Anomaly Risk</div>
                      <div className="text-3xl font-black leading-none" style={{ color: '#00f0ff' }}>
                        {Math.round(engineState.anomaly_risk * 100)}<span className="text-lg text-gray-500">%</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* ── CONNECTOR HEALTH MATRIX ── */}
                <div className="rounded-2xl p-5" style={{ background: 'rgba(6,8,20,0.75)', border: '1px solid rgba(255,255,255,0.06)', backdropFilter: 'blur(20px)' }}>
                  <div className="flex justify-between items-center mb-5">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-xl flex items-center justify-center" style={{ background: 'rgba(0,240,255,0.08)', border: '1px solid rgba(0,240,255,0.2)' }}>
                        <Server className="w-4 h-4 text-[#00f0ff]" />
                      </div>
                      <div>
                        <h3 className="text-xs font-black text-white uppercase tracking-widest">Live Resources</h3>
                        <p className="text-[9px] text-gray-500 font-mono mt-0.5">{connectors.length} connectors active</p>
                      </div>
                    </div>
                    <button
                      onClick={() => setIsWizardOpen(true)}
                      className="flex items-center gap-2 px-4 py-2 rounded-xl font-mono text-[10px] font-bold uppercase tracking-wider transition-all hover:scale-105"
                      style={{ background: 'linear-gradient(135deg, rgba(148,55,255,0.2), rgba(0,240,255,0.08))', border: '1px solid rgba(148,55,255,0.3)', color: '#c084fc' }}
                    >
                      <Plus className="w-3.5 h-3.5" /> Connect Resource
                    </button>
                  </div>

                  {connectors.length === 0 ? (
                    <div className="text-center py-10 rounded-xl" style={{ border: '1px dashed rgba(255,255,255,0.07)' }}>
                      <Server className="w-8 h-8 mx-auto mb-3" style={{ color: 'rgba(255,255,255,0.12)' }} />
                      <p className="text-gray-600 font-mono text-xs">No external resources connected.</p>
                      <p className="text-gray-700 font-mono text-[10px] mt-1">Using local host fallback telemetry.</p>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
                      {connectors.map(conn => {
                        const config = JSON.parse(conn.config_json);
                        const secDetails = conn.security_details ? JSON.parse(conn.security_details) : null;
                        const isOnline = conn.status === 'online';
                        const isOffline = conn.status === 'offline';
                        const secScore = conn.security_score || 0;
                        const secColor = secScore >= 85 ? '#00ff66' : secScore >= 70 ? '#ffaa00' : '#ff0055';
                        return (
                          <div key={conn.id} className="p-4 rounded-xl flex flex-col gap-3 transition-all hover:scale-[1.01]" style={{ background: 'rgba(255,255,255,0.02)', border: `1px solid ${isOnline ? 'rgba(0,255,102,0.12)' : isOffline ? 'rgba(255,0,85,0.12)' : 'rgba(255,170,0,0.12)'}` }}>
                            {/* Top: name + status */}
                            <div className="flex justify-between items-start gap-2">
                              <div className="min-w-0">
                                <span className="text-xs font-bold text-white block truncate">{conn.name}</span>
                                <span className="text-[9px] font-mono truncate block" style={{ color: 'rgba(255,255,255,0.3)' }}>
                                  {config.url || `${config.host}:${config.port}`}
                                </span>
                              </div>
                              <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-[8px] font-black font-mono flex-shrink-0" style={{
                                background: isOnline ? 'rgba(0,255,102,0.1)' : isOffline ? 'rgba(255,0,85,0.1)' : 'rgba(255,170,0,0.1)',
                                border: `1px solid ${isOnline ? 'rgba(0,255,102,0.3)' : isOffline ? 'rgba(255,0,85,0.3)' : 'rgba(255,170,0,0.3)'}`,
                                color: isOnline ? '#00ff66' : isOffline ? '#ff0055' : '#ffaa00'
                              }}>
                                <span className="w-1.5 h-1.5 rounded-full" style={{ background: isOnline ? '#00ff66' : isOffline ? '#ff0055' : '#ffaa00', boxShadow: `0 0 4px ${isOnline ? '#00ff66' : isOffline ? '#ff0055' : '#ffaa00'}` }} />
                                {conn.status.toUpperCase()}
                              </span>
                            </div>

                            {/* Metrics row */}
                            <div className="grid grid-cols-2 gap-2">
                              <div className="rounded-lg p-2" style={{ background: 'rgba(0,240,255,0.04)', border: '1px solid rgba(0,240,255,0.08)' }}>
                                <div className="text-[8px] text-gray-600 font-mono uppercase">Latency</div>
                                <div className="text-xs font-black font-mono" style={{ color: '#00f0ff' }}>{conn.response_time_ms ? `${conn.response_time_ms}ms` : '—'}</div>
                              </div>
                              <div className="rounded-lg p-2" style={{ background: `rgba(${secScore >= 85 ? '0,255,102' : secScore >= 70 ? '255,170,0' : '255,0,85'},0.04)`, border: `1px solid rgba(${secScore >= 85 ? '0,255,102' : secScore >= 70 ? '255,170,0' : '255,0,85'},0.12)` }}>
                                <div className="text-[8px] text-gray-600 font-mono uppercase">Security</div>
                                <div className="text-xs font-black font-mono" style={{ color: secColor }}>{secScore}/100</div>
                              </div>
                            </div>

                            {/* SSL badge */}
                            {secDetails?.ssl && (
                              <div className="px-2 py-1.5 rounded-lg text-[8px] font-mono" style={{ background: 'rgba(0,0,0,0.3)', border: '1px solid rgba(255,255,255,0.05)', color: 'rgba(255,255,255,0.35)' }}>
                                🔒 SSL: {secDetails.ssl.status} · <span style={{ color: secDetails.ssl.days_left > 30 ? '#00ff66' : '#ff0055' }}>{secDetails.ssl.days_left}d remaining</span>
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>

                {/* ── ROW 3: DRAGON HERO ZONE (full-width hero, 3-col) ── */}
                <div className="grid grid-cols-1 xl:grid-cols-[280px_1fr_300px] gap-5 items-start">

                  {/* LEFT COLUMN */}
                  <div className="flex flex-col gap-3">
                    {/* AMD Dragon GPU Vision */}
                    <div className="rounded-2xl p-4" style={{ background: 'rgba(6,8,20,0.8)', border: '1px solid rgba(255,255,255,0.06)', backdropFilter: 'blur(20px)' }}>
                      <div className="flex items-center gap-2 mb-3">
                        <div className="w-6 h-6 rounded-lg flex items-center justify-center" style={{ background: 'rgba(0,240,255,0.1)', border: '1px solid rgba(0,240,255,0.2)' }}>
                          <Cpu className="w-3 h-3 text-[#00f0ff]" />
                        </div>
                        <h4 className="text-[9px] font-black uppercase tracking-[0.18em] text-gray-400 font-mono">Dragon GPU Vision</h4>
                      </div>
                      <div className="grid grid-cols-2 gap-2 text-[10px] font-mono">
                        <div className="rounded-xl p-2.5" style={{ background: 'rgba(0,240,255,0.04)', border: '1px solid rgba(0,240,255,0.1)' }}>
                          <div className="text-[8px] text-gray-600 uppercase tracking-widest">ROCm</div>
                          <div className="text-[#00f0ff] font-black mt-1">RADEON GPU</div>
                        </div>
                        <div className="rounded-xl p-2.5" style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)' }}>
                          <div className="text-[8px] text-gray-600 uppercase tracking-widest">INF FPS</div>
                          <div className="text-white font-black mt-1">1,824</div>
                        </div>
                        <div className="rounded-xl p-2.5 col-span-2" style={{ background: 'rgba(0,255,102,0.04)', border: '1px solid rgba(0,255,102,0.1)' }}>
                          <div className="text-[8px] text-gray-600 uppercase tracking-widest">NPU Engine</div>
                          <div className="text-[#00ff66] font-black mt-1">IsolationForest Active</div>
                        </div>
                      </div>
                    </div>

                    {/* Metrics — single column inside 280px left col */}
                    <MetricsGrid telemetry={engineState.telemetry} status={engineState.status} />

                    {/* Simulator (Only for local host project) */}
                    {activeProjectId === 1 && (
                      <SystemSimulator
                        state={engineState.simulator_state}
                        onSimulate={handleSimulate}
                        onReset={handleReset}
                        autonomousMode={autonomousMode}
                        onToggleAutonomous={handleToggleAutonomous}
                      />
                    )}
                  </div>

                  {/* CENTER COLUMN: Dragon is the HERO */}
                  <div className="flex flex-col gap-4 items-center">

                    {/* Dragon Control Strip */}
                    <div className="flex gap-2 w-full justify-center">
                      <button
                        onClick={() => setDragonMode(dragonMode === "oracle" ? "normal" : "oracle")}
                        className="flex-1 max-w-[200px] py-2.5 rounded-xl font-mono font-bold text-xs uppercase tracking-widest transition-all hover:scale-105"
                        style={dragonMode === "oracle" ? {
                          background: 'linear-gradient(135deg, #9437ff, #c084fc)',
                          border: '1px solid rgba(196,132,252,0.5)',
                          color: '#fff',
                          boxShadow: '0 0 24px rgba(148,55,255,0.4)'
                        } : {
                          background: 'rgba(148,55,255,0.08)',
                          border: '1px solid rgba(148,55,255,0.25)',
                          color: '#c084fc'
                        }}
                      >
                        {dragonMode === "oracle" ? "🔮 Close Portals" : "🔮 Open Portals"}
                      </button>

                      <button
                        onClick={() => setChatOpen(true)}
                        className="flex-1 max-w-[200px] py-2.5 rounded-xl font-mono font-bold text-xs uppercase tracking-widest transition-all hover:scale-105"
                        style={{ background: 'rgba(0,240,255,0.08)', border: '1px solid rgba(0,240,255,0.2)', color: '#00f0ff' }}
                      >
                        💬 Talk to Dragon
                      </button>
                    </div>

                    {/* Dragon Core */}
                    <div className="w-full flex justify-center relative" style={{ minHeight: '560px' }}>
                      <DragonCore
                        cpu={engineState.telemetry.cpu_usage}
                        ram={engineState.telemetry.memory_usage}
                        status={engineState.status}
                        threats={engineState.threats}
                        timelines={engineState.timelines}
                        bestTimeline={engineState.best_timeline}
                        dreamsState={engineState.dreams_state}
                        activeMode={dragonMode}
                        onSelectTimeline={handleExecuteTimelinePortal}
                        onOpenChat={() => setChatOpen(true)}
                      />
                    </div>

                    {/* Voice Assistant */}
                    <div className="w-full">
                      <DragonVoiceAssistant apiBase={API_BASE} onCommandTriggered={handleVoiceActionTrigger} projectId={activeProjectId} />
                    </div>
                  </div>

                  {/* RIGHT COLUMN */}
                  <div className="flex flex-col gap-3">
                    {/* Dragon Dreams Chamber */}
                    <div className="rounded-2xl p-4" style={{ background: 'rgba(6,8,20,0.8)', border: '1px solid rgba(148,55,255,0.12)', backdropFilter: 'blur(20px)' }}>
                      <div className="flex justify-between items-center mb-3">
                        <div className="flex items-center gap-2">
                          <div className="w-6 h-6 rounded-lg flex items-center justify-center" style={{ background: 'rgba(148,55,255,0.12)', border: '1px solid rgba(148,55,255,0.25)' }}>
                            <Activity className="w-3 h-3 text-[#c084fc]" />
                          </div>
                          <h4 className="text-[9px] font-black uppercase tracking-[0.18em] text-gray-400 font-mono">Dragon Dreams</h4>
                        </div>
                        <span className="text-[8px] px-2 py-0.5 rounded-full font-mono font-bold animate-pulse" style={{ background: 'rgba(148,55,255,0.12)', color: '#c084fc', border: '1px solid rgba(148,55,255,0.2)' }}>
                          IDLE INFERENCE
                        </span>
                      </div>
                      <p className="text-[10px] leading-relaxed mb-3" style={{ color: 'rgba(255,255,255,0.3)' }}>
                        When telemetry drifts are absent, Ouroboros dreams of future threat matrices.
                      </p>
                      <div className="grid grid-cols-3 gap-2 text-center font-mono">
                        <div className="rounded-xl p-3" style={{ background: 'rgba(148,55,255,0.06)', border: '1px solid rgba(148,55,255,0.12)' }}>
                          <div className="text-[7px] text-gray-600 uppercase tracking-wider mb-1">Dreams</div>
                          <div className="text-[#c084fc] font-black text-sm">{(engineState.dreams_state?.dreams_simulated || 14283).toLocaleString()}</div>
                        </div>
                        <div className="rounded-xl p-3" style={{ background: 'rgba(245,158,11,0.06)', border: '1px solid rgba(245,158,11,0.12)' }}>
                          <div className="text-[7px] text-gray-600 uppercase tracking-wider mb-1">Weak Pts</div>
                          <div className="text-amber-400 font-black text-sm">{engineState.dreams_state?.weaknesses_found || 21}</div>
                        </div>
                        <div className="rounded-xl p-3" style={{ background: 'rgba(255,0,85,0.06)', border: '1px solid rgba(255,0,85,0.12)' }}>
                          <div className="text-[7px] text-gray-600 uppercase tracking-wider mb-1">High Risk</div>
                          <div className="text-[#ff0055] font-black text-sm">{engineState.dreams_state?.high_risk_futures || 2}</div>
                        </div>
                      </div>
                    </div>

                    <RecommendationList
                      recommendations={engineState.recommended_actions}
                      advisorAdvice={engineState.advisor_advice}
                      onExecute={handleExecuteRemediation}
                      isExecuting={isExecuting}
                    />

                    <AIExplainabilityPanel
                      explainability={engineState.explainability || {}}
                      bestTimeline={engineState.best_timeline}
                      successRate={engineState.success_rate ?? 95}
                      decisionReasoning={""}
                    />
                  </div>
                </div>

                {/* ── ROW 4: Charts ── */}
                <ChartsPanel history={telemetryHistory} timelines={engineState.timelines} />

                {/* ── ROW 5: Memory · Threats · Learning ── */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <DragonMemoryCrystal />
                  <ThreatDefenseLogs threats={engineState.threats} status={engineState.status} />
                  <LearningEngine stats={engineState.learning_stats} />
                </div>

              </div>
            )}

            {/* ─── ORCHESTRATION TAB ─── */}
            {activeTab === 'orchestration' && (
              <div className="flex flex-col gap-6 animate-fadeIn">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <AgentStatusPanel agents={engineState.agent_statuses} />
                  <WorkflowVisualizer
                    status={engineState.status}
                    hasAlerts={engineState.alerts.length > 0}
                    hasThreats={engineState.threats.length > 0}
                  />
                </div>
                <LiveEventFeed status={engineState.status} simulatorState={engineState.simulator_state} />
              </div>
            )}

            {/* ─── HARDWARE TAB ─── */}
            {activeTab === 'hardware' && (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 animate-fadeIn">
                <div className="md:col-span-2">
                  <AMDResourceMetrics
                    metrics={Object.keys(hardwareMetrics).length > 0 ? hardwareMetrics : engineState.amd_utilization}
                  />
                </div>
                <div className="flex flex-col gap-6">
                  <AIExplainabilityPanel
                    explainability={engineState.explainability || {}}
                    bestTimeline={engineState.best_timeline}
                    successRate={engineState.success_rate ?? 95}
                  />
                  <div className="glass-panel p-5 rounded-xl">
                    <h4 className="text-sm font-bold text-white uppercase tracking-wider mb-3 font-mono flex items-center gap-1.5">
                      <Info className="w-4 h-4 text-cyber-accent" /> ROCm Execution
                    </h4>
                    <ul className="text-xs text-gray-400 font-mono space-y-2 list-disc list-inside">
                      <li>Telemetry analysis on Ryzen AI NPU core.</li>
                      <li>Multi-timeline sims on Radeon GPU cores.</li>
                      <li>Ollama queries local GPU for Llama 3.</li>
                      <li>1000+ timelines parallel vs 100 on CPU.</li>
                    </ul>
                    <div className="p-3 rounded bg-cyber-purple/5 border border-cyber-purple/20 mt-4 text-[10px] text-cyber-purple font-mono">
                      COMPUTE: OPTIMIZED LOCAL PIPELINE (SECURE)
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* ─── SETTINGS TAB ─── */}
            {activeTab === 'settings' && (
              <div className="animate-fadeIn">
                <SettingsPage
                  apiBase={API_BASE}
                  onApiBaseChange={(newBase) => {
                    setApiBase(newBase);
                    localStorage.setItem('ouroboros_api_base', newBase);
                  }}
                />
              </div>
            )}

          </div>
        </div>

        {/* Connector Wizard Modal */}
        <ConnectorWizard
          isOpen={isWizardOpen}
          onClose={() => setIsWizardOpen(false)}
          projectId={activeProjectId}
          onConnectorAdded={() => fetchConnectors(activeProjectId)}
          apiBase={API_BASE}
        />

        {/* ─── MOBILE NAV (bottom) ─── */}
        <div className="md:hidden fixed bottom-0 inset-x-0 z-50 border-t border-gray-800 bg-cyber-bg/95 backdrop-blur-lg flex">
          {TABS.map(tab => (
            <button
              key={tab.id}
              onClick={() => { setActiveTab(tab.id); if (tab.id !== 'dashboard') setDragonMode('normal'); }}
              className={`flex-1 py-3 text-[9px] font-bold font-mono uppercase tracking-wider flex flex-col items-center gap-1 transition-all ${
                activeTab === tab.id ? 'text-cyber-accent' : 'text-gray-600'
              }`}
            >
              {tab.icon}
              {tab.label.split(' ').slice(1).join(' ')}
            </button>
          ))}
        </div>

      </main>

      {/* Dragon Chat Drawer */}
      <DragonChatPanel
        isOpen={chatOpen}
        onClose={() => setChatOpen(false)}
        systemHealth={engineState.system_health}
        onCommandTriggered={handleVoiceActionTrigger}
        apiBase={API_BASE}
        projectId={activeProjectId}
      />
    </div>
  );
}
