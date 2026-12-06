import React from 'react';

export default function OuroborosLogo({ className = "w-10 h-10", pulse = true }) {
  return (
    <div className={`relative flex items-center justify-center ${className}`}>
      {/* Glow rings */}
      <div className={`absolute inset-0 rounded-full bg-cyan-500/10 blur-md transition-all duration-1000 ${pulse ? 'animate-pulse scale-110' : ''}`} />
      
      {/* Styled SVG Infinity Loop */}
      <svg
        viewBox="0 0 100 50"
        xmlns="http://www.w3.org/2000/svg"
        className={`w-full h-full text-cyber-accent fill-none stroke-current stroke-[4] transition-all duration-300 ${pulse ? 'infinity-logo-glow' : ''}`}
      >
        {/* Infinite Loop Path */}
        <path
          d="M 30,25 C 10,5 5,45 30,25 C 55,5 90,5 70,25 C 50,45 10,45 30,25 Z"
          strokeLinecap="round"
          strokeLinejoin="round"
          className={pulse ? "animate-[dash_4s_linear_infinite]" : ""}
          style={{
            strokeDasharray: "200",
            strokeDashoffset: pulse ? "0" : "0",
          }}
        />
        
        {/* Head/tail overlay points representing self-optimizing feedback */}
        <circle cx="30" cy="25" r="3" fill="#00ff66" className={pulse ? "animate-ping" : ""} />
        <circle cx="70" cy="25" r="3" fill="#ff0055" />
      </svg>
    </div>
  );
}
