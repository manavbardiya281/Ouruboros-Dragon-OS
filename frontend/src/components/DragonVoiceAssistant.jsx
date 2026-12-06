import React, { useState, useEffect, useRef } from 'react';
import { Mic, MicOff, Volume2, VolumeX, Sparkles } from 'lucide-react';

export default function DragonVoiceAssistant({
  onCommandTriggered = () => {},
  onSpeechCompleted = () => {},
  apiBase,
  projectId = 1
}) {
  const API_BASE = apiBase || "http://127.0.0.1:8000/api";
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState("");
  const [response, setResponse] = useState("");
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [voiceMuted, setVoiceMuted] = useState(false);
  
  const recognitionRef = useRef(null);
  const synthRef = useRef(window.speechSynthesis);

  // Initialize Speech Recognition
  useEffect(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SpeechRecognition) {
      const rec = new SpeechRecognition();
      rec.continuous = false;
      rec.interimResults = false;
      rec.lang = 'en-US';

      rec.onstart = () => {
        setIsListening(true);
        setTranscript("Listening...");
      };

      rec.onresult = async (event) => {
        const text = event.results[0][0].transcript;
        setTranscript(text);
        
        // Send command to Dragon Chat API
        try {
          const res = await fetch(`${API_BASE}/dragon/chat`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ message: text, project_id: projectId })
          });
          if (res.ok) {
            const data = await res.json();
            setResponse(data.response);
            
            // Trigger speech
            speak(data.response);

            // Execute client-side triggers if action is returned
            if (data.action) {
              onCommandTriggered(data.action);
            }
          }
        } catch (err) {
          console.error("Chat API error:", err);
          setResponse("Error connecting to my core processor.");
        }
      };

      rec.onerror = (e) => {
        console.error("Speech error:", e);
        setIsListening(false);
        setTranscript("Speech interrupted.");
      };

      rec.onend = () => {
        setIsListening(false);
      };

      recognitionRef.current = rec;
    }
  }, [onCommandTriggered]);

  const toggleListening = () => {
    if (!recognitionRef.current) {
      alert("Web Speech API is not supported in this browser. Please try Chrome or Edge.");
      return;
    }

    if (isListening) {
      recognitionRef.current.stop();
    } else {
      // Cancel active speech first
      if (synthRef.current) {
        synthRef.current.cancel();
        setIsSpeaking(false);
      }
      recognitionRef.current.start();
    }
  };

  const speak = (text) => {
    if (!synthRef.current || voiceMuted) return;

    // Stop current speaking
    synthRef.current.cancel();

    const utterance = new SpeechSynthesisUtterance(text);
    
    // Attempt to select a deeper voice (often Google US English or Microsoft David)
    const voices = synthRef.current.getVoices();
    const deepVoice = voices.find(v => v.name.includes("Google") || v.name.includes("Natural") || v.name.includes("David")) || voices[0];
    if (deepVoice) {
      utterance.voice = deepVoice;
    }

    // Set voice properties to make it sound like a slow cyber dragon
    utterance.pitch = 0.45; // lower pitch
    utterance.rate = 0.75;  // slower speech rate
    utterance.volume = 1;

    utterance.onstart = () => setIsSpeaking(true);
    utterance.onend = () => {
      setIsSpeaking(false);
      onSpeechCompleted();
    };
    utterance.onerror = () => setIsSpeaking(false);

    synthRef.current.speak(utterance);
  };

  return (
    <div className="glass-panel p-4 rounded-xl border border-gray-800 flex flex-col md:flex-row items-center gap-4 w-full">
      
      {/* Microphone controls */}
      <div className="flex items-center gap-3">
        <button
          onClick={toggleListening}
          className={`w-12 h-12 rounded-full flex items-center justify-center transition-all ${
            isListening
              ? 'bg-red-500 text-white critical-pulse border-red-400'
              : 'bg-cyber-purple/20 border border-cyber-purple/50 text-cyber-accent hover:bg-cyber-purple/40 hover:scale-105'
          }`}
        >
          {isListening ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
        </button>

        <button
          onClick={() => {
            setVoiceMuted(!voiceMuted);
            if (!voiceMuted && synthRef.current) {
              synthRef.current.cancel();
              setIsSpeaking(false);
            }
          }}
          className="p-2 rounded-lg border border-gray-800 bg-gray-900/40 text-gray-400 hover:text-white"
          title={voiceMuted ? "Unmute Voice Synth" : "Mute Voice Synth"}
        >
          {voiceMuted ? <VolumeX className="w-4 h-4 text-red-500" /> : <Volume2 className="w-4 h-4" />}
        </button>
      </div>

      {/* Voice Subtitles / Visualizer */}
      <div className="flex-1 w-full text-left font-mono">
        <div className="flex items-center justify-between">
          <span className="text-[10px] text-gray-500 uppercase tracking-widest flex items-center gap-1.5">
            <Sparkles className="w-3 h-3 text-cyber-accent" /> VOICE COMMAND INTERACTION
          </span>
          {isSpeaking && (
            <span className="text-[9px] text-cyber-purple font-bold tracking-widest animate-pulse">
              🐉 DRAGON IS SPEAKING
            </span>
          )}
        </div>

        <div className="mt-1 bg-black/40 border border-gray-800/40 px-3 py-2.5 rounded-lg min-h-[52px]">
          {transcript && (
            <p className="text-[11px] text-gray-400">
              <span className="text-cyber-accent font-bold">User:</span> "{transcript}"
            </p>
          )}
          {response && (
            <p className="text-xs text-cyber-purple mt-1 flex items-start gap-1">
              <span className="text-purple-400 font-bold flex-shrink-0">Dragon:</span>
              <span className="text-purple-300 font-bold font-sans tracking-wide leading-relaxed">
                {response}
              </span>
            </p>
          )}
          {!transcript && !response && (
            <p className="text-[11px] text-gray-500 italic mt-0.5">
              Click microphone and say "Simulate Port Scan" or "Reset System" to test voice control...
            </p>
          )}
        </div>
      </div>

      {/* Futuristic Waveform Visualizer */}
      {isListening && (
        <div className="flex items-end gap-1 px-4 h-8 animate-pulse">
          <div className="w-[3px] bg-red-400 rounded waveform-bar" style={{ animationDelay: "0.1s" }} />
          <div className="w-[3px] bg-red-500 rounded waveform-bar" style={{ animationDelay: "0.4s" }} />
          <div className="w-[3px] bg-red-600 rounded waveform-bar" style={{ animationDelay: "0.2s" }} />
          <div className="w-[3px] bg-red-500 rounded waveform-bar" style={{ animationDelay: "0.5s" }} />
          <div className="w-[3px] bg-red-400 rounded waveform-bar" style={{ animationDelay: "0.3s" }} />
        </div>
      )}
      {isSpeaking && (
        <div className="flex items-end gap-1 px-4 h-8 animate-pulse">
          <div className="w-[3px] bg-purple-400 rounded waveform-bar" style={{ animationDelay: "0.2s" }} />
          <div className="w-[3px] bg-purple-500 rounded waveform-bar" style={{ animationDelay: "0.5s" }} />
          <div className="w-[3px] bg-magenta-600 rounded waveform-bar" style={{ animationDelay: "0.1s" }} />
          <div className="w-[3px] bg-purple-500 rounded waveform-bar" style={{ animationDelay: "0.4s" }} />
          <div className="w-[3px] bg-purple-400 rounded waveform-bar" style={{ animationDelay: "0.3s" }} />
        </div>
      )}

    </div>
  );
}
