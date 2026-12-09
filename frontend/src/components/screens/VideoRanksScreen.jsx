import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  ChevronRight,
  Crown,
  Phone,
  PlaySquare,
  Star,
  TrendingUp,
  Trophy,
  Video
} from 'lucide-react';
import { VIDEO_RANKS_DATA } from '../../data/mockData';

const TABS = [
  { key: 'popular', label: 'Popular', icon: <Star className="h-4 w-4 fill-current" /> },
  { key: 'views', label: 'Most Views', icon: <TrendingUp className="h-4 w-4 stroke-[2.5]" /> },
  { key: 'calls', label: 'Most Calls', icon: <Phone className="h-4 w-4 fill-current" /> }
];

export default function VideoRanksScreen({ hosts, onBack, onSelectHost, onCreateRoom }) {
  const [activeTab, setActiveTab] = useState('popular');

  const sortedCreators = [...VIDEO_RANKS_DATA].sort((a, b) => {
    if (activeTab === 'calls') return b.callsNum - a.callsNum;
    return b.viewsNum - a.viewsNum;
  });

  return (
    <div className="relative flex min-h-dvh w-full flex-col justify-between overflow-x-hidden bg-[linear-gradient(180deg,#1A073E_0%,#47138A_28%,#240754_65%,#19053B_100%)] text-white">
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 bg-[radial-gradient(circle_at_50%_12%,rgba(192,92,255,0.28),transparent_48%),radial-gradient(circle_at_84%_16%,rgba(255,196,54,0.24),transparent_32%),radial-gradient(circle_at_50%_96%,rgba(168,62,255,0.34),transparent_42%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 bg-[repeating-linear-gradient(125deg,rgba(255,255,255,0.08)_0px,rgba(255,255,255,0.08)_18px,transparent_18px,transparent_54px)] opacity-25"
      />

      <div className="relative z-10 mx-auto flex min-h-dvh w-full max-w-md flex-col justify-between px-3.5 pb-4 pt-3 sm:max-w-lg sm:px-5">
        <div className="space-y-3.5">
          <div className="flex items-center justify-between">
            <button
              type="button"
              onClick={onBack}
              className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-white/15 text-white hover:bg-white/25"
            >
              <ArrowLeft className="h-5 w-5" />
            </button>
          </div>

          {/* Header with Crown & Trophy */}
          <header className="relative pt-1 text-center">
            <motion.div
              animate={{ y: [-4, 4, -4] }}
              transition={{ duration: 3.8, repeat: Infinity, ease: 'easeInOut' }}
              className="mx-auto flex w-fit items-center justify-center"
            >
              <Crown className="h-11 w-12 fill-[#FFCA28] text-[#FFE082] drop-shadow-[0_6px_14px_rgba(255,193,7,0.55)]" />
            </motion.div>

            <motion.div
              aria-hidden="true"
              animate={{ y: [-5, 5, -5] }}
              transition={{ duration: 4.4, repeat: Infinity, ease: 'easeInOut', delay: 0.3 }}
              className="pointer-events-none absolute right-0 top-0 flex h-24 w-24 items-center justify-center sm:right-1"
            >
              <div className="relative flex h-20 w-20 items-center justify-center rounded-full bg-[radial-gradient(circle,rgba(255,213,79,0.35)_0%,transparent_72%)]">
                <Trophy className="h-14 w-14 fill-[#FFD54F] text-[#FFF3B0] drop-shadow-[0_8px_18px_rgba(255,190,11,0.65)]" />
              </div>
            </motion.div>

            <h1 className="mt-0.5 text-4xl font-black tracking-tight text-white drop-shadow-[0_4px_14px_rgba(0,0,0,0.55)] sm:text-[42px]">
              Video Ranks
            </h1>
            <p className="mt-1 text-xs font-bold tracking-wide text-purple-100/95 sm:text-sm">
              Most Views • Most Calls • Top Creators
            </p>
          </header>

          {/* 3-Tab Filter Bar */}
          <div
            role="tablist"
            aria-label="Ranking categories"
            className="grid grid-cols-3 items-center rounded-full border-2 border-[#E6B84C] bg-[#22094B]/95 p-1 shadow-[0_6px_20px_rgba(0,0,0,0.45)]"
          >
            {TABS.map((tab) => {
              const isActive = activeTab === tab.key;
              return (
                <button
                  key={tab.key}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setActiveTab(tab.key)}
                  className={`relative flex h-10 cursor-pointer items-center justify-center gap-1.5 rounded-full text-xs font-extrabold transition sm:text-sm ${
                    isActive ? 'text-[#141414]' : 'text-white hover:text-[#FFE082]'
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="videoRanksActiveTab"
                      transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                      className="absolute inset-0 rounded-full border border-[#FFF0A8] bg-[linear-gradient(180deg,#FFE259_0%,#F6B514_60%,#D68600_100%)] shadow-[0_3px_12px_rgba(246,181,20,0.5)]"
                    />
                  )}
                  <span className="relative z-10 flex items-center gap-1.5">
                    {tab.icon}
                    <span>{tab.label}</span>
                  </span>
                </button>
              );
            })}
          </div>

          {/* Creator Rank Rows (No Join button per user request) */}
          <div className="space-y-3">
            {sortedCreators.map((creator, idx) => (
              <motion.div
                key={creator.name}
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.06, duration: 0.38 }}
                whileHover={{ y: -3, scale: 1.008 }}
                onClick={() => onSelectHost(hosts[idx % hosts.length])}
                className="flex cursor-pointer items-center justify-between gap-2.5 rounded-2xl border-2 border-[#F5CA5C] bg-[linear-gradient(180deg,#FFF5FC_0%,#F8D4F0_55%,#E9B4E3_100%)] px-3 py-2.5 text-[#111827] shadow-[0_8px_22px_rgba(245,185,66,0.28)]"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <div className="relative flex w-10 shrink-0 flex-col items-center justify-center">
                    {idx < 3 && (
                      <Crown
                        className={`-mb-1.5 h-5 w-5 ${
                          idx === 1 ? 'fill-[#E2E8F0] text-[#475569]' : 'fill-[#FFCA28] text-[#B45309]'
                        }`}
                      />
                    )}
                    <div
                      className={`flex h-9 w-9 items-center justify-center rounded-full border-2 text-base font-black shadow ${
                        idx === 1
                          ? 'border-slate-300 bg-[linear-gradient(180deg,#F8FAFC_0%,#CBD5E1_100%)] text-slate-900'
                          : 'border-[#FFE58F] bg-[linear-gradient(180deg,#FFE055_0%,#E59E0B_100%)] text-[#111827]'
                      }`}
                    >
                      {idx + 1}
                    </div>
                  </div>

                  <div className="h-14 w-14 shrink-0 overflow-hidden rounded-full border-2 border-[#F5CA5C] bg-slate-200 shadow-sm sm:h-16 sm:w-16">
                    <img src={creator.avatar} alt={creator.name} className="h-full w-full object-cover" />
                  </div>

                  <div className="min-w-0">
                    <h2 className="truncate text-base font-black tracking-tight text-[#111827] sm:text-lg">
                      {creator.name}
                    </h2>

                    <div className="mt-1 flex items-center gap-1.5 text-xs font-bold text-[#1E293B]">
                      <PlaySquare className="h-3.5 w-3.5 shrink-0 fill-[#111827] text-white" />
                      <span className="truncate">{creator.views}</span>
                    </div>

                    <div className="mt-0.5 flex items-center gap-1.5 text-xs font-bold text-[#1E293B]">
                      <Phone className="h-3.5 w-3.5 shrink-0 fill-[#111827] text-[#111827]" />
                      <span className="truncate">{creator.calls}</span>
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>

        {/* Bottom Create Room CTA */}
        <footer className="mt-4">
          <motion.button
            type="button"
            onClick={onCreateRoom}
            whileHover={{ y: -2, scale: 1.012 }}
            whileTap={{ scale: 0.985 }}
            className="flex h-14 w-full cursor-pointer items-center justify-center gap-2.5 rounded-full border-2 border-[#FFF0A8] bg-[linear-gradient(180deg,#FFE259_0%,#F6B514_55%,#D68600_100%)] px-6 text-xl font-black tracking-tight text-[#111827] shadow-[0_8px_26px_rgba(246,181,20,0.55)]"
          >
            <Video className="h-6 w-6 fill-[#111827] text-[#111827]" />
            <span>Create Room</span>
            <ChevronRight className="h-6 w-6 stroke-[3]" />
          </motion.button>
        </footer>
      </div>
    </div>
  );
}
