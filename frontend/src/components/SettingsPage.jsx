import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  Settings, Server, Plus, Trash2, ExternalLink, RefreshCw,
  Wifi, WifiOff, Clock, Globe, Zap, CheckCircle, XCircle,
  AlertCircle, ChevronDown, ChevronUp, Gauge, Palette, Save
} from 'lucide-react';

// ─── OUROBOROS DRAGON SVG BACKGROUND ───
// Inspired by the dark ink-wash ouroboros serpent reference image
function OuroborosDragonBackground({ allOnline, hasOffline }) {
  const glowColor = hasOffline
    ? 'rgba(255, 0, 85, 0.35)'
    : allOnline
    ? 'rgba(0, 240, 255, 0.2)'
    : 'rgba(148, 55, 255, 0.15)';

  const glowColorInner = hasOffline
    ? 'rgba(255, 0, 85, 0.6)'
    : allOnline
    ? 'rgba(0, 240, 255, 0.4)'
    : 'rgba(148, 55, 255, 0.3)';

  return (
    <div className="ouroboros-bg-container">
      {/* Smoke / mist particles */}
      <div className="smoke-particle smoke-1" />
      <div className="smoke-particle smoke-2" />
      <div className="smoke-particle smoke-3" />
      <div className="smoke-particle smoke-4" />
      <div className="smoke-particle smoke-5" />
      <div className="smoke-particle smoke-6" />

      {/* The rotating ouroboros dragon */}
      <div className="ouroboros-dragon-wrapper">
        <svg
          viewBox="0 0 500 500"
          xmlns="http://www.w3.org/2000/svg"
          className="ouroboros-dragon-svg"
        >
          <defs>
            {/* Glow filter */}
            <filter id="dragonGlow" x="-50%" y="-50%" width="200%" height="200%">
              <feGaussianBlur stdDeviation="6" result="blur" />
              <feFlood floodColor={glowColorInner} result="color" />
              <feComposite in="color" in2="blur" operator="in" result="shadow" />
              <feMerge>
                <feMergeNode in="shadow" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>

            {/* Outer glow */}
            <filter id="outerGlow" x="-80%" y="-80%" width="260%" height="260%">
              <feGaussianBlur stdDeviation="18" result="blur" />
              <feFlood floodColor={glowColor} result="color" />
              <feComposite in="color" in2="blur" operator="in" result="glow" />
              <feMerge>
                <feMergeNode in="glow" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>

            {/* Scale texture */}
            <pattern id="scales" x="0" y="0" width="12" height="12" patternUnits="userSpaceOnUse">
              <path d="M6 0 Q12 6 6 12 Q0 6 6 0Z" fill="none" stroke="rgba(255,255,255,0.04)" strokeWidth="0.5"/>
            </pattern>
          </defs>

          {/* Outer mystical ring glow */}
          <circle cx="250" cy="250" r="195" fill="none" stroke={glowColor} strokeWidth="1.5" opacity="0.3" filter="url(#outerGlow)" />
          <circle cx="250" cy="250" r="185" fill="none" stroke={glowColor} strokeWidth="0.5" opacity="0.2" strokeDasharray="8,16" className="ouroboros-ring-spin" />

          {/* Main dragon body — circular ouroboros path */}
          <g filter="url(#dragonGlow)">
            {/* Dragon body — thick main serpent form */}
            <path
              d="
                M 250 65
                C 355 65, 435 145, 435 250
                C 435 355, 355 435, 250 435
                C 145 435, 65 355, 65 250
                C 65 145, 140 70, 230 65
              "
              fill="none"
              stroke="#1a1a2e"
              strokeWidth="38"
              strokeLinecap="round"
              opacity="0.9"
            />

            {/* Body detail — slightly thinner with color */}
            <path
              d="
                M 250 65
                C 355 65, 435 145, 435 250
                C 435 355, 355 435, 250 435
                C 145 435, 65 355, 65 250
                C 65 145, 140 70, 230 65
              "
              fill="none"
              stroke="#0d0d1a"
              strokeWidth="30"
              strokeLinecap="round"
            />

            {/* Scale overlay texture */}
            <path
              d="
                M 250 65
                C 355 65, 435 145, 435 250
                C 435 355, 355 435, 250 435
                C 145 435, 65 355, 65 250
                C 65 145, 140 70, 230 65
              "
              fill="none"
              stroke="url(#scales)"
              strokeWidth="28"
              strokeLinecap="round"
              opacity="0.5"
            />

            {/* Spine ridge line */}
            <path
              d="
                M 250 65
                C 355 65, 435 145, 435 250
                C 435 355, 355 435, 250 435
                C 145 435, 65 355, 65 250
                C 65 145, 140 70, 230 65
              "
              fill="none"
              stroke="rgba(148, 55, 255, 0.15)"
              strokeWidth="2"
              strokeLinecap="round"
              strokeDasharray="4,8"
            />

            {/* Dragon Head — at the top, facing right to eat the tail */}
            <g transform="translate(240, 52)">
              {/* Head shape */}
              <path
                d="M 0 0 C 5 -18, 35 -20, 42 -8 C 48 2, 45 18, 35 22 C 28 25, 8 20, 0 15 Z"
                fill="#0d0d1a"
                stroke="#1a1a2e"
                strokeWidth="2"
              />
              {/* Upper jaw detail */}
              <path
                d="M 5 2 C 12 -12, 32 -14, 38 -5"
                fill="none"
                stroke="rgba(148, 55, 255, 0.2)"
                strokeWidth="1.5"
              />
              {/* Lower jaw */}
              <path
                d="M 5 12 C 15 20, 30 18, 35 14"
                fill="none"
                stroke="rgba(148, 55, 255, 0.15)"
                strokeWidth="1"
              />
              {/* Eye */}
              <circle cx="20" cy="2" r="4" fill={hasOffline ? '#ff0055' : allOnline ? '#00f0ff' : '#9437ff'} className="dragon-eye-glow" />
              <circle cx="20" cy="2" r="2" fill="#ffffff" opacity="0.9" />
              {/* Nostril smoke wisps */}
              <path d="M 40 -2 Q 48 -8, 52 -4" fill="none" stroke="rgba(255,255,255,0.1)" strokeWidth="1" className="nostril-smoke" />
              <path d="M 40 2 Q 50 -2, 54 2" fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="0.8" className="nostril-smoke-2" />
            </g>

            {/* Tail tip — the end being consumed, at the top-left */}
            <g transform="translate(218, 62)">
              <path
                d="M 22 8 C 18 4, 8 2, 0 5 C -4 8, -2 14, 4 12 C 8 10, 16 10, 22 8"
                fill="#0d0d1a"
                stroke="#1a1a2e"
                strokeWidth="1.5"
              />
              {/* Tail barbs */}
              <path d="M 2 5 L -4 0 M 6 4 L 2 -1 M 10 5 L 7 1" fill="none" stroke="rgba(148,55,255,0.2)" strokeWidth="0.8" />
            </g>

            {/* Body segment details — spinal ridges along the circle */}
            {[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map((angle, i) => {
              const rad = (angle * Math.PI) / 180;
              const cx = 250 + 185 * Math.cos(rad);
              const cy = 250 + 185 * Math.sin(rad);
              const innerX = 250 + 170 * Math.cos(rad);
              const innerY = 250 + 170 * Math.sin(rad);
              const outerX = 250 + 200 * Math.cos(rad);
              const outerY = 250 + 200 * Math.sin(rad);
              return (
                <g key={i}>
                  {/* Spine spike */}
                  <line
                    x1={innerX} y1={innerY}
                    x2={outerX} y2={outerY}
                    stroke="rgba(148, 55, 255, 0.12)"
                    strokeWidth="1.5"
                  />
                  {/* Scale dot */}
                  <circle cx={cx} cy={cy} r="1.5" fill="rgba(148, 55, 255, 0.1)" />
                </g>
              );
            })}

            {/* Belly segments — inner curve detail */}
            {[15, 45, 75, 105, 135, 165, 195, 225, 255, 285, 315, 345].map((angle, i) => {
              const rad = (angle * Math.PI) / 180;
              const x1 = 250 + 168 * Math.cos(rad);
              const y1 = 250 + 168 * Math.sin(rad);
              const x2 = 250 + 175 * Math.cos(rad + 0.08);
              const y2 = 250 + 175 * Math.sin(rad + 0.08);
              return (
                <line key={i} x1={x1} y1={y1} x2={x2} y2={y2}
                  stroke="rgba(255,255,255,0.03)" strokeWidth="6" strokeLinecap="round"
                />
              );
            })}
          </g>

          {/* Center mystical rune */}
          <g opacity="0.15">
            <circle cx="250" cy="250" r="60" fill="none" stroke={glowColor} strokeWidth="0.5" />
            <circle cx="250" cy="250" r="40" fill="none" stroke={glowColor} strokeWidth="0.3" strokeDasharray="3,6" className="ouroboros-inner-spin" />
            <text x="250" y="256" textAnchor="middle" fill={glowColor} fontSize="16" fontFamily="monospace" opacity="0.6">∞</text>
          </g>
        </svg>
      </div>
    </div>
  );
}

// ─── SETTINGS PAGE COMPONENT ───
export default function SettingsPage({ apiBase, onApiBaseChange }) {
  // Port manager state
  const [projects, setProjects] = useState(() => {
    try {
      const saved = localStorage.getItem('ouroboros_projects');
      return saved ? JSON.parse(saved) : [
        { id: 1, name: 'Ouroboros Backend', host: 'localhost', port: 8000, status: 'unknown', responseTime: null },
        { id: 2, name: 'Ouroboros Frontend', host: 'localhost', port: 5173, status: 'unknown', responseTime: null },
      ];
    } catch { return []; }
  });

  const [newProject, setNewProject] = useState({ name: '', host: 'localhost', port: '' });
  const [isCheckingAll, setIsCheckingAll] = useState(false);
  const [settingsExpanded, setSettingsExpanded] = useState(false);
  const [localApiBase, setLocalApiBase] = useState(apiBase || 'http://127.0.0.1:8000/api');
  const [pollingInterval, setPollingInterval] = useState(() => {
    return parseInt(localStorage.getItem('ouroboros_polling') || '2', 10);
  });
  const [autoCheck, setAutoCheck] = useState(() => {
    return localStorage.getItem('ouroboros_autocheck') !== 'false';
  });

  const nextId = useRef(Math.max(0, ...projects.map(p => p.id)) + 1);

  // Persist projects
  useEffect(() => {
    localStorage.setItem('ouroboros_projects', JSON.stringify(projects));
  }, [projects]);

  // Persist settings
  useEffect(() => {
    localStorage.setItem('ouroboros_polling', String(pollingInterval));
  }, [pollingInterval]);

  useEffect(() => {
    localStorage.setItem('ouroboros_autocheck', String(autoCheck));
  }, [autoCheck]);

  // Check a single port
  const checkPort = useCallback(async (projectId) => {
    const project = projects.find(p => p.id === projectId);
    if (!project) return;

    setProjects(prev => prev.map(p =>
      p.id === projectId ? { ...p, status: 'checking' } : p
    ));

    try {
      const res = await fetch(`${localApiBase}/port-check`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ host: project.host, port: project.port })
      });
      if (res.ok) {
        const data = await res.json();
        setProjects(prev => prev.map(p =>
          p.id === projectId ? {
            ...p,
            status: data.online ? 'online' : 'offline',
            responseTime: data.response_time_ms
          } : p
        ));
      } else {
        setProjects(prev => prev.map(p =>
          p.id === projectId ? { ...p, status: 'error' } : p
        ));
      }
    } catch {
      setProjects(prev => prev.map(p =>
        p.id === projectId ? { ...p, status: 'error' } : p
      ));
    }
  }, [projects, localApiBase]);

  // Check all ports
  const checkAllPorts = useCallback(async () => {
    setIsCheckingAll(true);
    setProjects(prev => prev.map(p => ({ ...p, status: 'checking' })));

    try {
      const targets = projects.map(p => ({ host: p.host, port: p.port }));
      const res = await fetch(`${localApiBase}/port-check/bulk`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ targets })
      });
      if (res.ok) {
        const data = await res.json();
        setProjects(prev => prev.map((p, i) => ({
          ...p,
          status: data.results[i]?.online ? 'online' : 'offline',
          responseTime: data.results[i]?.response_time_ms
        })));
      }
    } catch {
      setProjects(prev => prev.map(p => ({ ...p, status: 'error' })));
    }
    setIsCheckingAll(false);
  }, [projects, localApiBase]);

  // Auto-check on mount & interval
  useEffect(() => {
    if (projects.length > 0 && autoCheck) {
      checkAllPorts();
      const interval = setInterval(checkAllPorts, pollingInterval * 1000);
      return () => clearInterval(interval);
    }
  }, [autoCheck, pollingInterval]); // Intentionally not adding checkAllPorts to avoid infinite loop

  // Add project
  const addProject = () => {
    if (!newProject.name.trim() || !newProject.port) return;
    const id = nextId.current++;
    setProjects(prev => [...prev, {
      id,
      name: newProject.name.trim(),
      host: newProject.host.trim() || 'localhost',
      port: parseInt(newProject.port, 10),
      status: 'unknown',
      responseTime: null
    }]);
    setNewProject({ name: '', host: 'localhost', port: '' });

    // Auto-check the new port
    setTimeout(() => checkPort(id), 300);
  };

  // Remove project
  const removeProject = (id) => {
    setProjects(prev => prev.filter(p => p.id !== id));
  };

  // Open project in browser
  const openProject = (project) => {
    const proto = project.port === 443 ? 'https' : 'http';
    window.open(`${proto}://${project.host}:${project.port}`, '_blank');
  };

  // Status helpers
  const getStatusIcon = (status) => {
    switch (status) {
      case 'online': return <CheckCircle className="w-4 h-4 text-cyber-success" />;
      case 'offline': return <XCircle className="w-4 h-4 text-cyber-danger" />;
      case 'checking': return <RefreshCw className="w-4 h-4 text-cyber-warning animate-spin" />;
      case 'error': return <AlertCircle className="w-4 h-4 text-cyber-danger" />;
      default: return <Clock className="w-4 h-4 text-gray-500" />;
    }
  };

  const getStatusBadge = (status) => {
    const styles = {
      online: 'bg-cyber-success/10 border-cyber-success/30 text-cyber-success',
      offline: 'bg-cyber-danger/10 border-cyber-danger/30 text-cyber-danger',
      checking: 'bg-cyber-warning/10 border-cyber-warning/30 text-cyber-warning',
      error: 'bg-cyber-danger/10 border-cyber-danger/30 text-cyber-danger',
      unknown: 'bg-gray-800/40 border-gray-700 text-gray-500',
    };
    const labels = {
      online: 'ONLINE',
      offline: 'OFFLINE',
      checking: 'CHECKING...',
      error: 'ERROR',
      unknown: 'UNKNOWN'
    };
    return (
      <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border text-[9px] font-mono font-bold uppercase tracking-widest ${styles[status] || styles.unknown}`}>
        {getStatusIcon(status)}
        {labels[status] || 'UNKNOWN'}
      </span>
    );
  };

  // Compute totals for dragon mood
  const onlineCount = projects.filter(p => p.status === 'online').length;
  const offlineCount = projects.filter(p => p.status === 'offline' || p.status === 'error').length;
  const allOnline = projects.length > 0 && onlineCount === projects.length;
  const hasOffline = offlineCount > 0;

  const handleSaveApiBase = () => {
    if (onApiBaseChange) onApiBaseChange(localApiBase);
    localStorage.setItem('ouroboros_api_base', localApiBase);
  };

  return (
    <div className="relative min-h-[80vh] animate-fadeIn">
      {/* ─── ANIMATED OUROBOROS DRAGON BACKGROUND ─── */}
      <OuroborosDragonBackground allOnline={allOnline} hasOffline={hasOffline} />

      {/* ─── CONTENT LAYER ─── */}
      <div className="relative z-10 flex flex-col gap-6">

        {/* Page Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-cyber-purple/15 border border-cyber-purple/30 flex items-center justify-center">
              <Settings className="w-5 h-5 text-cyber-purple" />
            </div>
            <div>
              <h2 className="text-lg font-extrabold text-white tracking-tight font-mono flex items-center gap-2">
                SETTINGS
                <span className="text-[9px] bg-cyber-purple/20 border border-cyber-purple/40 text-cyber-purple px-1.5 py-0.5 rounded font-mono tracking-widest">
                  PORT MONITOR
                </span>
              </h2>
              <p className="text-[11px] text-gray-500 font-mono">
                Manage project connections · Monitor service health
              </p>
            </div>
          </div>

          {/* Summary badges */}
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-cyber-success/8 border border-cyber-success/25 text-cyber-success font-mono text-[10px] font-bold">
              <Wifi className="w-3 h-3" />
              {onlineCount} ONLINE
            </div>
            {offlineCount > 0 && (
              <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-cyber-danger/8 border border-cyber-danger/25 text-cyber-danger font-mono text-[10px] font-bold animate-pulse">
                <WifiOff className="w-3 h-3" />
                {offlineCount} OFFLINE
              </div>
            )}
            <button
              onClick={checkAllPorts}
              disabled={isCheckingAll}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg border font-mono text-[10px] font-bold uppercase tracking-wider transition-all ${
                isCheckingAll
                  ? 'bg-cyber-warning/10 border-cyber-warning/30 text-cyber-warning'
                  : 'bg-cyber-accent/10 border-cyber-accent/30 text-cyber-accent hover:bg-cyber-accent/20'
              }`}
            >
              <RefreshCw className={`w-3 h-3 ${isCheckingAll ? 'animate-spin' : ''}`} />
              {isCheckingAll ? 'SCANNING...' : 'CHECK ALL'}
            </button>
          </div>
        </div>

        {/* ─── PROJECT PORT MANAGER ─── */}
        <div className="settings-glass rounded-xl p-5">
          <h3 className="text-[11px] font-bold text-cyber-accent uppercase tracking-widest font-mono mb-4 flex items-center gap-2">
            <Server className="w-4 h-4" />
            PROJECT PORT MONITOR
            <span className="text-gray-600 font-normal lowercase tracking-normal ml-1">
              — {projects.length} project{projects.length !== 1 ? 's' : ''} tracked
            </span>
          </h3>

          {/* Add new project form */}
          <div className="flex flex-col sm:flex-row gap-2 mb-4 p-3 rounded-lg bg-black/30 border border-gray-800/50">
            <input
              type="text"
              placeholder="Project Name"
              value={newProject.name}
              onChange={e => setNewProject(p => ({ ...p, name: e.target.value }))}
              className="flex-1 min-w-0 px-3 py-2 rounded-lg bg-gray-950/80 border border-gray-800 text-white text-xs font-mono placeholder-gray-600 focus:outline-none focus:border-cyber-accent/50 transition-all"
              onKeyDown={e => e.key === 'Enter' && addProject()}
            />
            <input
              type="text"
              placeholder="Host"
              value={newProject.host}
              onChange={e => setNewProject(p => ({ ...p, host: e.target.value }))}
              className="w-full sm:w-32 px-3 py-2 rounded-lg bg-gray-950/80 border border-gray-800 text-white text-xs font-mono placeholder-gray-600 focus:outline-none focus:border-cyber-accent/50 transition-all"
              onKeyDown={e => e.key === 'Enter' && addProject()}
            />
            <input
              type="number"
              placeholder="Port"
              value={newProject.port}
              onChange={e => setNewProject(p => ({ ...p, port: e.target.value }))}
              className="w-full sm:w-24 px-3 py-2 rounded-lg bg-gray-950/80 border border-gray-800 text-white text-xs font-mono placeholder-gray-600 focus:outline-none focus:border-cyber-accent/50 transition-all"
              onKeyDown={e => e.key === 'Enter' && addProject()}
            />
            <button
              onClick={addProject}
              disabled={!newProject.name.trim() || !newProject.port}
              className="flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg bg-cyber-purple/20 border border-cyber-purple/40 text-cyber-purple hover:bg-cyber-purple/30 disabled:opacity-30 disabled:cursor-not-allowed font-mono text-xs font-bold uppercase tracking-wider transition-all"
            >
              <Plus className="w-3.5 h-3.5" />
              ADD
            </button>
          </div>

          {/* Project list */}
          <div className="flex flex-col gap-2">
            {projects.length === 0 && (
              <div className="text-center py-8 text-gray-600 font-mono text-xs">
                No projects tracked yet. Add a project above to start monitoring.
              </div>
            )}
            {projects.map(project => (
              <div
                key={project.id}
                className={`group flex flex-col sm:flex-row items-start sm:items-center gap-3 p-3 rounded-lg border transition-all duration-300 ${
                  project.status === 'online'
                    ? 'bg-cyber-success/3 border-cyber-success/15 hover:border-cyber-success/30'
                    : project.status === 'offline' || project.status === 'error'
                    ? 'bg-cyber-danger/3 border-cyber-danger/15 hover:border-cyber-danger/30'
                    : 'bg-gray-900/30 border-gray-800/40 hover:border-gray-700/60'
                }`}
              >
                {/* Project info */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className={`w-2 h-2 rounded-full flex-shrink-0 ${
                      project.status === 'online' ? 'bg-cyber-success shadow-glow-success' :
                      project.status === 'offline' || project.status === 'error' ? 'bg-cyber-danger shadow-glow-danger animate-pulse' :
                      project.status === 'checking' ? 'bg-cyber-warning animate-pulse' :
                      'bg-gray-600'
                    }`} />
                    <span className="text-sm font-bold text-white truncate">{project.name}</span>
                  </div>
                  <div className="flex items-center gap-2 mt-1">
                    <span className="text-[10px] font-mono text-gray-400">
                      <Globe className="w-3 h-3 inline mr-1" />
                      {project.host}:{project.port}
                    </span>
                    {project.responseTime != null && (
                      <span className="text-[9px] font-mono text-cyber-accent">
                        <Zap className="w-2.5 h-2.5 inline mr-0.5" />
                        {project.responseTime}ms
                      </span>
                    )}
                  </div>
                </div>

                {/* Status badge */}
                <div className="flex-shrink-0">
                  {getStatusBadge(project.status)}
                </div>

                {/* Actions */}
                <div className="flex items-center gap-1.5 flex-shrink-0">
                  <button
                    onClick={() => checkPort(project.id)}
                    className="p-2 rounded-lg hover:bg-gray-800/60 text-gray-500 hover:text-cyber-accent transition-all"
                    title="Check status"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 ${project.status === 'checking' ? 'animate-spin' : ''}`} />
                  </button>
                  <button
                    onClick={() => openProject(project)}
                    className="p-2 rounded-lg hover:bg-gray-800/60 text-gray-500 hover:text-cyber-success transition-all"
                    title="Open in browser"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => removeProject(project.id)}
                    className="p-2 rounded-lg hover:bg-cyber-danger/15 text-gray-600 hover:text-cyber-danger transition-all opacity-0 group-hover:opacity-100"
                    title="Remove"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* ─── GENERAL SETTINGS (Collapsible) ─── */}
        <div className="settings-glass rounded-xl overflow-hidden">
          <button
            onClick={() => setSettingsExpanded(!settingsExpanded)}
            className="w-full flex items-center justify-between px-5 py-4 hover:bg-white/[0.02] transition-all"
          >
            <h3 className="text-[11px] font-bold text-cyber-accent uppercase tracking-widest font-mono flex items-center gap-2">
              <Gauge className="w-4 h-4" />
              GENERAL SETTINGS
            </h3>
            {settingsExpanded
              ? <ChevronUp className="w-4 h-4 text-gray-500" />
              : <ChevronDown className="w-4 h-4 text-gray-500" />
            }
          </button>

          {settingsExpanded && (
            <div className="px-5 pb-5 flex flex-col gap-5 animate-fadeIn border-t border-gray-800/40">
              {/* API Base URL */}
              <div className="pt-4">
                <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest font-mono mb-2 block">
                  API Base URL
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={localApiBase}
                    onChange={e => setLocalApiBase(e.target.value)}
                    className="flex-1 px-3 py-2 rounded-lg bg-gray-950/80 border border-gray-800 text-white text-xs font-mono placeholder-gray-600 focus:outline-none focus:border-cyber-accent/50 transition-all"
                  />
                  <button
                    onClick={handleSaveApiBase}
                    className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-cyber-accent/15 border border-cyber-accent/30 text-cyber-accent hover:bg-cyber-accent/25 font-mono text-xs font-bold uppercase tracking-wider transition-all"
                  >
                    <Save className="w-3.5 h-3.5" />
                    SAVE
                  </button>
                </div>
                <p className="text-[9px] text-gray-600 font-mono mt-1.5">
                  Default: http://127.0.0.1:8000/api · Used for all backend communication
                </p>
              </div>

              {/* Polling Interval */}
              <div>
                <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest font-mono mb-2 flex items-center justify-between">
                  <span>STATUS POLL INTERVAL</span>
                  <span className="text-cyber-accent">{pollingInterval}s</span>
                </label>
                <input
                  type="range"
                  min="2"
                  max="30"
                  value={pollingInterval}
                  onChange={e => setPollingInterval(parseInt(e.target.value, 10))}
                  className="w-full h-1.5 rounded-lg appearance-none bg-gray-800 cursor-pointer accent-cyber-purple"
                />
                <div className="flex justify-between text-[8px] font-mono text-gray-600 mt-1">
                  <span>2s (Real-time)</span>
                  <span>30s (Battery Saver)</span>
                </div>
              </div>

              {/* Auto-check toggle */}
              <div className="flex items-center justify-between">
                <div>
                  <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest font-mono">
                    AUTO-CHECK PORTS
                  </label>
                  <p className="text-[9px] text-gray-600 font-mono mt-0.5">
                    Automatically monitor port status at the configured interval
                  </p>
                </div>
                <button
                  onClick={() => setAutoCheck(!autoCheck)}
                  className={`relative w-11 h-6 rounded-full transition-all duration-300 ${
                    autoCheck
                      ? 'bg-cyber-purple shadow-glow-purple'
                      : 'bg-gray-800 border border-gray-700'
                  }`}
                >
                  <span className={`absolute top-0.5 w-5 h-5 rounded-full transition-all duration-300 ${
                    autoCheck
                      ? 'left-[22px] bg-white'
                      : 'left-0.5 bg-gray-600'
                  }`} />
                </button>
              </div>
            </div>
          )}
        </div>

        {/* ─── QUICK REFERENCE ─── */}
        <div className="settings-glass rounded-xl p-5">
          <h3 className="text-[11px] font-bold text-purple-400 uppercase tracking-widest font-mono mb-3 flex items-center gap-2">
            <Palette className="w-4 h-4" />
            COMMON PORTS REFERENCE
          </h3>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-2">
            {[
              { name: 'React Dev', port: 3000 },
              { name: 'Vite', port: 5173 },
              { name: 'Next.js', port: 3000 },
              { name: 'FastAPI', port: 8000 },
              { name: 'Express', port: 3001 },
              { name: 'Django', port: 8000 },
              { name: 'Flask', port: 5000 },
              { name: 'PostgreSQL', port: 5432 },
              { name: 'MySQL', port: 3306 },
              { name: 'MongoDB', port: 27017 },
              { name: 'Redis', port: 6379 },
              { name: 'Nginx', port: 80 },
            ].map((ref, i) => (
              <button
                key={i}
                onClick={() => setNewProject({ name: ref.name, host: 'localhost', port: String(ref.port) })}
                className="flex flex-col items-center gap-1 p-2.5 rounded-lg bg-black/25 border border-gray-800/40 hover:border-cyber-purple/40 hover:bg-cyber-purple/5 transition-all cursor-pointer group"
              >
                <span className="text-[10px] font-bold text-gray-300 group-hover:text-white transition-colors">{ref.name}</span>
                <span className="text-[9px] font-mono text-gray-600 group-hover:text-cyber-purple transition-colors">:{ref.port}</span>
              </button>
            ))}
          </div>
          <p className="text-[9px] text-gray-600 font-mono mt-2">
            Click a port to auto-fill the add form above
          </p>
        </div>

      </div>
    </div>
  );
}
