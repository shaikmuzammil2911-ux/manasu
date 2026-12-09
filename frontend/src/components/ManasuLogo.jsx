import React from 'react';

export function ManasuHeartEmblem({ size = 86 }) {
  return (
    <div style={{ position: 'relative', width: size, height: size, display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}>
      <svg width={size} height={size} viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="silverFrame" x1="15" y1="15" x2="105" y2="105" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="55%" stopColor="#DDE7FF" />
            <stop offset="100%" stopColor="#FFC33D" />
          </linearGradient>
          <radialGradient id="blueCrystal" cx="45%" cy="35%" r="60%">
            <stop offset="0%" stopColor="#60A5FA" />
            <stop offset="45%" stopColor="#0755D9" />
            <stop offset="100%" stopColor="#071B66" />
          </radialGradient>
          <linearGradient id="goldOrbit" x1="5" y1="60" x2="115" y2="60" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#38BDF8" />
            <stop offset="50%" stopColor="#FFC33D" />
            <stop offset="100%" stopColor="#F42BBE" />
          </linearGradient>
        </defs>
        {/* Golden Orbital Ring */}
        <ellipse
          cx="60"
          cy="62"
          rx="54"
          ry="19"
          transform="rotate(-12 60 62)"
          stroke="url(#goldOrbit)"
          strokeWidth="3"
          opacity="0.92"
        />
        {/* Outer Silver/Gold Heart */}
        <path
          d="M60 100C60 100 18 72.5 18 42.5C18 28.5 29 18 42.5 18C50.6 18 56.8 22.3 60 27.6C63.2 22.3 69.4 18 77.5 18C91 18 102 28.5 102 42.5C102 72.5 60 100 60 100Z"
          fill="url(#silverFrame)"
          stroke="#FFFFFF"
          strokeWidth="2"
        />
        {/* Inner Royal Blue Heart */}
        <path
          d="M60 88C60 88 29 66.8 29 44.5C29 34.8 36.8 27.5 46 27.5C52 27.5 57.2 30.8 60 35.3C62.8 30.8 68 27.5 74 27.5C83.2 27.5 91 34.8 91 44.5C91 66.8 60 88 60 88Z"
          fill="url(#blueCrystal)"
        />
        {/* Specular highlight */}
        <ellipse cx="46" cy="40" rx="8" ry="4" transform="rotate(-25 46 40)" fill="#FFFFFF" opacity="0.45" />
      </svg>
    </div>
  );
}

export function ManasuWordmark({ size = 34, showTagline = true }) {
  return (
    <div style={{ textAlign: 'center', lineHeight: 1.1 }}>
      <div
        style={{
          fontFamily: "'Outfit', sans-serif",
          fontSize: size,
          fontWeight: 800,
          letterSpacing: '-0.5px',
          color: '#FFFFFF',
          textShadow: '0 4px 16px rgba(7, 27, 102, 0.65)',
          display: 'inline-flex',
          alignItems: 'center',
          gap: 6
        }}
      >
        <span>Manasu</span>
        <span style={{ color: '#F42BBE', fontSize: size * 0.65, filter: 'drop-shadow(0 2px 8px rgba(244,43,190,0.8))' }}>♥</span>
      </div>
      {showTagline && (
        <div
          style={{
            marginTop: 6,
            fontSize: 12.5,
            fontWeight: 600,
            color: '#E9EFFF',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 6
          }}
        >
          <span>Connect</span>
          <span style={{ color: '#F42BBE' }}>♥</span>
          <span>Chat</span>
          <span style={{ color: '#F42BBE' }}>♥</span>
          <span>Make Friends</span>
        </div>
      )}
    </div>
  );
}
