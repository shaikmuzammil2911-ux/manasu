import React from 'react';
import { AntiGravityFloat } from './MotionPrimitives';

export function ManasuHeartEmblem({ size = 86, fullCard = false }) {
  if (fullCard) {
    return (
      <AntiGravityFloat distance={10} duration={4.2}>
        <div
          style={{
            width: size,
            height: size,
            borderRadius: 28,
            overflow: 'hidden',
            border: '2.5px solid rgba(255, 195, 61, 0.85)',
            boxShadow: '0 14px 40px rgba(7, 27, 102, 0.55), 0 0 28px rgba(244, 43, 190, 0.45)',
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            background: '#071B66'
          }}
        >
          <img
            src="/manasu-logo.png"
            alt="Manasu Logo"
            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
          />
        </div>
      </AntiGravityFloat>
    );
  }

  return (
    <AntiGravityFloat distance={6} duration={3.8}>
      <div
        style={{
          width: size,
          height: size,
          borderRadius: '50%',
          overflow: 'hidden',
          border: '2px solid rgba(255, 195, 61, 0.85)',
          boxShadow: '0 6px 18px rgba(7, 27, 102, 0.45), 0 0 14px rgba(244, 43, 190, 0.35)',
          display: 'inline-flex',
          alignItems: 'center',
          justifyContent: 'center',
          background: '#071B66',
          flexShrink: 0
        }}
      >
        <img
          src="/manasu-logo.png"
          alt="Manasu"
          style={{ width: '115%', height: '115%', objectFit: 'cover', objectPosition: 'center 28%' }}
        />
      </div>
    </AntiGravityFloat>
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
          background: 'linear-gradient(180deg, #FFF7D6 0%, #FFC33D 55%, #F59E0B 100%)',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
          filter: 'drop-shadow(0 4px 12px rgba(7, 27, 102, 0.7))',
          display: 'inline-flex',
          alignItems: 'center',
          gap: 6
        }}
      >
        <span>Manasu</span>
        <span style={{ WebkitTextFillColor: '#F42BBE', fontSize: size * 0.62 }}>♥</span>
      </div>
      {showTagline && (
        <div
          style={{
            marginTop: 6,
            fontSize: 12.5,
            fontWeight: 700,
            color: '#E9EFFF',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 6
          }}
        >
          <span>Connect</span>
          <span style={{ color: '#FFC33D' }}>💛</span>
          <span>Chat</span>
          <span style={{ color: '#FFC33D' }}>💛</span>
          <span>Make Friends</span>
        </div>
      )}
    </div>
  );
}
