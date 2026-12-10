import React from 'react';
import { motion } from 'framer-motion';

const floatingHearts = [
  { id: 1, left: '10%', size: 22, duration: 9, delay: 0, color: '#ff2a85' },
  { id: 2, left: '25%', size: 16, duration: 12, delay: 2, color: '#00d2ff' },
  { id: 3, left: '75%', size: 24, duration: 10, delay: 1, color: '#ff4da6' },
  { id: 4, left: '88%', size: 18, duration: 11, delay: 3, color: '#38bdf8' },
  { id: 5, left: '50%', size: 14, duration: 14, delay: 4, color: '#f472b6' },
  { id: 6, left: '65%', size: 20, duration: 9.5, delay: 1.5, color: '#60a5fa' }
];

export default function GlobalAnimatedBackground() {
  return (
    <div className="pointer-events-none fixed inset-0 -z-10 select-none overflow-hidden bg-[#06123a]">
      {/* Main Uploaded Background Image with Subtle Anti-Gravity Breathing Motion */}
      <motion.div
        animate={{
          scale: [1, 1.05, 1],
          y: [0, -8, 0]
        }}
        transition={{
          duration: 10,
          repeat: Infinity,
          ease: 'easeInOut'
        }}
        className="h-full w-full"
      >
        <img
          src="/images/heart-bg.png"
          alt="Animated Neon Heart Background"
          className="h-full w-full object-cover object-center"
        />
      </motion.div>

      {/* Soft Radial Glow Overlay for Better Text Contrast in the Center */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(23,37,84,0.25)_0%,transparent_55%,rgba(0,0,0,0.32)_100%)]" />

      {/* Anti-Gravity Floating Hearts Overlay */}
      {floatingHearts.map((heart) => (
        <motion.div
          key={heart.id}
          initial={{ y: '105vh', opacity: 0, rotate: -10 }}
          animate={{
            y: '-10vh',
            opacity: [0, 0.85, 0.85, 0],
            rotate: [-10, 12, -8, 10],
            x: [0, 15, -15, 0]
          }}
          transition={{
            duration: heart.duration,
            repeat: Infinity,
            delay: heart.delay,
            ease: 'easeInOut'
          }}
          style={{
            left: heart.left,
            width: heart.size,
            height: heart.size,
            filter: `drop-shadow(0 0 10px ${heart.color})`
          }}
          className="absolute"
        >
          <svg viewBox="0 0 24 24" fill={heart.color} className="h-full w-full opacity-90">
            <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
          </svg>
        </motion.div>
      ))}
    </div>
  );
}
