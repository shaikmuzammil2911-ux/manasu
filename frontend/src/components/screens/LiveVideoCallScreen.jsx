import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ChevronLeft,
  Mic,
  MicOff,
  MoreHorizontal,
  PhoneOff,
  Video,
  VideoOff
} from 'lucide-react';

export default function LiveVideoCallScreen({
  remotePosterImage,
  remoteName = 'Remote Caller',
  localPosterImage = 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=400&q=85',
  onBack,
  onEndCall,
  onMoreAction
}) {
  const [micEnabled, setMicEnabled] = useState(true);
  const [cameraEnabled, setCameraEnabled] = useState(true);
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <div className="relative min-h-dvh w-full select-none overflow-hidden bg-[#1A1216] text-white">
      <div className="absolute inset-0 h-full w-full">
        <motion.img
          src={remotePosterImage}
          alt={remoteName}
          animate={{ scale: [1, 1.02, 1] }}
          transition={{ duration: 7, repeat: Infinity, ease: 'easeInOut' }}
          className="h-full w-full object-cover object-top"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-black/35 to-transparent"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-36 bg-gradient-to-t from-black/45 via-black/15 to-transparent"
        />
      </div>

      {/* Top-Left Back Button */}
      <motion.button
        type="button"
        onClick={onBack}
        whileHover={{ scale: 1.07 }}
        whileTap={{ scale: 0.92 }}
        aria-label="Back"
        className="absolute left-4 top-4 z-20 flex h-11 w-11 cursor-pointer items-center justify-center rounded-full bg-black/40 text-white backdrop-blur-md transition hover:bg-black/60"
      >
        <ChevronLeft className="h-6 w-6 stroke-[2.4]" />
      </motion.button>

      {/* Top-Right Draggable PiP Self-View Card */}
      <motion.div
        drag
        dragConstraints={{ left: -200, right: 0, top: 0, bottom: 220 }}
        dragElastic={0.12}
        animate={{ y: [-3, 3, -3] }}
        transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut' }}
        whileHover={{ scale: 1.02 }}
        className="absolute right-4 top-4 z-20 h-36 w-24 cursor-grab overflow-hidden rounded-2xl border-2 border-white/95 bg-slate-900 shadow-[0_12px_28px_rgba(0,0,0,0.45)] active:cursor-grabbing sm:h-44 sm:w-28"
      >
        {cameraEnabled ? (
          <img src={localPosterImage} alt="You" className="h-full w-full object-cover object-top" />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center bg-[#231926] px-2 text-center">
            <VideoOff className="h-6 w-6 text-white/80" />
            <span className="mt-1 text-[11px] font-semibold text-white/80">Camera Off</span>
          </div>
        )}
      </motion.div>

      {/* More Options Popover */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            initial={{ opacity: 0, y: 12, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.96 }}
            transition={{ duration: 0.2 }}
            className="absolute bottom-24 right-4 z-30 w-48 rounded-2xl border border-white/15 bg-[#2A1B27]/95 p-1.5 text-sm font-semibold text-white shadow-2xl backdrop-blur-lg"
          >
            <button
              type="button"
              onClick={() => {
                setCameraEnabled((c) => !c);
                onMoreAction?.('flip_camera');
                setMenuOpen(false);
              }}
              className="flex w-full cursor-pointer items-center rounded-xl px-3.5 py-2.5 text-left transition hover:bg-white/10"
            >
              Toggle / Flip Camera
            </button>
            <button
              type="button"
              onClick={() => {
                onMoreAction?.('report');
                setMenuOpen(false);
              }}
              className="flex w-full cursor-pointer items-center rounded-xl px-3.5 py-2.5 text-left text-rose-300 transition hover:bg-white/10"
            >
              Report Call
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Bottom 4 Circular Action Buttons */}
      <footer className="absolute inset-x-0 bottom-6 z-20 flex items-center justify-center px-4">
        <div className="flex w-full max-w-md items-center justify-around gap-3">
          <motion.button
            type="button"
            onClick={() => setMicEnabled((m) => !m)}
            whileHover={{ scale: 1.07, y: -2 }}
            whileTap={{ scale: 0.92 }}
            className={`flex h-15 w-15 cursor-pointer items-center justify-center rounded-full shadow-[0_8px_22px_rgba(0,0,0,0.4)] backdrop-blur-md transition ${
              micEnabled ? 'bg-[#3B2834]/85 text-white' : 'bg-white text-[#2A1924]'
            }`}
          >
            {micEnabled ? <Mic className="h-7 w-7 text-white" /> : <MicOff className="h-7 w-7" />}
          </motion.button>

          <motion.button
            type="button"
            onClick={() => setCameraEnabled((c) => !c)}
            whileHover={{ scale: 1.07, y: -2 }}
            whileTap={{ scale: 0.92 }}
            className={`flex h-15 w-15 cursor-pointer items-center justify-center rounded-full shadow-[0_8px_22px_rgba(0,0,0,0.4)] backdrop-blur-md transition ${
              cameraEnabled ? 'bg-[#3B2834]/85 text-white' : 'bg-white text-[#2A1924]'
            }`}
          >
            {cameraEnabled ? <Video className="h-7 w-7 text-white" /> : <VideoOff className="h-7 w-7" />}
          </motion.button>

          <motion.button
            type="button"
            onClick={onEndCall}
            whileHover={{ scale: 1.08, y: -2 }}
            whileTap={{ scale: 0.92 }}
            aria-label="End video call"
            className="flex h-15 w-15 cursor-pointer items-center justify-center rounded-full bg-[#F4263E] text-white shadow-[0_10px_24px_rgba(244,38,62,0.55)]"
          >
            <PhoneOff className="h-7 w-7 fill-white text-white" />
          </motion.button>

          <motion.button
            type="button"
            onClick={() => setMenuOpen((o) => !o)}
            whileHover={{ scale: 1.07, y: -2 }}
            whileTap={{ scale: 0.92 }}
            aria-label="More options"
            className="flex h-15 w-15 cursor-pointer items-center justify-center rounded-full bg-[#3B2834]/85 text-white shadow-[0_8px_22px_rgba(0,0,0,0.4)] backdrop-blur-md"
          >
            <MoreHorizontal className="h-7 w-7 text-white" />
          </motion.button>
        </div>
      </footer>
    </div>
  );
}
