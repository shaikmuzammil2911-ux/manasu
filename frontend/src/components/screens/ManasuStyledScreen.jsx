import React from 'react';
import { motion } from 'framer-motion';
import { ChevronRight, Phone, UserPlus } from 'lucide-react';

function FloatingHeart({
  color = 'blue',
  size = 44,
  className = '',
  floatY = 10,
  duration = 4.2,
  delay = 0,
  rotateDeg = 0
}) {
  const isBlue = color === 'blue';

  return (
    <motion.div
      aria-hidden="true"
      style={{ width: size, height: size, rotate: rotateDeg }}
      animate={{
        y: [-floatY / 2, floatY / 2, -floatY / 2],
        rotate: [rotateDeg - 3, rotateDeg + 3, rotateDeg - 3]
      }}
      transition={{
        duration,
        repeat: Infinity,
        ease: 'easeInOut',
        delay
      }}
      className={`pointer-events-none absolute select-none ${className}`}
    >
      <svg viewBox="0 0 64 64" className="h-full w-full drop-shadow-[0_10px_18px_rgba(0,0,0,0.35)]">
        <defs>
          <linearGradient id={`heartGrad-${color}`} x1="15%" y1="10%" x2="85%" y2="90%">
            {isBlue ? (
              <>
                <stop offset="0%" stopColor="#8EE3FF" />
                <stop offset="45%" stopColor="#1D7BFF" />
                <stop offset="100%" stopColor="#092B9E" />
              </>
            ) : (
              <>
                <stop offset="0%" stopColor="#FFB8F6" />
                <stop offset="50%" stopColor="#E649E8" />
                <stop offset="100%" stopColor="#7C14C4" />
              </>
            )}
          </linearGradient>
          <linearGradient id={`heartRim-${color}`} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.95" />
            <stop offset="100%" stopColor="#FFD86B" stopOpacity="0.65" />
          </linearGradient>
        </defs>
        <path
          d="M32 56C32 56 8 40.6 8 22.5C8 14.2 14.3 8 22 8C26.8 8 30.3 10.4 32 13.5C33.7 10.4 37.2 8 42 8C49.7 8 56 14.2 56 22.5C56 40.6 32 56 32 56Z"
          fill={`url(#heartGrad-${color})`}
          stroke={`url(#heartRim-${color})`}
          strokeWidth="3"
          strokeLinejoin="round"
        />
        <ellipse
          cx="22"
          cy="18"
          rx="6.5"
          ry="3.5"
          transform="rotate(-28 22 18)"
          fill="#FFFFFF"
          fillOpacity="0.65"
        />
      </svg>
    </motion.div>
  );
}

function TopHeartOrbitalEmblem() {
  return (
    <motion.div
      animate={{ y: [-6, 6, -6] }}
      transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut' }}
      className="relative mx-auto flex h-32 w-56 items-center justify-center sm:h-36 sm:w-64"
    >
      <div className="relative h-28 w-28 overflow-hidden rounded-full border-2 border-[#FFD35A]/90 shadow-[0_14px_30px_rgba(6,18,75,0.65)] sm:h-32 sm:w-32">
        <img
          src="/manasu-logo.png"
          alt="Manasu"
          className="h-full w-full object-cover object-[center_28%]"
        />
      </div>

      <motion.div
        aria-hidden="true"
        animate={{ scale: [0.9, 1.15, 0.9], opacity: [0.75, 1, 0.75] }}
        transition={{ duration: 2.8, repeat: Infinity, ease: 'easeInOut' }}
        className="pointer-events-none absolute right-7 top-2 z-30 h-8 w-8 rounded-full bg-[radial-gradient(circle,#FFFFFF_0%,rgba(255,245,190,0.65)_35%,transparent_72%)] blur-[1px]"
      />
    </motion.div>
  );
}

function GoogleGlyph() {
  return (
    <svg viewBox="0 0 24 24" className="h-7 w-7 shrink-0">
      <path fill="#4285F4" d="M21.8 12.2c0-.7-.1-1.4-.2-2H12v3.8h5.5c-.2 1.3-1 2.4-2.1 3.1v2.6h3.4c2-1.8 3-4.5 3-7.5z" />
      <path fill="#34A853" d="M12 22c2.9 0 5.3-1 7.1-2.6l-3.4-2.6c-1 .7-2.2 1.1-3.7 1.1-2.8 0-5.2-1.9-6.1-4.5H2.4v2.7C4.2 19.6 7.8 22 12 22z" />
      <path fill="#FBBC05" d="M5.9 13.4c-.2-.7-.4-1.4-.4-2.2s.2-1.5.4-2.2V6.3H2.4C1.7 7.7 1.3 9.3 1.3 11.2s.4 3.5 1.1 4.9l3.5-2.7z" />
      <path fill="#EA4335" d="M12 4.4c1.6 0 3 .5 4.1 1.6l3.1-3.1C17.3 1.1 14.9 0 12 0 7.8 0 4.2 2.4 2.4 5.9l3.5 2.7c.9-2.6 3.3-4.2 6.1-4.2z" />
    </svg>
  );
}

function FacebookGlyph() {
  return (
    <span className="flex h-7 w-7 shrink-0 items-center justify-center font-sans text-3xl font-extrabold leading-none text-[#1877F2]">
      f
    </span>
  );
}

export default function ManasuStyledScreen({
  brandTitle = 'Manasu',
  tagline = 'Connect ♥ Chat ♥ Make Friends',
  showTopHeartEmblem = true,
  onGoogleClick,
  onFacebookClick,
  onPhoneClick,
  onEmailClick,
  footerPrompt = 'Already have an account?',
  footerActionLabel = 'Login',
  onFooterActionClick
}) {
  const authOptions = [
    { id: 'google', label: 'Continue with Google', variant: 'silver', icon: <GoogleGlyph />, onClick: onGoogleClick },
    { id: 'facebook', label: 'Continue with Facebook', variant: 'silver', icon: <FacebookGlyph />, onClick: onFacebookClick },
    { id: 'phone', label: 'Continue with Phone', variant: 'silver', icon: <Phone className="h-6 w-6 fill-[#111827] text-[#111827]" />, onClick: onPhoneClick },
    { id: 'email', label: 'Sign Up with Email', variant: 'gold', icon: <UserPlus className="h-6 w-6 stroke-[2.5] text-[#141414]" />, onClick: onEmailClick }
  ];

  return (
    <div className="relative min-h-dvh w-full overflow-hidden bg-[linear-gradient(115deg,#0836B8_0%,#0B4FE0_34%,#561CE6_72%,#8A21FF_100%)] text-white">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_22%_18%,rgba(120,215,255,0.34),transparent_38%),radial-gradient(circle_at_78%_28%,rgba(232,96,255,0.32),transparent_42%),radial-gradient(circle_at_68%_78%,rgba(148,54,255,0.36),transparent_45%)]"
      />

      <FloatingHeart color="blue" size={44} rotateDeg={-14} floatY={12} duration={4.2} className="left-[8%] top-[6%]" />
      <FloatingHeart color="pink" size={34} rotateDeg={-18} floatY={10} duration={3.8} delay={0.4} className="left-[4%] top-[18%]" />
      <FloatingHeart color="blue" size={44} rotateDeg={14} floatY={12} duration={4.6} delay={0.2} className="right-[8%] top-[6%]" />
      <FloatingHeart color="pink" size={34} rotateDeg={18} floatY={10} duration={3.9} delay={0.6} className="right-[4%] top-[16%]" />
      <FloatingHeart color="blue" size={38} rotateDeg={-12} floatY={10} duration={4.3} delay={0.2} className="bottom-[4%] left-[8%]" />
      <FloatingHeart color="pink" size={40} rotateDeg={14} floatY={11} duration={4.5} delay={0.6} className="bottom-[4%] right-[8%]" />

      <main className="relative z-10 mx-auto flex min-h-dvh w-full max-w-md flex-col items-center justify-center px-5 py-8 sm:max-w-lg">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
          className="flex w-full flex-col items-center"
        >
          {showTopHeartEmblem && <TopHeartOrbitalEmblem />}

          <div className="mt-2 flex items-center justify-center gap-2">
            <h1 className="text-5xl font-black tracking-tight text-white drop-shadow-[0_4px_14px_rgba(0,0,0,0.45)] sm:text-6xl">
              {brandTitle}
            </h1>
            <motion.span
              aria-hidden="true"
              animate={{ scale: [1, 1.15, 1] }}
              transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
              className="text-3xl text-[#FF4FD8] drop-shadow-[0_2px_10px_rgba(255,79,216,0.65)] sm:text-4xl"
            >
              ♥
            </motion.span>
          </div>

          <p className="mt-2 text-center text-base font-bold tracking-wide text-white drop-shadow-[0_2px_8px_rgba(0,0,0,0.45)] sm:text-lg">
            {tagline}
          </p>

          <div
            aria-hidden="true"
            className="mt-3 h-3 w-72 rounded-t-[100%] border-t-2 border-[#FFD764]/85 shadow-[0_-4px_14px_rgba(255,215,100,0.45)] sm:w-80"
          />

          <div className="mt-3 flex w-full flex-col gap-3.5">
            {authOptions.map((item, idx) => {
              const isGold = item.variant === 'gold';
              return (
                <motion.button
                  key={item.id}
                  type="button"
                  onClick={item.onClick}
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.12 + idx * 0.07, duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
                  whileHover={{ y: -2, scale: 1.012 }}
                  whileTap={{ scale: 0.985 }}
                  className={
                    isGold
                      ? 'group relative flex h-14 w-full cursor-pointer items-center justify-center rounded-full border-2 border-[#FFE680] bg-[linear-gradient(180deg,#FFE15C_0%,#F6B819_52%,#D98904_100%)] px-6 text-[#141414] shadow-[0_8px_24px_rgba(246,184,25,0.45)] transition-shadow hover:shadow-[0_10px_28px_rgba(255,225,92,0.65)]'
                      : 'group relative flex h-14 w-full cursor-pointer items-center rounded-full border-2 border-[#F5C954] bg-[linear-gradient(180deg,#FFFFFF_0%,#EEF2FC_55%,#DCE4F7_100%)] px-5 text-[#111827] shadow-[0_8px_20px_rgba(7,16,64,0.38)] transition-shadow hover:shadow-[0_10px_26px_rgba(255,255,255,0.28)]'
                  }
                >
                  {isGold ? (
                    <div className="flex items-center gap-3 text-lg font-extrabold tracking-tight sm:text-xl">
                      {item.icon}
                      <span>{item.label}</span>
                    </div>
                  ) : (
                    <>
                      <div className="flex w-11 items-center justify-center">{item.icon}</div>
                      <div className="mx-3 h-7 w-[1.5px] bg-[#CBD5E1]" />
                      <span className="flex-1 text-left text-base font-bold tracking-tight text-[#111827] sm:text-lg">
                        {item.label}
                      </span>
                      <ChevronRight className="h-5 w-5 text-[#111827] transition-transform group-hover:translate-x-0.5" />
                    </>
                  )}
                </motion.button>
              );
            })}
          </div>

          <div className="mt-5 flex w-full items-center justify-center gap-3 text-sm font-semibold sm:text-base">
            <span className="h-[1px] max-w-20 flex-1 bg-white/40" />
            <p className="text-white/95">
              {footerPrompt}{' '}
              <button
                type="button"
                onClick={onFooterActionClick}
                className="cursor-pointer font-extrabold text-[#FFD54F] underline-offset-4 hover:underline"
              >
                {footerActionLabel}
              </button>
            </p>
            <span className="h-[1px] max-w-20 flex-1 bg-white/40" />
          </div>
        </motion.div>
      </main>
    </div>
  );
}
