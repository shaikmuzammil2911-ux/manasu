import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  ChevronLeft,
  Clock,
  Crown,
  Maximize2,
  Mic,
  MicOff,
  PhoneOff,
  Video,
  Volume2
} from 'lucide-react';

const WAVE_BAR_HEIGHTS = [
  14, 24, 18, 36, 28, 52, 42, 68, 54, 78, 62, 84, 58, 72, 46, 60, 34, 48, 26, 38, 20, 28, 14
];

function formatTimer(totalSeconds) {
  const hrs = Math.floor(totalSeconds / 3600);
  const mins = Math.floor((totalSeconds % 3600) / 60);
  const secs = totalSeconds % 60;
  return [
    String(hrs).padStart(2, '0'),
    String(mins).padStart(2, '0'),
    String(secs).padStart(2, '0')
  ].join(':');
}

export default function VoiceCallScreen({
  callerName = 'Sravani',
  callerAvatar,
  seconds = 45,
  ratePerMin = 5,
  onBack,
  onSwitchToVideo,
  onEndCall
}) {
  const [isMuted, setIsMuted] = useState(false);
  const [isSpeakerOn, setIsSpeakerOn] = useState(true);

  return (
    <div className="relative flex min-h-dvh w-full flex-col justify-between overflow-hidden bg-[linear-gradient(180deg,#090424_0%,#2C0B73_35%,#19064A_72%,#0C0429_100%)] text-white">
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 bg-[radial-gradient(circle_at_50%_28%,rgba(168,62,255,0.28),transparent_50%),radial-gradient(circle_at_12%_56%,rgba(255,188,66,0.22),transparent_28%),radial-gradient(circle_at_88%_42%,rgba(255,188,66,0.22),transparent_28%)]"
      />

      <motion.svg
        aria-hidden="true"
        viewBox="0 0 800 900"
        animate={{ y: [-6, 6, -6] }}
        transition={{ duration: 5.5, repeat: Infinity, ease: 'easeInOut' }}
        className="pointer-events-none fixed inset-0 h-full w-full object-cover opacity-80"
        preserveAspectRatio="none"
      >
        <defs>
          <linearGradient id="wavePurple" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#3B0764" stopOpacity="0.15" />
            <stop offset="50%" stopColor="#9333EA" stopOpacity="0.55" />
            <stop offset="100%" stopColor="#E879F9" stopOpacity="0.2" />
          </linearGradient>
          <linearGradient id="goldStreak" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#F59E0B" stopOpacity="0" />
            <stop offset="50%" stopColor="#FDE68A" stopOpacity="0.9" />
            <stop offset="100%" stopColor="#F59E0B" stopOpacity="0" />
          </linearGradient>
        </defs>
        <path
          d="M-40 310 C 160 220, 320 440, 520 350 C 660 290, 740 240, 840 280 L 840 430 C 680 390, 520 490, 320 410 C 160 350, 40 420, -40 450 Z"
          fill="url(#wavePurple)"
        />
        <path d="M-30 385 Q 110 345 240 400" fill="none" stroke="url(#goldStreak)" strokeWidth="2.5" />
        <path d="M540 335 Q 690 295 830 330" fill="none" stroke="url(#goldStreak)" strokeWidth="2.5" />
      </motion.svg>

      <div className="relative z-10 mx-auto flex min-h-dvh w-full max-w-md flex-col justify-between px-5 pb-8 pt-4 sm:max-w-lg">
        {/* Top Bar */}
        <header className="flex items-center justify-between">
          <motion.button
            type="button"
            onClick={onBack}
            whileHover={{ scale: 1.08 }}
            whileTap={{ scale: 0.92 }}
            aria-label="Go back"
            className="cursor-pointer rounded-full p-2 text-white transition hover:bg-white/10"
          >
            <ChevronLeft className="h-7 w-7 stroke-[2.5]" />
          </motion.button>

          <span className="rounded-full border border-[#F7C948]/60 bg-[#071B66]/70 px-3 py-1 text-xs font-extrabold text-[#FFD54F]">
            ₹{ratePerMin}/min
          </span>

          <motion.button
            type="button"
            onClick={onSwitchToVideo}
            whileHover={{ scale: 1.08 }}
            whileTap={{ scale: 0.92 }}
            aria-label="Expand to video"
            className="cursor-pointer rounded-full p-2 text-white transition hover:bg-white/10"
          >
            <Maximize2 className="h-6 w-6 stroke-[2.3]" />
          </motion.button>
        </header>

        {/* Center Portrait, Name, Timer & Waveform */}
        <main className="my-auto flex flex-col items-center">
          <motion.div
            animate={{ y: [-6, 6, -6] }}
            transition={{ duration: 4.4, repeat: Infinity, ease: 'easeInOut' }}
            className="relative flex h-52 w-52 items-center justify-center sm:h-56 sm:w-56"
          >
            <div
              aria-hidden="true"
              className="absolute inset-1 rounded-full bg-[radial-gradient(circle,rgba(255,213,79,0.28)_48%,rgba(192,38,211,0.38)_72%,transparent_100%)] blur-md"
            />

            <motion.div
              aria-hidden="true"
              animate={{ rotate: [18, 24, 18], y: [-2, 3, -2] }}
              transition={{ duration: 3.6, repeat: Infinity, ease: 'easeInOut' }}
              className="pointer-events-none absolute -right-1 top-1 z-20"
            >
              <Crown className="h-12 w-12 fill-[#FFD54F] text-[#FFF3B0] drop-shadow-[0_6px_14px_rgba(255,193,7,0.7)]" />
            </motion.div>

            <div className="relative z-10 h-44 w-44 overflow-hidden rounded-full border-4 border-[#F7C948] shadow-[0_0_28px_rgba(247,201,72,0.55)] sm:h-48 sm:w-48">
              <img src={callerAvatar} alt={callerName} className="h-full w-full object-cover" />
            </div>
          </motion.div>

          <h1 className="mt-3 text-4xl font-black tracking-tight text-white drop-shadow-[0_4px_14px_rgba(0,0,0,0.6)]">
            {callerName}
          </h1>

          <div
            aria-hidden="true"
            className="my-2.5 h-[2px] w-64 bg-gradient-to-r from-transparent via-[#F7C948] to-transparent"
          />

          <div className="flex items-center gap-2 text-lg font-bold tracking-wider text-white/95">
            <Clock className="h-5 w-5 text-white" />
            <span>{formatTimer(seconds)}</span>
          </div>

          <div aria-label="Voice activity waveform" className="relative mt-5 flex h-20 w-full max-w-sm items-center justify-center">
            <div
              aria-hidden="true"
              className="absolute inset-x-2 h-[2px] bg-gradient-to-r from-transparent via-[#E879F9] to-transparent shadow-[0_0_12px_rgba(232,121,249,0.85)]"
            />
            <div className="relative z-10 flex h-full items-center justify-center gap-1.5">
              {WAVE_BAR_HEIGHTS.map((baseHeight, idx) => (
                <motion.span
                  key={idx}
                  animate={
                    isMuted
                      ? { height: 6, opacity: 0.45 }
                      : {
                          height: [Math.max(8, baseHeight * 0.35), baseHeight, Math.max(10, baseHeight * 0.5)],
                          opacity: [0.75, 1, 0.8]
                        }
                  }
                  transition={{
                    duration: 0.85 + (idx % 5) * 0.14,
                    repeat: Infinity,
                    repeatType: 'mirror',
                    ease: 'easeInOut',
                    delay: idx * 0.04
                  }}
                  className="w-1.5 rounded-full bg-gradient-to-t from-[#9333EA] via-[#E879F9] to-[#FDF4FF] shadow-[0_0_10px_rgba(217,70,239,0.75)]"
                  style={{ height: baseHeight }}
                />
              ))}
            </div>
          </div>
        </main>

        {/* Bottom Call Action Buttons (with Video Call button included!) */}
        <footer className="mt-4 grid grid-cols-4 items-center gap-2 px-1">
          <div className="flex flex-col items-center gap-1.5">
            <motion.button
              type="button"
              onClick={() => setIsMuted((m) => !m)}
              whileHover={{ scale: 1.06 }}
              whileTap={{ scale: 0.94 }}
              className="flex h-15 w-15 cursor-pointer items-center justify-center rounded-full border-2 border-[#E9B949] bg-[radial-gradient(circle_at_35%_30%,#581C87_0%,#24094E_85%)] shadow-[0_0_20px_rgba(168,85,247,0.45)]"
            >
              {isMuted ? <MicOff className="h-6 w-6 text-white" /> : <Mic className="h-6 w-6 text-white" />}
            </motion.button>
            <span className="text-xs font-bold text-white/95">Mute</span>
          </div>

          <div className="flex flex-col items-center gap-1.5">
            <motion.button
              type="button"
              onClick={() => setIsSpeakerOn((s) => !s)}
              whileHover={{ scale: 1.06 }}
              whileTap={{ scale: 0.94 }}
              className={`flex h-15 w-15 cursor-pointer items-center justify-center rounded-full border-2 shadow-[0_0_20px_rgba(168,85,247,0.45)] ${
                isSpeakerOn
                  ? 'border-[#E9B949] bg-[radial-gradient(circle_at_35%_30%,#6B21A8_0%,#2A0A5C_85%)]'
                  : 'border-purple-300/60 bg-[radial-gradient(circle_at_35%_30%,#3B0764_0%,#1B063D_85%)]'
              }`}
            >
              <Volume2 className="h-6 w-6 text-white" />
            </motion.button>
            <span className="text-xs font-bold text-white/95">Speaker</span>
          </div>

          <div className="flex flex-col items-center gap-1.5">
            <motion.button
              type="button"
              onClick={onSwitchToVideo}
              whileHover={{ scale: 1.06 }}
              whileTap={{ scale: 0.94 }}
              className="flex h-15 w-15 cursor-pointer items-center justify-center rounded-full border-2 border-[#FFD54F] bg-[linear-gradient(135deg,#6B22C8_0%,#0755D9_100%)] shadow-[0_0_20px_rgba(255,213,79,0.45)]"
            >
              <Video className="h-6 w-6 text-[#FFD54F]" />
            </motion.button>
            <span className="text-xs font-extrabold text-[#FFD54F]">Video</span>
          </div>

          <div className="flex flex-col items-center gap-1.5">
            <motion.button
              type="button"
              onClick={onEndCall}
              whileHover={{ scale: 1.06 }}
              whileTap={{ scale: 0.94 }}
              aria-label="End call"
              className="flex h-16 w-16 cursor-pointer items-center justify-center rounded-full border-2 border-[#FF9E6D] bg-[radial-gradient(circle_at_35%_28%,#FF4B5C_0%,#E11D48_58%,#9F1239_100%)] shadow-[0_0_26px_rgba(244,63,94,0.75)]"
            >
              <PhoneOff className="h-7 w-7 fill-white text-white" />
            </motion.button>
            <span className="text-xs font-bold text-[#FF4B5C]">End</span>
          </div>
        </footer>
      </div>
    </div>
  );
}
