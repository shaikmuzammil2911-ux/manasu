import React from 'react';
import { motion } from 'framer-motion';

// Smooth Anti-Gravity Floating Wrapper for Hero Visuals / Featured Cards
export function AntiGravityFloat({
  children,
  delay = 0,
  distance = 10,
  duration = 4,
  className = '',
  style = {}
}) {
  return (
    <motion.div
      animate={{
        y: [-distance / 2, distance / 2, -distance / 2]
      }}
      transition={{
        duration,
        repeat: Infinity,
        ease: 'easeInOut',
        delay
      }}
      className={className}
      style={style}
    >
      {children}
    </motion.div>
  );
}

// Staggered Entrance Reveal for Screen Sections & Cards
export function ScreenReveal({ children, className = '', style = {}, delay = 0 }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 22 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1], delay }}
      className={className}
      style={style}
    >
      {children}
    </motion.div>
  );
}

// Interactive Card with Tactile Spring Hover
export function InteractiveCard({ children, className = '', style = {}, onClick }) {
  return (
    <motion.div
      whileHover={{ y: -5, scale: 1.015 }}
      whileTap={{ scale: 0.985 }}
      transition={{ type: 'spring', stiffness: 320, damping: 22 }}
      className={className}
      style={style}
      onClick={onClick}
    >
      {children}
    </motion.div>
  );
}
