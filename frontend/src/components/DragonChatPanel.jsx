import React, { useState, useEffect, useRef } from 'react';
import { X, Send, Sparkles, AlertTriangle, ShieldCheck, Activity, Cpu, Monitor } from 'lucide-react';

export default function DragonChatPanel({
  isOpen = false,
  onClose = () => {},
  systemHealth = 100,
  onCommandTriggered = () => {},
  apiBase,
  projectId = 1
}) {
  const API_BASE = apiBase || "http://127.0.0.1:8000/api";
  const [messages, setMessages] = useState([
    {
      id: 1,
      sender: "dragon",
      text: "Greetings, Operator. I have analyzed possible timelines. Three critical threat factors require administrative oversight. Ready to initiate defensive actions.",
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }
  ]);
  const [inputVal, setInputVal] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const chatEndRef = useRef(null);

  // Auto-scroll chat to bottom
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isOpen]);

  if (!isOpen) return null;

  const handleSendMessage = async (textToSend) => {
    const text = textToSend || inputVal;
    if (!text.trim()) return;

    // Add user message
    const userMsg = {
      id: Math.random(),
      sender: "user",
      text,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };
    setMessages(prev => [...prev, userMsg]);
    if (!textToSend) setInputVal("");
    setIsLoading(true);

    try {
      const res = await fetch(`${API_BASE}/dragon/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: text, project_id: projectId })
      });
      if (res.ok) {
        const data = await res.json();
        
        // Add dragon response
        const dragonMsg = {
          id: Math.random(),
          sender: "dragon",
          text: data.response,
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        };
        setMessages(prev => [...prev, dragonMsg]);

        // Speak aloud
        speakDragonVoice(data.response);

        // Action trigger
        if (data.action) {
          onCommandTriggered(data.action);
        }
      }
    } catch (err) {
      console.error("Chat error:", err);
      setMessages(prev => [
        ...prev,
        {
          id: Math.random(),
          sender: "dragon",
          text: "Critical communications link failure. Speech synthesizer offline.",
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const speakDragonVoice = (text) => {
    if (!window.speechSynthesis) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    const voices = window.speechSynthesis.getVoices();
    const deepVoice = voices.find(v => v.name.includes("Google") || v.name.includes("Natural") || v.name.includes("David")) || voices[0];
    if (deepVoice) utterance.voice = deepVoice;
    utterance.pitch = 0.45;
    utterance.rate = 0.75;
    window.speechSynthesis.speak(utterance);
  };

  const suggestions = [
    "Why is system health low?",
    "Simulate ransomware attack",
    "Show threat level",
    "Show future timelines",
    "Reset system simulations"
  ];

  return (
    <div className="fixed inset-y-0 right-0 z-50 w-full sm:w-[460px] bg-cyber-bg/95 backdrop-blur-xl border-l border-cyber-purple/50 shadow-2xl flex flex-col transition-all duration-300 animate-fadeIn">
      
      {/* Hologram CRT Screen Scanlines */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden z-0 opacity-20">
        <div className="absolute inset-0 bg-[linear-gradient(rgba(18,16,16,0)_50%,rgba(0,0,0,0.3)_50%)] bg-[size:100%_4px]" />
        <div className="absolute top-0 left-0 w-full h-[3px] bg-cyber-purple shadow-[0_0_20px_#9437ff] animate-scanline pointer-events-none" />
      </div>

      {/* Header */}
      <div className="relative z-10 p-5 border-b border-cyber-purple/35 flex justify-between items-center bg-gray-950/70">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded bg-cyber-purple/10 border border-cyber-purple/40 flex items-center justify-center text-cyber-purple animate-pulse">
            <Monitor className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-extrabold font-mono text-xs text-white tracking-widest flex items-center gap-1.5">
              🐉 DRAGON INTERFACE <span className="text-[8px] bg-red-500/20 text-red-400 border border-red-500/30 px-1 rounded">SECURE_LINK</span>
            </h3>
            <p className="text-[9px] text-cyber-purple font-mono uppercase tracking-widest mt-0.5">Holographic Speech Terminal</p>
          </div>
        </div>
        <button
          onClick={onClose}
          className="p-1.5 rounded-lg border border-gray-800 bg-gray-900/60 text-gray-400 hover:text-white transition-all hover:border-cyber-purple"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Radar sweeping visual HUD */}
      <div className="relative z-10 mx-5 mt-4 p-3 bg-black/40 border border-cyber-purple/20 rounded-xl flex items-center gap-3">
        <div className="relative w-12 h-12 rounded-full border border-cyber-purple/30 flex items-center justify-center flex-shrink-0 overflow-hidden bg-purple-950/10">
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-cyber-purple/10 to-transparent rotate-45 animate-spin" />
          <Activity className="w-5 h-5 text-cyber-purple animate-pulse" />
        </div>
        <div className="font-mono text-[9px] text-gray-400">
          <div>SPEECH TRANSLATOR: <span className="text-cyber-accent font-bold">ACTIVE</span></div>
          <div>ROCm BENCHMARK: <span className="text-cyber-success font-bold">1,824 INFERENCES/S</span></div>
        </div>
      </div>

      {/* Messages area */}
      <div className="relative z-10 flex-1 overflow-y-auto p-5 space-y-5">
        {messages.map(msg => (
          <div key={msg.id} className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-[85%] rounded-xl p-3.5 text-xs leading-relaxed border ${
              msg.sender === 'user'
                ? 'bg-cyber-purple/10 border-cyber-purple/35 text-white rounded-br-none font-mono shadow-glow-purple'
                : 'bg-black/80 border-cyber-purple/20 text-purple-200 rounded-bl-none font-mono font-medium tracking-wide shadow-inner'
            }`}>
              <div className="flex items-center justify-between gap-4 mb-1.5 text-[9px] text-gray-500 font-bold uppercase tracking-wider">
                <span className={msg.sender === 'user' ? 'text-cyber-accent' : 'text-cyber-purple'}>
                  {msg.sender === 'user' ? 'Operator' : 'Ouroboros OS'}
                </span>
                <span>{msg.time}</span>
              </div>
              <p className="whitespace-pre-line leading-relaxed">{msg.text}</p>
            </div>
          </div>
        ))}
        {isLoading && (
          <div className="flex justify-start">
            <div className="bg-black/60 border border-cyber-purple/20 rounded-xl p-3 rounded-bl-none text-xs text-gray-500 font-mono animate-pulse flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-cyber-purple animate-ping" />
              Ingesting timeline matrices on Radeon core...
            </div>
          </div>
        )}
        <div ref={chatEndRef} />
      </div>

      {/* Suggestion Chips */}
      <div className="relative z-10 p-3 border-t border-gray-800/60 bg-gray-950/40 flex flex-wrap gap-1.5 max-h-[110px] overflow-y-auto">
        {suggestions.map((sug, i) => (
          <button
            key={i}
            onClick={() => handleSendMessage(sug)}
            className="text-[9px] font-mono font-bold text-cyber-accent bg-cyber-accent/5 border border-cyber-accent/25 hover:bg-cyber-accent/15 hover:border-cyber-accent rounded px-2.5 py-1.5 transition-all"
          >
            {sug}
          </button>
        ))}
      </div>

      {/* Input Form */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleSendMessage();
        }}
        className="relative z-10 p-5 border-t border-cyber-purple/25 bg-gray-950/60 flex gap-2"
      >
        <input
          type="text"
          value={inputVal}
          onChange={(e) => setInputVal(e.target.value)}
          placeholder="Inject command or query OS..."
          className="flex-1 text-xs font-mono bg-gray-950 border border-cyber-purple/25 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-cyber-purple focus:ring-1 focus:ring-cyber-purple transition-all"
        />
        <button
          type="submit"
          disabled={!inputVal.trim() || isLoading}
          className="bg-cyber-purple/20 border border-cyber-purple/50 text-cyber-accent hover:bg-cyber-purple/40 px-4 rounded-lg flex items-center justify-center transition-all disabled:opacity-40 disabled:cursor-not-allowed"
        >
          <Send className="w-3.5 h-3.5" />
        </button>
      </form>

    </div>
  );
}
