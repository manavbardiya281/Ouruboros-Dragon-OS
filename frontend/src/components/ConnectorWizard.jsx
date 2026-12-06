import React, { useState } from 'react';
import {
  Globe, Server, Database, Cpu, Shield, Plus, X,
  Save, AlertTriangle, Key, Terminal, Cloud, HelpCircle
} from 'lucide-react';

export default function ConnectorWizard({ isOpen, onClose, projectId, onConnectorAdded, apiBase }) {
  const [type, setType] = useState('frontend'); // frontend, backend, database, prometheus, docker, ssh, cloud
  const [name, setName] = useState('');
  const [config, setConfig] = useState({
    url: '',
    host: 'localhost',
    port: '',
    database: '',
    username: '',
    password: '',
    path: '',
    aws_region: 'us-east-1'
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const handleConfigChange = (key, value) => {
    setConfig(prev => ({ ...prev, [key]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name.trim()) {
      setError('Please provide a name for this connector.');
      return;
    }

    setIsSubmitting(true);
    setError('');

    // Prepare config object depending on type
    let finalConfig = {};
    if (['frontend', 'backend', 'api'].includes(type)) {
      if (!config.url.trim()) {
        setError('URL is required.');
        setIsSubmitting(false);
        return;
      }
      finalConfig = { url: config.url.trim() };
    } else {
      if (!config.port) {
        setError('Port is required.');
        setIsSubmitting(false);
        return;
      }
      finalConfig = {
        host: config.host.trim() || 'localhost',
        port: parseInt(config.port, 10),
        database: config.database.trim(),
        username: config.username.trim()
      };
    }

    try {
      const res = await fetch(`${apiBase}/projects/${projectId}/connectors`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          connector_type: type,
          name: name.trim(),
          config_json: JSON.stringify(finalConfig)
        })
      });

      if (res.ok) {
        onConnectorAdded();
        setName('');
        setConfig({
          url: '',
          host: 'localhost',
          port: '',
          database: '',
          username: '',
          password: '',
          path: '',
          aws_region: 'us-east-1'
        });
        onClose();
      } else {
        const errData = await res.json();
        setError(errData.detail || 'Failed to save connector.');
      }
    } catch (err) {
      setError('Network error. Failed to reach the Ouroboros API.');
    }
    setIsSubmitting(false);
  };

  const getCommonPorts = (connType) => {
    switch (connType) {
      case 'database': return [
        { name: 'PostgreSQL', port: 5432 },
        { name: 'MySQL', port: 3306 },
        { name: 'MongoDB', port: 27017 },
        { name: 'Redis', port: 6379 }
      ];
      case 'prometheus': return [{ name: 'Prometheus Server', port: 9090 }];
      case 'docker': return [{ name: 'Docker TCP Daemon', port: 2375 }];
      case 'ssh': return [{ name: 'SSH Protocol', port: 22 }];
      default: return [];
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-fadeIn">
      <div className="relative w-full max-w-xl settings-glass rounded-2xl overflow-hidden border border-cyber-purple/40">
        
        {/* Header */}
        <div className="flex justify-between items-center px-6 py-4 border-b border-gray-800 bg-cyber-bg/95">
          <div className="flex items-center gap-2">
            <Plus className="w-5 h-5 text-cyber-purple" />
            <h3 className="font-extrabold text-white font-mono tracking-widest text-sm uppercase">CONNECT NEW RESOURCE</h3>
          </div>
          <button onClick={onClose} className="text-gray-500 hover:text-white transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Wizard Form */}
        <form onSubmit={handleSubmit} className="p-6 flex flex-col gap-4 max-h-[80vh] overflow-y-auto">
          {error && (
            <div className="p-3.5 rounded-lg border border-cyber-danger/30 bg-cyber-danger/5 text-cyber-danger font-mono text-xs flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 flex-shrink-0" />
              {error}
            </div>
          )}

          {/* Selector Type */}
          <div>
            <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest font-mono mb-2.5 block">
              RESOURCE CONNECTOR TYPE
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {[
                { id: 'frontend', label: 'Frontend URL', icon: <Globe /> },
                { id: 'backend', label: 'Backend URL', icon: <Server /> },
                { id: 'database', label: 'Database Port', icon: <Database /> },
                { id: 'prometheus', label: 'Prometheus', icon: <Cpu /> },
                { id: 'docker', label: 'Docker Daemon', icon: <Terminal /> },
                { id: 'ssh', label: 'SSH Server', icon: <Key /> },
                { id: 'cloud', label: 'Cloud API', icon: <Cloud /> }
              ].map(item => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => { setType(item.id); setError(''); }}
                  className={`flex flex-col items-center gap-1.5 p-3 rounded-xl border text-[10px] font-bold font-mono transition-all ${
                    type === item.id
                      ? 'bg-cyber-purple/20 border-cyber-purple text-white shadow-glow-purple'
                      : 'bg-black/40 border-gray-800 text-gray-400 hover:border-gray-700 hover:text-white'
                  }`}
                >
                  <div className={`w-5 h-5 ${type === item.id ? 'text-cyber-purple' : 'text-gray-500'}`}>
                    {item.icon}
                  </div>
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          {/* Name */}
          <div>
            <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest font-mono mb-1.5 block">
              RESOURCE/CONNECTOR NAME
            </label>
            <input
              type="text"
              placeholder="e.g. Production Frontend, PostgreSQL Main"
              value={name}
              onChange={e => setName(e.target.value)}
              className="w-full px-3 py-2 rounded-lg bg-gray-950/80 border border-gray-800 text-white text-xs font-mono placeholder-gray-700 focus:outline-none focus:border-cyber-purple/50 transition-all"
            />
          </div>

          {/* Dynamic Configuration Fields */}
          {['frontend', 'backend', 'api'].includes(type) ? (
            <div>
              <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest font-mono mb-1.5 block">
                TARGET HTTPS/HTTP URL
              </label>
              <input
                type="text"
                placeholder="e.g. https://api.production.company.com"
                value={config.url}
                onChange={e => handleConfigChange('url', e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-gray-950/80 border border-gray-800 text-white text-xs font-mono placeholder-gray-700 focus:outline-none focus:border-cyber-purple/50 transition-all"
              />
              <p className="text-[9px] text-gray-600 font-mono mt-1.5 flex items-center gap-1">
                <HelpCircle className="w-3 h-3" />
                {type === 'backend' 
                  ? 'Runs CORS wildcard auditing and endpoint exposure scans (e.g. .env, /docs).'
                  : 'Checks certificate parameters, SSL/TLS safety, and HTTP security headers.'}
              </p>
            </div>
          ) : (
            <div className="flex flex-col gap-3">
              <div className="grid grid-cols-3 gap-2">
                <div className="col-span-2">
                  <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest font-mono mb-1.5 block">
                    HOST IP/DOMAIN
                  </label>
                  <input
                    type="text"
                    value={config.host}
                    onChange={e => handleConfigChange('host', e.target.value)}
                    className="w-full px-3 py-2 rounded-lg bg-gray-950/80 border border-gray-800 text-white text-xs font-mono focus:outline-none focus:border-cyber-purple/50 transition-all"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest font-mono mb-1.5 block">
                    PORT
                  </label>
                  <input
                    type="number"
                    placeholder="e.g. 5432"
                    value={config.port}
                    onChange={e => handleConfigChange('port', e.target.value)}
                    className="w-full px-3 py-2 rounded-lg bg-gray-950/80 border border-gray-800 text-white text-xs font-mono placeholder-gray-700 focus:outline-none focus:border-cyber-purple/50 transition-all"
                  />
                </div>
              </div>

              {/* Port helpers */}
              {getCommonPorts(type).length > 0 && (
                <div className="flex items-center gap-1.5 flex-wrap">
                  <span className="text-[9px] text-gray-600 font-mono">QUICK PORT:</span>
                  {getCommonPorts(type).map((ref, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => handleConfigChange('port', String(ref.port))}
                      className="px-2 py-0.5 rounded border border-gray-800 hover:border-cyber-purple text-[9px] font-mono text-gray-400 hover:text-white bg-black/20"
                    >
                      {ref.name} ({ref.port})
                    </button>
                  ))}
                </div>
              )}

              {type === 'database' && (
                <div>
                  <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest font-mono mb-1.5 block">
                    DATABASE NAME (OPTIONAL)
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. production_db"
                    value={config.database}
                    onChange={e => handleConfigChange('database', e.target.value)}
                    className="w-full px-3 py-2 rounded-lg bg-gray-950/80 border border-gray-800 text-white text-xs font-mono placeholder-gray-700 focus:outline-none focus:border-cyber-purple/50 transition-all"
                  />
                </div>
              )}
            </div>
          )}

          {/* Submit */}
          <div className="flex justify-end gap-2.5 mt-2.5 pt-4 border-t border-gray-950">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg border border-gray-800 text-gray-500 hover:text-white font-mono text-xs font-bold uppercase tracking-wider transition-all"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-cyber-purple border border-cyber-purple text-white shadow-glow-purple font-mono text-xs font-bold uppercase tracking-wider transition-all hover:bg-cyber-purple/80"
            >
              <Save className="w-4 h-4" />
              {isSubmitting ? 'CONNECTING...' : 'SAVE CONNECTOR'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
