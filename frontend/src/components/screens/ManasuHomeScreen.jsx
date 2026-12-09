import React from 'react';
import { motion } from 'framer-motion';
import {
  Bell,
  ChevronRight,
  Compass,
  Crown,
  Globe,
  Headphones,
  Heart,
  Home,
  MapPin,
  MessageCircle,
  Phone,
  Plus,
  Search,
  Settings,
  User,
  Users,
  Video
} from 'lucide-react';
import { POPULAR_ROOMS, SUPPORTED_LANGUAGES } from '../../data/mockData';

function MiniFloatingHeart({ variant = 'blue', className = '', delay = 0, duration = 4 }) {
  const isBlue = variant === 'blue';
  return (
    <motion.div
      aria-hidden="true"
      animate={{ y: [-5, 5, -5], scale: [0.97, 1.04, 0.97] }}
      transition={{ duration, repeat: Infinity, ease: 'easeInOut', delay }}
      className={`pointer-events-none absolute select-none ${className}`}
    >
      <svg viewBox="0 0 48 48" className="h-8 w-8 drop-shadow-[0_6px_12px_rgba(0,0,0,0.35)]">
        <defs>
          <linearGradient id={`miniHeart-${variant}`} x1="0%" y1="0%" x2="100%" y2="100%">
            {isBlue ? (
              <>
                <stop offset="0%" stopColor="#8CE2FF" />
                <stop offset="55%" stopColor="#1B75FF" />
                <stop offset="100%" stopColor="#092996" />
              </>
            ) : (
              <>
                <stop offset="0%" stopColor="#FFBAF7" />
                <stop offset="55%" stopColor="#E447E6" />
                <stop offset="100%" stopColor="#7C14C4" />
              </>
            )}
          </linearGradient>
        </defs>
        <path
          d="M24 42C24 42 6 30.5 6 17C6 10.8 10.7 6 16.5 6C20.1 6 22.8 7.8 24 10.2C25.2 7.8 27.9 6 31.5 6C37.3 6 42 10.8 42 17C42 30.5 24 42 24 42Z"
          fill={`url(#miniHeart-${variant})`}
          stroke="#FFFFFF"
          strokeWidth="2"
        />
      </svg>
    </motion.div>
  );
}

export default function ManasuHomeScreen({
  hosts,
  rates,
  searchQuery,
  onSearchChange,
  selectedLanguage,
  onLanguageChange,
  onSelectHost,
  onStartCall,
  onNavigate
}) {
  const displayedHosts = selectedLanguage === 'All' ? hosts.slice(0, 3) : hosts;

  return (
    <div className="relative flex min-h-dvh w-full flex-col justify-between overflow-x-hidden bg-[linear-gradient(120deg,#0836B8_0%,#0B4FE0_35%,#561CE6_72%,#8B21FF_100%)] text-white">
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 bg-[radial-gradient(circle_at_20%_15%,rgba(125,220,255,0.3),transparent_38%),radial-gradient(circle_at_82%_24%,rgba(235,102,255,0.28),transparent_42%),radial-gradient(circle_at_70%_80%,rgba(148,54,255,0.32),transparent_45%)]"
      />

      <MiniFloatingHeart variant="blue" delay={0} duration={4.1} className="left-[42%] top-2" />
      <MiniFloatingHeart variant="blue" delay={0.4} duration={4.5} className="right-[22%] top-4" />
      <MiniFloatingHeart variant="blue" delay={0.2} duration={3.9} className="left-2 top-20" />
      <MiniFloatingHeart variant="pink" delay={0.2} duration={4.3} className="right-2 bottom-2" />

      <div className="relative z-10 mx-auto flex min-h-dvh w-full max-w-md flex-col justify-between px-3.5 pb-4 pt-3 sm:max-w-lg sm:px-5">
        <div className="space-y-3.5">
          {/* Top Header */}
          <header className="flex items-center justify-between">
            <motion.div
              animate={{ y: [-3, 3, -3] }}
              transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
              className="flex items-center gap-2"
            >
              <div className="h-10 w-10 overflow-hidden rounded-full border-2 border-[#FFD45A] shadow-md">
                <img src="/manasu-logo.png" alt="Manasu" className="h-full w-full object-cover object-[center_28%]" />
              </div>
              <span className="text-3xl font-black tracking-tight text-white drop-shadow-[0_3px_10px_rgba(0,0,0,0.4)]">
                Manasu
              </span>
              <Heart className="h-6 w-6 fill-[#FF4FD8] text-[#FF4FD8] drop-shadow-[0_0_10px_rgba(255,79,216,0.7)]" />
            </motion.div>

            <div className="flex items-center gap-2.5 pr-1">
              <button
                type="button"
                onClick={() => onNavigate('history')}
                aria-label="Notifications"
                className="relative cursor-pointer rounded-full p-1.5 transition hover:bg-white/10 active:scale-95"
              >
                <Bell className="h-6 w-6 stroke-[2.2] text-white" />
                <span className="absolute -right-0.5 -top-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-[#FF2E4C] px-1 text-xs font-extrabold text-white shadow">
                  3
                </span>
              </button>
              <button
                type="button"
                onClick={() => onNavigate('settings')}
                aria-label="Settings"
                className="cursor-pointer rounded-full p-1.5 transition hover:bg-white/10 active:scale-95"
              >
                <Settings className="h-6 w-6 stroke-[2.2] text-white" />
              </button>
            </div>
          </header>

          {/* Tagline Pill Banner */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45 }}
            className="relative flex items-center justify-between rounded-full border-2 border-[#F6C852] bg-[linear-gradient(180deg,#FFF3FA_0%,#F6C7E8_55%,#E6A3D5_100%)] px-3.5 py-2 shadow-[0_8px_22px_rgba(10,16,68,0.4)]"
          >
            <Heart className="h-6 w-6 shrink-0 fill-[#FF3B9A] text-[#D81B60]" />
            <p className="px-2 text-center text-sm font-extrabold tracking-tight text-[#121629] sm:text-base">
              Connect. Chat. Make Friends
            </p>
            <div className="flex shrink-0 items-center -space-x-2">
              <Heart className="h-5 w-5 fill-[#FF4FA3] text-[#C2185B]" />
              <Heart className="h-6 w-6 fill-[#FF2A85] text-[#AD1457]" />
            </div>
          </motion.div>

          {/* Search Box */}
          <div className="relative">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
            <input
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search hosts or languages..."
              className="w-full rounded-full bg-white/95 py-2 pl-10 pr-4 text-xs font-bold text-[#071B66] placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#FFC33D] sm:text-sm"
            />
          </div>

          {/* Language Selection Dropdown below Search Box */}
          <div className="flex items-center gap-2">
            <div className="relative flex-1">
              <Globe className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#0755D9]" />
              <select
                value={selectedLanguage}
                onChange={(e) => onLanguageChange(e.target.value)}
                aria-label="Select Language"
                className="w-full cursor-pointer rounded-full border-2 border-[#F6C852]/80 bg-white/95 py-2 pl-10 pr-4 text-xs font-extrabold text-[#071B66] focus:outline-none sm:text-sm"
              >
                <option value="All">All Languages</option>
                {SUPPORTED_LANGUAGES.map((lang) => (
                  <option key={lang} value={lang}>
                    {lang}
                  </option>
                ))}
              </select>
            </div>
            {selectedLanguage !== 'All' && (
              <button
                type="button"
                onClick={() => onLanguageChange('All')}
                className="cursor-pointer rounded-full border border-white/40 bg-white/15 px-3 py-2 text-xs font-bold text-white"
              >
                Reset
              </button>
            )}
          </div>

          {/* People Online Section */}
          <section className="space-y-2.5">
            <div className="flex items-center justify-between px-0.5">
              <h2 className="text-xl font-extrabold tracking-tight text-white drop-shadow">
                {selectedLanguage === 'All' ? 'People Online' : `${selectedLanguage} Profiles (${displayedHosts.length})`}
              </h2>
              <button
                type="button"
                onClick={() => onNavigate('videoRanks')}
                className="flex cursor-pointer items-center gap-1 text-sm font-bold text-white/95 hover:text-[#FFD863]"
              >
                <span>See All</span>
                <span>→</span>
              </button>
            </div>

            <div className="grid grid-cols-3 gap-2.5">
              {displayedHosts.map((person, index) => (
                <motion.div
                  key={person.id}
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.08 * index, duration: 0.4 }}
                  whileHover={{ y: -4 }}
                  onClick={() => onSelectHost(person)}
                  className="flex cursor-pointer flex-col items-center rounded-2xl border border-[#F5CA5C]/70 bg-white p-2 text-[#111827] shadow-[0_10px_22px_rgba(6,15,65,0.38)]"
                >
                  <div className="relative aspect-square w-full overflow-hidden rounded-xl bg-slate-200">
                    <img src={person.avatar} alt={person.name} className="h-full w-full object-cover" />
                    <span
                      className={`absolute right-1.5 top-1.5 h-3.5 w-3.5 rounded-full border-2 border-white shadow ${
                        person.onlineStatus === 'online' ? 'bg-[#16D93B]' : 'bg-amber-400'
                      }`}
                    />
                  </div>

                  <p className="mt-1.5 w-full truncate text-center text-sm font-extrabold text-[#111827]">
                    {person.name}
                  </p>
                  <div className="mt-0.5 flex items-center gap-0.5 text-[10.5px] font-semibold text-slate-700">
                    <MapPin className="h-3 w-3 shrink-0 fill-[#E11D48] text-[#E11D48]" />
                    <span className="truncate">{person.distance}</span>
                  </div>

                  <div className="mt-2 grid w-full grid-cols-2 gap-1">
                    <motion.button
                      type="button"
                      whileTap={{ scale: 0.95 }}
                      onClick={(e) => {
                        e.stopPropagation();
                        onStartCall(person, 'audio');
                      }}
                      className="flex cursor-pointer items-center justify-center gap-1 rounded-full border border-[#E5B84B] bg-[linear-gradient(180deg,#FFFFFF_0%,#E8EEF9_100%)] py-1 text-[10px] font-extrabold text-[#111827] shadow-sm"
                    >
                      <Phone className="h-3 w-3 text-[#2563EB]" />
                      <span>₹{rates.audioRatePerMin}</span>
                    </motion.button>
                    <motion.button
                      type="button"
                      whileTap={{ scale: 0.95 }}
                      onClick={(e) => {
                        e.stopPropagation();
                        onStartCall(person, 'video');
                      }}
                      className="flex cursor-pointer items-center justify-center gap-1 rounded-full bg-[linear-gradient(180deg,#FFE15C_0%,#F6B819_100%)] py-1 text-[10px] font-extrabold text-[#111827] shadow-sm"
                    >
                      <Video className="h-3 w-3 text-[#071B66]" />
                      <span>₹{rates.videoRatePerMin}</span>
                    </motion.button>
                  </div>
                </motion.div>
              ))}
            </div>
          </section>

          {/* Popular Rooms Section */}
          <section className="space-y-2.5">
            <div className="flex items-center justify-between px-0.5">
              <h2 className="text-xl font-extrabold tracking-tight text-white drop-shadow">
                Popular Rooms
              </h2>
              <button
                type="button"
                onClick={() => onNavigate('videoRanks')}
                className="flex cursor-pointer items-center gap-1 text-sm font-bold text-white/95 hover:text-[#FFD863]"
              >
                <span>See All</span>
                <span>→</span>
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3">
              {POPULAR_ROOMS.map((room, index) => (
                <motion.button
                  key={room.id}
                  type="button"
                  onClick={() => onNavigate('videoRanks')}
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.14 + index * 0.08, duration: 0.4 }}
                  whileHover={{ y: -4 }}
                  whileTap={{ scale: 0.98 }}
                  className="group relative h-36 w-full cursor-pointer overflow-hidden rounded-2xl border border-[#F5CA5C]/80 text-left shadow-[0_10px_24px_rgba(6,15,65,0.42)] sm:h-40"
                >
                  <img
                    src={room.image}
                    alt={room.title}
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#130936]/95 via-[#130936]/35 to-black/15" />

                  <div className="absolute left-2.5 top-2.5 flex h-8 w-8 items-center justify-center rounded-full bg-black/55 backdrop-blur-xs">
                    {index === 0 ? (
                      <Headphones className="h-4 w-4 text-white" />
                    ) : (
                      <Users className="h-4 w-4 text-white" />
                    )}
                  </div>

                  <div className="absolute inset-x-0 bottom-0 flex items-end justify-between p-2.5">
                    <div className="pr-2">
                      <p className="line-clamp-2 text-sm font-extrabold leading-tight text-white drop-shadow sm:text-base">
                        {room.title}
                      </p>
                      <div className="mt-1 flex items-center gap-1.5 text-xs font-semibold text-white/90">
                        <Users className="h-3.5 w-3.5 text-white/80" />
                        <span>{room.onlineCount}</span>
                      </div>
                    </div>

                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-white text-[#111827] shadow">
                      <ChevronRight className="h-4 w-4 stroke-[2.8]" />
                    </span>
                  </div>
                </motion.button>
              ))}
            </div>
          </section>
        </div>

        {/* Bottom Navigation & Refer Page CTA */}
        <footer className="mt-4 space-y-2.5">
          <nav
            aria-label="Primary Navigation"
            className="relative flex h-16 items-center justify-around rounded-2xl border border-[#F6C852]/75 bg-white px-2 text-[#111827] shadow-[0_10px_25px_rgba(6,15,65,0.45)]"
          >
            <button
              type="button"
              onClick={() => onNavigate('home')}
              className="relative flex cursor-pointer flex-col items-center justify-center px-2 pt-1 text-[#E91E8C]"
            >
              <Home className="h-6 w-6 fill-[#E91E8C] text-[#E91E8C]" />
              <span className="mt-0.5 text-[11px] font-extrabold">Home</span>
              <span className="mt-1 h-1 w-9 rounded-full bg-[#E91E8C]" />
            </button>

            <button
              type="button"
              onClick={() => onNavigate('videoRanks')}
              className="flex cursor-pointer flex-col items-center justify-center px-2 text-[#25314D] hover:text-[#E91E8C]"
            >
              <Compass className="h-6 w-6 stroke-[2.2]" />
              <span className="mt-0.5 text-[11px] font-bold">Explore</span>
            </button>

            <motion.button
              type="button"
              onClick={() => onNavigate('wallet')}
              whileHover={{ scale: 1.07 }}
              whileTap={{ scale: 0.94 }}
              aria-label="Wallet and Recharge"
              className="-mt-6 flex h-13 w-13 cursor-pointer items-center justify-center rounded-full border-2 border-white bg-[linear-gradient(135deg,#7C3AED_0%,#9333EA_55%,#C026D3_100%)] text-white shadow-[0_8px_18px_rgba(124,58,237,0.55)]"
            >
              <Plus className="h-7 w-7 stroke-[2.8]" />
            </motion.button>

            <button
              type="button"
              onClick={() => onNavigate('history')}
              className="relative flex cursor-pointer flex-col items-center justify-center px-2 text-[#25314D] hover:text-[#E91E8C]"
            >
              <Heart className="h-6 w-6 stroke-[2.2]" />
              <span className="absolute right-1.5 top-0 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#FF2E4C] px-1 text-[10px] font-extrabold text-white">
                5
              </span>
              <span className="mt-0.5 text-[11px] font-bold">Activity</span>
            </button>

            <button
              type="button"
              onClick={() => onNavigate('settings')}
              className="flex cursor-pointer flex-col items-center justify-center px-2 text-[#25314D] hover:text-[#E91E8C]"
            >
              <User className="h-6 w-6 stroke-[2.2]" />
              <span className="mt-0.5 text-[11px] font-bold">Profile</span>
            </button>
          </nav>

          <motion.button
            type="button"
            onClick={() => onNavigate('refer')}
            whileHover={{ y: -2, scale: 1.01 }}
            whileTap={{ scale: 0.985 }}
            className="flex h-11 w-full cursor-pointer items-center justify-center gap-2.5 rounded-full border-2 border-[#F5C852] bg-[linear-gradient(180deg,#4E159E_0%,#2C0B63_100%)] text-base font-extrabold text-white shadow-[0_8px_20px_rgba(10,12,56,0.5)]"
          >
            <Crown className="h-5 w-5 fill-[#FFD54F] text-[#FFD54F]" />
            <span>Refer Page</span>
          </motion.button>
        </footer>
      </div>
    </div>
  );
}
