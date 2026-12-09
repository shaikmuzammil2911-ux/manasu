import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  Bell,
  Camera,
  Check,
  ChevronRight,
  Crown,
  Flame,
  Gift,
  Globe,
  Heart,
  HelpCircle,
  History,
  Home,
  Info,
  Lock,
  LogOut,
  Mic,
  MicOff,
  MoreHorizontal,
  Phone,
  PhoneOff,
  Plus,
  Search,
  Settings,
  Share2,
  Shield,
  Sparkles,
  Trash2,
  Trophy,
  User,
  Users,
  Video,
  Volume2,
  Wallet,
  X,
  Compass
} from 'lucide-react';
import { ManasuHeartEmblem, ManasuWordmark } from '../components/ManasuLogo';
import { POPULAR_ROOMS, SUPPORTED_LANGUAGES, VIDEO_RANKS_DATA } from '../data/mockData';

export default function UserApp({ hosts, rates, calls, onCompleteCall, onReportUser }) {
  const [screen, setScreen] = useState('splash');
  const [walletBalance, setWalletBalance] = useState(150);
  const [isPremium, setIsPremium] = useState(false);
  const [selectedHost, setSelectedHost] = useState(hosts[0]);
  const [activeCallType, setActiveCallType] = useState('audio');
  const [callSeconds, setCallSeconds] = useState(45);
  const [isMuted, setIsMuted] = useState(false);
  const [isSpeaker, setIsSpeaker] = useState(true);
  const [isCamOn, setIsCamOn] = useState(true);

  // Auth & Profile state
  const [phone, setPhone] = useState('+91 98765 43210');
  const [otp, setOtp] = useState(['7', '2', '3', '4', '8', '6']);
  const [otpTimer, setOtpTimer] = useState(45);
  const [displayName, setDisplayName] = useState('Shaik Muzammil');
  const [userEmail] = useState('muzammilshaik826@gmail.com');
  const [ageConfirmed, setAgeConfirmed] = useState(true);
  const [preferredLang, setPreferredLang] = useState('English');

  // UI filters & modals
  const [rankTab, setRankTab] = useState('Popular');
  const [historyTab, setHistoryTab] = useState('calls');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedLanguage, setSelectedLanguage] = useState('All');
  const [toast, setToast] = useState('');
  const [showRechargeModal, setShowRechargeModal] = useState(false);
  const [blockedHostIds, setBlockedHostIds] = useState([]);

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 2600);
  };

  // Auto-advance Splash Screen after 2.5 seconds (2 to 3 seconds per requirement)
  useEffect(() => {
    if (screen !== 'splash') return;
    const timer = setTimeout(() => {
      setScreen('onboarding');
    }, 2500);
    return () => clearTimeout(timer);
  }, [screen]);

  // OTP countdown timer
  useEffect(() => {
    if (screen !== 'otp' || otpTimer <= 0) return;
    const interval = setInterval(() => setOtpTimer((t) => Math.max(0, t - 1)), 1000);
    return () => clearInterval(interval);
  }, [screen, otpTimer]);

  // Active call timer
  useEffect(() => {
    if (screen !== 'audioCall' && screen !== 'videoCall') return;
    const interval = setInterval(() => setCallSeconds((s) => s + 1), 1000);
    return () => clearInterval(interval);
  }, [screen]);

  const formatTimer = (sec) => {
    const m = String(Math.floor(sec / 60)).padStart(2, '0');
    const s = String(sec % 60).padStart(2, '0');
    return `00:${m}:${s}`;
  };

  const startCall = (host, type) => {
    const rate = type === 'video' ? rates.videoRatePerMin : rates.audioRatePerMin;
    if (walletBalance < rate) {
      showToast(`Minimum ₹${rate} balance required. Please recharge.`);
      setScreen('wallet');
      return;
    }
    setSelectedHost(host);
    setActiveCallType(type);
    setCallSeconds(1);
    setIsMuted(false);
    setScreen(type === 'video' ? 'videoCall' : 'audioCall');
  };

  const endCall = () => {
    const mins = Math.max(1, Math.ceil(callSeconds / 60));
    const rate = activeCallType === 'video' ? rates.videoRatePerMin : rates.audioRatePerMin;
    const charge = mins * rate;
    setWalletBalance((b) => Math.max(0, b - charge));
    onCompleteCall({
      caller: displayName,
      host: selectedHost.name,
      hostId: selectedHost.id,
      agencyId: selectedHost.agencyId,
      callType: activeCallType,
      durationSeconds: callSeconds
    });
    showToast(`Call ended • ${mins} min • ₹${charge} billed`);
    setScreen('home');
  };

  const visibleHosts = hosts.filter(
    (h) =>
      !blockedHostIds.includes(h.id) &&
      (selectedLanguage === 'All' || h.languages.includes(selectedLanguage)) &&
      (h.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        h.languages.some((l) => l.toLowerCase().includes(searchQuery.toLowerCase())))
  );

  return (
    <div className="manasu-bg">
      {/* Toast notification */}
      {toast && (
        <div
          style={{
            position: 'absolute',
            top: 14,
            left: '50%',
            transform: 'translateX(-50%)',
            zIndex: 90,
            background: 'rgba(7, 27, 102, 0.95)',
            border: '1px solid #FFC33D',
            color: '#fff',
            padding: '8px 16px',
            borderRadius: 999,
            fontSize: 12.5,
            fontWeight: 600,
            boxShadow: '0 8px 24px rgba(0,0,0,0.45)',
            whiteSpace: 'nowrap'
          }}
        >
          {toast}
        </div>
      )}

      {/* 1. SPLASH SCREEN (2.5s auto-advance, NO battery/Wi-Fi bar) */}
      {screen === 'splash' && (
        <div
          onClick={() => setScreen('onboarding')}
          style={{
            flex: 1,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '48px 24px 36px',
            cursor: 'pointer',
            position: 'relative'
          }}
        >
          <div className="floating-heart" style={{ top: 28, left: 26, fontSize: 28, color: '#38BDF8' }}>♥</div>
          <div className="floating-heart" style={{ top: 44, right: 24, fontSize: 22, color: '#F42BBE' }}>♥</div>
          <div className="floating-heart" style={{ bottom: 130, left: 22, fontSize: 24, color: '#A855F7' }}>♥</div>
          <div className="floating-heart" style={{ bottom: 120, right: 26, fontSize: 26, color: '#F42BBE' }}>♥</div>

          <div style={{ marginTop: 24, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
            <ManasuHeartEmblem size={116} />
            <div style={{ marginTop: 10 }}>
              <ManasuWordmark size={42} showTagline />
            </div>
          </div>

          <div style={{ textAlign: 'center', margin: '18px 0' }}>
            <div
              style={{
                fontFamily: "'Outfit', sans-serif",
                fontSize: 28,
                fontWeight: 700,
                fontStyle: 'italic',
                color: '#FFFFFF',
                lineHeight: 1.2
              }}
            >
              Together
              <br />
              <span style={{ color: '#FFC33D' }}>is Better...</span>
            </div>
          </div>

          <div style={{ width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16 }}>
            <div style={{ display: 'flex', gap: 8 }}>
              <span style={{ width: 9, height: 9, borderRadius: '50%', background: '#FFFFFF' }} />
              <span style={{ width: 9, height: 9, borderRadius: '50%', background: 'rgba(255,255,255,0.4)' }} />
              <span style={{ width: 9, height: 9, borderRadius: '50%', background: 'rgba(255,255,255,0.4)' }} />
              <span style={{ width: 9, height: 9, borderRadius: '50%', background: 'rgba(255,255,255,0.4)' }} />
            </div>
            <button className="btn-gold" onClick={() => setScreen('onboarding')}>
              <span>Get Started</span>
              <ChevronRight size={20} strokeWidth={3} />
            </button>
            <span style={{ fontSize: 11.5, color: 'rgba(255,255,255,0.75)' }}>Launching in 2.5s...</span>
          </div>
        </div>
      )}

      {/* 2. ONBOARDING SCREEN */}
      {screen === 'onboarding' && (
        <div
          style={{
            flex: 1,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '28px 24px 32px'
          }}
        >
          <div style={{ width: '100%', display: 'flex', justifyContent: 'flex-end' }}>
            <button
              onClick={() => setScreen('auth')}
              style={{ background: 'transparent', border: 'none', color: '#E2E8F0', fontSize: 13, fontWeight: 600, cursor: 'pointer' }}
            >
              Skip
            </button>
          </div>

          <div
            style={{
              width: 240,
              height: 240,
              borderRadius: '50%',
              background: 'radial-gradient(circle, rgba(244,43,190,0.35) 0%, rgba(7,85,217,0.2) 70%)',
              border: '2px solid rgba(255,255,255,0.25)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              position: 'relative',
              overflow: 'hidden',
              boxShadow: '0 20px 50px rgba(7,27,102,0.5)'
            }}
          >
            <img
              src="https://images.unsplash.com/photo-1529156069898-49953e39b3ac?auto=format&fit=crop&w=500&q=80"
              alt="Connect with Amazing People"
              style={{ width: '100%', height: '100%', objectFit: 'cover' }}
            />
          </div>

          <div style={{ textAlign: 'center', padding: '0 8px' }}>
            <h1 style={{ fontSize: 28, fontWeight: 800, margin: 0, lineHeight: 1.2 }}>
              Connect with <span style={{ color: '#FFC33D' }}>Amazing</span> People
            </h1>
            <p style={{ fontSize: 15, color: '#E0EAFF', marginTop: 12, lineHeight: 1.45 }}>
              Chat, Share, and Make New Friends through safe 1-to-1 audio & video calls.
            </p>
          </div>

          <div style={{ width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 18 }}>
            <div style={{ display: 'flex', gap: 8 }}>
              <span style={{ width: 10, height: 10, borderRadius: '50%', background: '#FFC33D' }} />
              <span style={{ width: 10, height: 10, borderRadius: '50%', background: 'rgba(255,255,255,0.4)' }} />
              <span style={{ width: 10, height: 10, borderRadius: '50%', background: 'rgba(255,255,255,0.4)' }} />
            </div>
            <button className="btn-gold" onClick={() => setScreen('auth')}>
              <span>Next</span>
              <ChevronRight size={20} strokeWidth={3} />
            </button>
          </div>
        </div>
      )}

      {/* 3. AUTH / LOGIN SCREEN */}
      {screen === 'auth' && (
        <div
          style={{
            flex: 1,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '32px 22px 28px'
          }}
        >
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', marginTop: 8 }}>
            <ManasuHeartEmblem size={88} />
            <div style={{ marginTop: 6 }}>
              <ManasuWordmark size={34} showTagline />
            </div>
          </div>

          <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: 12 }}>
            <button className="btn-silver" onClick={() => setScreen('profileSetup')}>
              <span style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <span style={{ width: 26, height: 26, borderRadius: '50%', background: '#F1F5FF', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, color: '#EA4335' }}>G</span>
                Continue with Google
              </span>
              <ChevronRight size={18} />
            </button>

            <button className="btn-silver" onClick={() => setScreen('profileSetup')}>
              <span style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <span style={{ width: 26, height: 26, borderRadius: '50%', background: '#1877F2', color: '#fff', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800 }}>f</span>
                Continue with Facebook
              </span>
              <ChevronRight size={18} />
            </button>

            <button className="btn-silver" onClick={() => setScreen('otp')}>
              <span style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <span style={{ width: 26, height: 26, borderRadius: '50%', background: '#E0EAFF', color: '#071B66', display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Phone size={15} />
                </span>
                Continue with Phone
              </span>
              <ChevronRight size={18} />
            </button>

            <button className="btn-gold" style={{ marginTop: 4 }} onClick={() => setScreen('otp')}>
              <User size={18} />
              <span>Sign Up with Email</span>
            </button>
          </div>

          <div style={{ textAlign: 'center', fontSize: 13.5, color: '#E2E8F0' }}>
            Already have an account?{' '}
            <button
              onClick={() => setScreen('otp')}
              style={{ background: 'none', border: 'none', color: '#FFC33D', fontWeight: 700, cursor: 'pointer', fontSize: 13.5 }}
            >
              Login
            </button>
            <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.68)', marginTop: 8 }}>
              By continuing you agree to Manasu Terms & Privacy Policy
            </div>
          </div>
        </div>
      )}

      {/* 4. MOBILE OTP VERIFICATION SCREEN */}
      {screen === 'otp' && (
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', padding: '20px 22px 28px' }}>
          <button
            onClick={() => setScreen('auth')}
            style={{ width: 38, height: 38, borderRadius: '50%', background: 'rgba(255,255,255,0.16)', border: 'none', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}
          >
            <ArrowLeft size={20} />
          </button>

          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', marginTop: 12 }}>
            <ManasuHeartEmblem size={78} />
            <ManasuWordmark size={30} showTagline={false} />
          </div>

          <div style={{ textAlign: 'center', marginTop: 22 }}>
            <h2 style={{ margin: 0, fontSize: 24, fontWeight: 800 }}>Verify Your Mobile</h2>
            <p style={{ margin: '8px 0 0', fontSize: 13.5, color: '#DCE6FF' }}>
              Enter the 6-digit code sent to <strong>{phone}</strong>
            </p>
            <input
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              style={{
                marginTop: 10,
                background: 'rgba(255,255,255,0.12)',
                border: '1px solid rgba(255,255,255,0.25)',
                color: '#fff',
                borderRadius: 999,
                padding: '6px 14px',
                fontSize: 12.5,
                textAlign: 'center'
              }}
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(6, 1fr)', gap: 8, margin: '26px 0' }}>
            {otp.map((digit, i) => (
              <input
                key={i}
                maxLength={1}
                value={digit}
                onChange={(e) => {
                  const next = [...otp];
                  next[i] = e.target.value.replace(/\D/g, '');
                  setOtp(next);
                }}
                style={{
                  height: 54,
                  borderRadius: 14,
                  border: '2px solid rgba(255,255,255,0.75)',
                  background: 'rgba(255,255,255,0.94)',
                  color: '#071B66',
                  fontSize: 22,
                  fontWeight: 800,
                  textAlign: 'center'
                }}
              />
            ))}
          </div>

          <button className="btn-gold" onClick={() => setScreen('profileSetup')}>
            <span>Verify</span>
            <ChevronRight size={20} strokeWidth={3} />
          </button>

          <div style={{ textAlign: 'center', marginTop: 18, fontSize: 13.5 }}>
            Resend OTP in{' '}
            <span style={{ color: '#FFC33D', fontWeight: 800 }}>
              00:{String(otpTimer).padStart(2, '0')}
            </span>
            {otpTimer === 0 && (
              <button
                onClick={() => setOtpTimer(45)}
                style={{ marginLeft: 8, background: 'none', border: 'none', color: '#FFC33D', fontWeight: 700, textDecoration: 'underline', cursor: 'pointer' }}
              >
                Resend now
              </button>
            )}
          </div>
        </div>
      )}

      {/* 5. PROFILE SETUP SCREEN (Brief requirement) */}
      {screen === 'profileSetup' && (
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', padding: '22px 20px 28px', gap: 16 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <button
              onClick={() => setScreen('auth')}
              style={{ width: 36, height: 36, borderRadius: '50%', background: 'rgba(255,255,255,0.16)', border: 'none', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}
            >
              <ArrowLeft size={18} />
            </button>
            <h2 style={{ margin: 0, fontSize: 20, fontWeight: 800 }}>Complete Your Profile</h2>
          </div>

          <div style={{ background: 'rgba(255,255,255,0.95)', borderRadius: 22, padding: 18, color: '#071B66', display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
              <img
                src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=80"
                alt="User avatar"
                style={{ width: 64, height: 64, borderRadius: '50%', objectFit: 'cover', border: '3px solid #0755D9' }}
              />
              <div>
                <div style={{ fontWeight: 800, fontSize: 15 }}>Profile Photo</div>
                <div style={{ fontSize: 12, color: '#5C6B9C' }}>Verified safe avatar</div>
              </div>
            </div>

            <div>
              <label style={{ fontSize: 12, fontWeight: 700, color: '#5C6B9C' }}>Display Name</label>
              <input
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                style={{ width: '100%', marginTop: 6, padding: '11px 14px', borderRadius: 12, border: '1.5px solid #D5E0FA', fontSize: 14, fontWeight: 600 }}
              />
            </div>

            <div>
              <label style={{ fontSize: 12, fontWeight: 700, color: '#5C6B9C' }}>Preferred Language</label>
              <select
                value={preferredLang}
                onChange={(e) => setPreferredLang(e.target.value)}
                style={{ width: '100%', marginTop: 6, padding: '11px 14px', borderRadius: 12, border: '1.5px solid #D5E0FA', fontSize: 14, fontWeight: 600 }}
              >
                <option>English</option>
                <option>Telugu</option>
                <option>Hindi</option>
                <option>Tamil</option>
              </select>
            </div>

            <label style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 13, fontWeight: 600, cursor: 'pointer' }}>
              <input type="checkbox" checked={ageConfirmed} onChange={(e) => setAgeConfirmed(e.target.checked)} />
              <span>I confirm I am 18+ years old and agree to community rules.</span>
            </label>
          </div>

          <button
            className="btn-gold"
            onClick={() => {
              if (!ageConfirmed) {
                showToast('Please confirm you are 18+ to continue.');
                return;
              }
              setScreen('home');
            }}
          >
            <span>Enter Manasu</span>
            <ChevronRight size={20} strokeWidth={3} />
          </button>
        </div>
      )}

      {/* 6. HOME / DISCOVER SCREEN */}
      {screen === 'home' && (
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', paddingBottom: 8 }}>
          {/* Header */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '14px 16px 8px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <ManasuHeartEmblem size={36} />
              <span style={{ fontFamily: "'Outfit', sans-serif", fontSize: 22, fontWeight: 800 }}>
                Manasu <span style={{ color: '#F42BBE' }}>♥</span>
              </span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <button
                onClick={() => setScreen('wallet')}
                style={{
                  background: 'rgba(255,255,255,0.16)',
                  border: '1px solid rgba(255,195,61,0.6)',
                  color: '#FFC33D',
                  borderRadius: 999,
                  padding: '5px 10px',
                  fontSize: 12,
                  fontWeight: 800,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 5,
                  cursor: 'pointer'
                }}
              >
                <Wallet size={14} /> ₹{walletBalance}
              </button>
              <button
                onClick={() => setScreen('history')}
                style={{ position: 'relative', background: 'none', border: 'none', color: '#fff', cursor: 'pointer' }}
              >
                <Bell size={21} />
                <span style={{ position: 'absolute', top: -4, right: -4, background: '#F43F5E', color: '#fff', fontSize: 10, fontWeight: 800, width: 16, height: 16, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>3</span>
              </button>
              <button
                onClick={() => setScreen('settings')}
                style={{ background: 'none', border: 'none', color: '#fff', cursor: 'pointer' }}
              >
                <Settings size={21} />
              </button>
            </div>
          </div>

          <div style={{ padding: '0 14px', flex: 1, overflowY: 'auto' }}>
            {/* Pill Tagline */}
            <div
              style={{
                background: 'linear-gradient(90deg, #FFFFFF 0%, #FFE6F7 100%)',
                color: '#071B66',
                borderRadius: 999,
                padding: '9px 14px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 8,
                fontWeight: 800,
                fontSize: 13.5,
                boxShadow: '0 6px 18px rgba(7,27,102,0.28)',
                marginBottom: 12
              }}
            >
              <span style={{ color: '#F42BBE' }}>♥</span>
              <span>Connect. Chat. Make Friends</span>
              <span style={{ color: '#F42BBE' }}>♥</span>
            </div>

            {/* Search bar */}
            <div style={{ position: 'relative', marginBottom: 8 }}>
              <Search size={15} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: '#5C6B9C' }} />
              <input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search hosts or languages (Telugu, Hindi, English)..."
                style={{
                  width: '100%',
                  padding: '9px 12px 9px 34px',
                  borderRadius: 999,
                  border: 'none',
                  background: 'rgba(255,255,255,0.92)',
                  color: '#071B66',
                  fontSize: 12.5,
                  fontWeight: 600
                }}
              />
            </div>

            {/* Language Selection Dropdown below Search Box */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
              <div style={{ position: 'relative', flex: 1 }}>
                <Globe size={14} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: '#0755D9', pointerEvents: 'none' }} />
                <select
                  value={selectedLanguage}
                  onChange={(e) => setSelectedLanguage(e.target.value)}
                  aria-label="Select Language"
                  style={{
                    width: '100%',
                    padding: '8px 14px 8px 34px',
                    borderRadius: 999,
                    border: '1.5px solid rgba(255, 195, 61, 0.75)',
                    background: 'rgba(255, 255, 255, 0.96)',
                    color: '#071B66',
                    fontSize: 12.5,
                    fontWeight: 800,
                    cursor: 'pointer'
                  }}
                >
                  <option value="All">🌐 Select Language (All: Telugu, Hindi, English, Tamil, Kannada...)</option>
                  {SUPPORTED_LANGUAGES.map((lang) => (
                    <option key={lang} value={lang}>
                      {lang}
                    </option>
                  ))}
                </select>
              </div>
              {selectedLanguage !== 'All' && (
                <button
                  onClick={() => setSelectedLanguage('All')}
                  style={{
                    border: '1px solid rgba(255,255,255,0.35)',
                    background: 'rgba(255,255,255,0.16)',
                    color: '#FFFFFF',
                    borderRadius: 999,
                    padding: '7px 12px',
                    fontSize: 11.5,
                    fontWeight: 700,
                    cursor: 'pointer',
                    whiteSpace: 'nowrap'
                  }}
                >
                  Reset
                </button>
              )}
            </div>

            {/* Related Language Section (opens when a language is clicked/selected) */}
            {selectedLanguage !== 'All' && (
              <div
                className="screen-animate"
                style={{
                  background: 'rgba(255, 255, 255, 0.14)',
                  border: '1.5px solid rgba(255, 195, 61, 0.65)',
                  borderRadius: 18,
                  padding: 12,
                  marginBottom: 14
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
                  <div>
                    <div style={{ fontSize: 14.5, fontWeight: 800, color: '#FFC33D' }}>
                      {selectedLanguage} Language Section
                    </div>
                    <div style={{ fontSize: 11, color: '#E0EAFF' }}>
                      {visibleHosts.length} {selectedLanguage}-speaking host{visibleHosts.length === 1 ? '' : 's'} available
                    </div>
                  </div>
                  <span className="badge badge-gold">{selectedLanguage}</span>
                </div>

                {visibleHosts.length === 0 ? (
                  <div style={{ background: 'rgba(255,255,255,0.92)', color: '#071B66', borderRadius: 12, padding: 12, fontSize: 12.5, fontWeight: 700, textAlign: 'center' }}>
                    No hosts currently online for {selectedLanguage}.
                  </div>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                    {visibleHosts.map((host) => (
                      <div
                        key={`lang-${host.id}`}
                        onClick={() => {
                          setSelectedHost(host);
                          setScreen('hostProfile');
                        }}
                        style={{
                          background: '#FFFFFF',
                          borderRadius: 14,
                          padding: '8px 10px',
                          color: '#071B66',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          gap: 8,
                          cursor: 'pointer'
                        }}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                          <img src={host.avatar} alt={host.name} style={{ width: 42, height: 42, borderRadius: '50%', objectFit: 'cover', border: '2px solid #0755D9' }} />
                          <div>
                            <div style={{ fontWeight: 800, fontSize: 13.5 }}>{host.name}</div>
                            <div style={{ fontSize: 10.5, color: '#5C6B9C', fontWeight: 600 }}>
                              {host.languages.join(' • ')}
                            </div>
                          </div>
                        </div>
                        <div style={{ display: 'flex', gap: 5 }}>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              startCall(host, 'audio');
                            }}
                            style={{ border: '1px solid #D5E0FA', background: '#F1F5FF', color: '#071B66', borderRadius: 999, padding: '6px 9px', fontSize: 10.5, fontWeight: 800, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 3 }}
                          >
                            <Phone size={11} /> ₹{rates.audioRatePerMin}
                          </button>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              startCall(host, 'video');
                            }}
                            style={{ border: 'none', background: 'linear-gradient(135deg, #FFC33D 0%, #F59E0B 100%)', color: '#071B66', borderRadius: 999, padding: '6px 9px', fontSize: 10.5, fontWeight: 800, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 3 }}
                          >
                            <Video size={11} /> ₹{rates.videoRatePerMin}
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* People Online (3-column horizontal cards matching image copy 5.png) */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
              <h3 style={{ margin: 0, fontSize: 16.5, fontWeight: 800 }}>People Online</h3>
              <button
                onClick={() => setScreen('videoRanks')}
                style={{ background: 'none', border: 'none', color: '#E0EAFF', fontSize: 12.5, fontWeight: 700, cursor: 'pointer' }}
              >
                See All →
              </button>
            </div>

            <div className="screen-animate" style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8, marginBottom: 14 }}>
              {visibleHosts.slice(0, 3).map((host) => (
                <div
                  key={host.id}
                  className="manasu-card-hover"
                  onClick={() => {
                    setSelectedHost(host);
                    setScreen('hostProfile');
                  }}
                  style={{
                    background: '#FFFFFF',
                    borderRadius: 16,
                    padding: 6,
                    color: '#071B66',
                    cursor: 'pointer',
                    boxShadow: '0 8px 20px rgba(7,27,102,0.32)',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 4
                  }}
                >
                  <div style={{ position: 'relative', borderRadius: 12, overflow: 'hidden', height: 92 }}>
                    <img src={host.avatar} alt={host.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                    <span
                      style={{
                        position: 'absolute',
                        top: 6,
                        right: 6,
                        width: 10,
                        height: 10,
                        borderRadius: '50%',
                        background: host.onlineStatus === 'online' ? '#16C765' : '#F59E0B',
                        border: '2px solid #fff'
                      }}
                    />
                  </div>
                  <div style={{ fontWeight: 800, fontSize: 13, textAlign: 'center', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {host.name}
                  </div>
                  <div style={{ fontSize: 10, color: '#5C6B9C', fontWeight: 600, textAlign: 'center' }}>
                    <span style={{ color: '#F42BBE' }}>📍</span> {host.distance}
                  </div>
                  <div style={{ fontSize: 9.5, color: '#0755D9', fontWeight: 700, textAlign: 'center' }}>
                    ₹{rates.audioRatePerMin}/m • ₹{rates.videoRatePerMin}/m
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 4, marginTop: 2 }}>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        startCall(host, 'audio');
                      }}
                      style={{ border: '1px solid #D5E0FA', background: '#F1F5FF', color: '#071B66', borderRadius: 999, padding: '5px 2px', fontSize: 10, fontWeight: 800, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 3, cursor: 'pointer' }}
                    >
                      <Phone size={10} /> Call
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        startCall(host, 'video');
                      }}
                      style={{ border: 'none', background: 'linear-gradient(135deg, #FFC33D 0%, #F59E0B 100%)', color: '#071B66', borderRadius: 999, padding: '5px 2px', fontSize: 10, fontWeight: 800, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 3, cursor: 'pointer' }}
                    >
                      <Video size={10} /> Video
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* Popular Rooms */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
              <h3 style={{ margin: 0, fontSize: 16.5, fontWeight: 800 }}>Popular Rooms</h3>
              <button
                onClick={() => setScreen('videoRanks')}
                style={{ background: 'none', border: 'none', color: '#E0EAFF', fontSize: 12.5, fontWeight: 700, cursor: 'pointer' }}
              >
                See All →
              </button>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 10, marginBottom: 14 }}>
              {POPULAR_ROOMS.map((room) => (
                <div
                  key={room.id}
                  onClick={() => setScreen('videoRanks')}
                  style={{
                    position: 'relative',
                    borderRadius: 16,
                    overflow: 'hidden',
                    height: 112,
                    cursor: 'pointer',
                    border: '1.5px solid rgba(255,255,255,0.3)'
                  }}
                >
                  <img src={room.image} alt={room.title} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  <div
                    style={{
                      position: 'absolute',
                      inset: 0,
                      background: 'linear-gradient(180deg, rgba(7,27,102,0.15) 0%, rgba(7,27,102,0.86) 100%)',
                      padding: 10,
                      display: 'flex',
                      flexDirection: 'column',
                      justifyContent: 'flex-end'
                    }}
                  >
                    <div style={{ fontWeight: 800, fontSize: 13.5 }}>{room.title}</div>
                    <div style={{ fontSize: 11, color: '#DCE6FF' }}>👥 {room.onlineCount}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Bottom Nav + Refer Page */}
          <div style={{ padding: '6px 12px 10px' }}>
            <div
              style={{
                background: '#FFFFFF',
                borderRadius: 24,
                padding: '8px 10px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-around',
                color: '#5C6B9C',
                boxShadow: '0 10px 26px rgba(7,27,102,0.45)'
              }}
            >
              <button onClick={() => setScreen('home')} style={{ background: 'none', border: 'none', color: '#F42BBE', display: 'flex', flexDirection: 'column', alignItems: 'center', fontSize: 10.5, fontWeight: 800, cursor: 'pointer' }}>
                <Home size={19} /> Home
              </button>
              <button onClick={() => setScreen('videoRanks')} style={{ background: 'none', border: 'none', color: '#5C6B9C', display: 'flex', flexDirection: 'column', alignItems: 'center', fontSize: 10.5, fontWeight: 700, cursor: 'pointer' }}>
                <Compass size={19} /> Explore
              </button>
              <button
                onClick={() => setScreen('wallet')}
                style={{
                  width: 44,
                  height: 44,
                  borderRadius: '50%',
                  border: '3px solid #fff',
                  marginTop: -22,
                  background: 'linear-gradient(135deg, #0755D9 0%, #6B22C8 100%)',
                  color: '#fff',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  boxShadow: '0 6px 16px rgba(7,85,217,0.5)',
                  cursor: 'pointer'
                }}
              >
                <Plus size={22} />
              </button>
              <button onClick={() => setScreen('history')} style={{ background: 'none', border: 'none', color: '#5C6B9C', display: 'flex', flexDirection: 'column', alignItems: 'center', fontSize: 10.5, fontWeight: 700, cursor: 'pointer', position: 'relative' }}>
                <Heart size={19} /> Activity
              </button>
              <button onClick={() => setScreen('settings')} style={{ background: 'none', border: 'none', color: '#5C6B9C', display: 'flex', flexDirection: 'column', alignItems: 'center', fontSize: 10.5, fontWeight: 700, cursor: 'pointer' }}>
                <User size={19} /> Profile
              </button>
            </div>

            <div style={{ display: 'flex', justifyContent: 'center', marginTop: 8 }}>
              <button
                onClick={() => setScreen('refer')}
                style={{
                  background: 'linear-gradient(135deg, #0A1D66 0%, #1F1261 100%)',
                  border: '1.5px solid #FFC33D',
                  color: '#FFC33D',
                  borderRadius: 999,
                  padding: '6px 20px',
                  fontSize: 12.5,
                  fontWeight: 800,
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 6,
                  cursor: 'pointer'
                }}
              >
                <Crown size={14} /> Refer Page
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 7. HOST PROFILE SCREEN */}
      {screen === 'hostProfile' && selectedHost && (
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', padding: '16px 18px 24px', gap: 14 }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <button
              onClick={() => setScreen('home')}
              style={{ width: 38, height: 38, borderRadius: '50%', background: 'rgba(255,255,255,0.18)', border: 'none', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}
            >
              <ArrowLeft size={20} />
            </button>
            <button
              onClick={() => {
                onReportUser(selectedHost.name);
                showToast(`Reported ${selectedHost.name} to Moderation Team`);
              }}
              style={{ background: 'rgba(244,63,94,0.2)', border: '1px solid rgba(244,63,94,0.5)', color: '#FFE4E6', borderRadius: 999, padding: '6px 12px', fontSize: 12, fontWeight: 700, cursor: 'pointer' }}
            >
              Report / Block
            </button>
          </div>

          <div style={{ borderRadius: 24, overflow: 'hidden', height: 260, position: 'relative', border: '2px solid rgba(255,255,255,0.28)' }}>
            <img src={selectedHost.avatar} alt={selectedHost.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            <div style={{ position: 'absolute', bottom: 12, left: 12, background: 'rgba(7,27,102,0.82)', padding: '6px 12px', borderRadius: 999, fontSize: 12, fontWeight: 700, display: 'flex', alignItems: 'center', gap: 6 }}>
              <span style={{ width: 8, height: 8, borderRadius: '50%', background: '#16C765' }} />
              {selectedHost.onlineStatus === 'online' ? 'Online Now' : 'Busy'}
            </div>
          </div>

          <div style={{ background: '#FFFFFF', borderRadius: 22, padding: 16, color: '#071B66', display: 'flex', flexDirection: 'column', gap: 10 }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <h2 style={{ margin: 0, fontSize: 22, fontWeight: 800 }}>{selectedHost.name}</h2>
              <span className="badge badge-blue">Verified Host</span>
            </div>
            <div style={{ fontSize: 13, color: '#5C6B9C', fontWeight: 600 }}>
              Languages: {selectedHost.languages.join(' • ')}
            </div>
            <p style={{ margin: 0, fontSize: 13.5, lineHeight: 1.45 }}>{selectedHost.bio}</p>
            <div style={{ background: '#F1F5FF', borderRadius: 14, padding: '10px 12px', display: 'flex', justifyContent: 'space-between', fontWeight: 800, fontSize: 13 }}>
              <span>Video: ₹{rates.videoRatePerMin} / min</span>
              <span>Audio: ₹{rates.audioRatePerMin} / min</span>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
            <button className="btn-silver" style={{ justifyContent: 'center', gap: 8 }} onClick={() => startCall(selectedHost, 'audio')}>
              <Phone size={17} /> Audio ₹{rates.audioRatePerMin}/m
            </button>
            <button className="btn-gold" onClick={() => startCall(selectedHost, 'video')}>
              <Video size={17} /> Video ₹{rates.videoRatePerMin}/m
            </button>
          </div>
        </div>
      )}

      {/* 8. AUDIO CALL SCREEN (image copy 7.png) */}
      {screen === 'audioCall' && selectedHost && (
        <div
          style={{
            flex: 1,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '22px 22px 34px',
            background: 'radial-gradient(circle at 50% 35%, rgba(244,43,190,0.32) 0%, #10084A 65%, #071B66 100%)'
          }}
        >
          <div style={{ width: '100%', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <button
              onClick={endCall}
              style={{ width: 38, height: 38, borderRadius: '50%', background: 'rgba(255,255,255,0.12)', border: 'none', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}
            >
              <ArrowLeft size={20} />
            </button>
            <span style={{ fontSize: 12, fontWeight: 700, background: 'rgba(255,195,61,0.18)', border: '1px solid #FFC33D', color: '#FFC33D', padding: '4px 12px', borderRadius: 999 }}>
              ₹{rates.audioRatePerMin}/min • Est. ₹{Math.max(1, Math.ceil(callSeconds / 60)) * rates.audioRatePerMin}
            </span>
          </div>

          <div className="screen-animate" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', position: 'relative' }}>
            <Crown size={36} color="#FFC33D" fill="#FFC33D" style={{ marginBottom: -10, zIndex: 2 }} />
            <div className="avatar-glow-ring" style={{ position: 'relative', width: 146, height: 146, borderRadius: '50%', padding: 5, background: 'linear-gradient(135deg, #FFC33D 0%, #F42BBE 100%)' }}>
              <img src={selectedHost.avatar} alt={selectedHost.name} style={{ width: '100%', height: '100%', borderRadius: '50%', objectFit: 'cover' }} />
            </div>
            <h2 style={{ margin: '18px 0 6px', fontSize: 30, fontWeight: 800, color: '#FFC33D' }}>{selectedHost.name}</h2>
            <div style={{ fontSize: 16, fontWeight: 700, color: '#FFFFFF', letterSpacing: 1 }}>
              🕒 {formatTimer(callSeconds)}
            </div>
          </div>

          {/* Animated Pink/Purple Audio Waveform */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 5, height: 54 }}>
            {[0.4, 0.7, 0.5, 0.9, 1, 0.75, 0.95, 0.6, 0.85, 0.45, 0.7, 0.4].map((h, idx) => (
              <span
                key={idx}
                style={{
                  width: 4,
                  height: `${h * 46}px`,
                  borderRadius: 99,
                  background: 'linear-gradient(180deg, #F42BBE 0%, #A855F7 100%)',
                  animation: `waveBar ${0.7 + (idx % 4) * 0.2}s ease-in-out infinite`
                }}
              />
            ))}
          </div>

          <div style={{ width: '100%', display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 8, alignItems: 'center' }}>
            <button
              onClick={() => setIsMuted(!isMuted)}
              style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 7, background: 'none', border: 'none', color: '#fff', cursor: 'pointer' }}
            >
              <span style={{ width: 54, height: 54, borderRadius: '50%', background: isMuted ? '#F42BBE' : 'rgba(255,255,255,0.14)', border: '1.5px solid rgba(255,255,255,0.45)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                {isMuted ? <MicOff size={22} /> : <Mic size={22} />}
              </span>
              <span style={{ fontSize: 12, fontWeight: 700 }}>Mute</span>
            </button>

            <button
              onClick={() => setIsSpeaker(!isSpeaker)}
              style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 7, background: 'none', border: 'none', color: '#fff', cursor: 'pointer' }}
            >
              <span style={{ width: 54, height: 54, borderRadius: '50%', background: isSpeaker ? 'rgba(7,85,217,0.65)' : 'rgba(255,255,255,0.14)', border: '1.5px solid rgba(255,255,255,0.45)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Volume2 size={22} />
              </span>
              <span style={{ fontSize: 12, fontWeight: 700 }}>Speaker</span>
            </button>

            <button
              onClick={() => {
                setActiveCallType('video');
                setScreen('videoCall');
                showToast(`Switched to Video Call (₹${rates.videoRatePerMin}/m)`);
              }}
              style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 7, background: 'none', border: 'none', color: '#FFC33D', cursor: 'pointer' }}
            >
              <span style={{ width: 54, height: 54, borderRadius: '50%', background: 'linear-gradient(135deg, #6B22C8 0%, #0755D9 100%)', border: '1.5px solid #FFC33D', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 4px 14px rgba(255,195,61,0.35)' }}>
                <Video size={22} color="#FFC33D" />
              </span>
              <span style={{ fontSize: 12, fontWeight: 800 }}>Video</span>
            </button>

            <button
              onClick={endCall}
              style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 7, background: 'none', border: 'none', color: '#FF6B8B', cursor: 'pointer' }}
            >
              <span style={{ width: 56, height: 56, borderRadius: '50%', background: '#F43F5E', border: '2px solid #fff', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 8px 24px rgba(244,63,94,0.55)' }}>
                <PhoneOff size={24} color="#fff" />
              </span>
              <span style={{ fontSize: 12, fontWeight: 800 }}>End</span>
            </button>
          </div>
        </div>
      )}

      {/* 9. VIDEO CALL SCREEN (image copy 10.png) */}
      {screen === 'videoCall' && selectedHost && (
        <div style={{ flex: 1, position: 'relative', overflow: 'hidden', background: '#071B66' }}>
          <img
            src={selectedHost.avatar}
            alt={selectedHost.name}
            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
          />
          <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(180deg, rgba(0,0,0,0.35) 0%, transparent 30%, rgba(0,0,0,0.65) 100%)' }} />

          {/* Top Bar */}
          <div style={{ position: 'absolute', top: 16, left: 16, right: 16, display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              <button
                onClick={endCall}
                style={{ width: 40, height: 40, borderRadius: '50%', background: 'rgba(0,0,0,0.45)', border: 'none', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}
              >
                <ArrowLeft size={20} />
              </button>
              <div style={{ background: 'rgba(7,27,102,0.8)', padding: '5px 12px', borderRadius: 999, fontSize: 12, fontWeight: 700 }}>
                {formatTimer(callSeconds)} • ₹{rates.videoRatePerMin}/m
              </div>
            </div>

            {/* Caller PiP */}
            <div style={{ width: 92, height: 124, borderRadius: 16, overflow: 'hidden', border: '2px solid #FFFFFF', boxShadow: '0 8px 24px rgba(0,0,0,0.45)' }}>
              <img
                src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=80"
                alt="You"
                style={{ width: '100%', height: '100%', objectFit: 'cover', opacity: isCamOn ? 1 : 0.25 }}
              />
            </div>
          </div>

          {/* Bottom Video Controls */}
          <div style={{ position: 'absolute', bottom: 26, left: 18, right: 18, display: 'flex', justifyContent: 'space-around', alignItems: 'center' }}>
            <button
              onClick={() => setIsMuted(!isMuted)}
              style={{ width: 54, height: 54, borderRadius: '50%', background: isMuted ? '#F42BBE' : 'rgba(20,14,48,0.7)', border: '1.5px solid rgba(255,255,255,0.4)', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}
            >
              {isMuted ? <MicOff size={22} /> : <Mic size={22} />}
            </button>
            <button
              onClick={() => setIsCamOn(!isCamOn)}
              style={{ width: 54, height: 54, borderRadius: '50%', background: !isCamOn ? '#F42BBE' : 'rgba(20,14,48,0.7)', border: '1.5px solid rgba(255,255,255,0.4)', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}
            >
              <Camera size={22} />
            </button>
            <button
              onClick={endCall}
              style={{ width: 62, height: 62, borderRadius: '50%', background: '#F43F5E', border: '2px solid #fff', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', boxShadow: '0 8px 24px rgba(244,63,94,0.6)' }}
            >
              <PhoneOff size={25} />
            </button>
            <button
              onClick={() => showToast('No call recording by default (Manasu Safety Policy)')}
              style={{ width: 54, height: 54, borderRadius: '50%', background: 'rgba(20,14,48,0.7)', border: '1.5px solid rgba(255,255,255,0.4)', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}
            >
              <MoreHorizontal size={22} />
            </button>
          </div>
        </div>
      )}

      {/* 10. EXPLORE / VIDEO RANKS SCREEN (image copy 6.png — Most Views & Most Calls + Join) */}
      {screen === 'videoRanks' && (
        <div className="screen-animate" style={{ flex: 1, display: 'flex', flexDirection: 'column', padding: '16px 16px 24px' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
            <button
              onClick={() => setScreen('home')}
              style={{ width: 36, height: 36, borderRadius: '50%', background: 'rgba(255,255,255,0.16)', border: 'none', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}
            >
              <ArrowLeft size={18} />
            </button>
            <Trophy size={26} color="#FFC33D" />
          </div>

          <div style={{ textAlign: 'center', marginBottom: 14 }}>
            <Crown size={30} color="#FFC33D" fill="#FFC33D" />
            <h2 style={{ margin: '4px 0', fontSize: 28, fontWeight: 800, color: '#FFC33D' }}>Video Ranks</h2>
            <div style={{ fontSize: 12.5, color: '#E0EAFF' }}>Most Views • Most Calls • Top Creators</div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 6, background: 'rgba(7,27,102,0.55)', padding: 5, borderRadius: 999, marginBottom: 14 }}>
            {['Popular', 'Most Views', 'Most Calls'].map((t) => (
              <button
                key={t}
                onClick={() => setRankTab(t)}
                style={{
                  border: 'none',
                  borderRadius: 999,
                  padding: '8px 6px',
                  fontSize: 12,
                  fontWeight: 800,
                  cursor: 'pointer',
                  background: rankTab === t ? 'linear-gradient(135deg, #FFC33D 0%, #F59E0B 100%)' : 'transparent',
                  color: rankTab === t ? '#071B66' : '#FFFFFF'
                }}
              >
                {t}
              </button>
            ))}
          </div>

          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 10, overflowY: 'auto' }}>
            {[...VIDEO_RANKS_DATA]
              .sort((a, b) => {
                if (rankTab === 'Most Calls') return b.callsNum - a.callsNum;
                return b.viewsNum - a.viewsNum;
              })
              .map((item, idx) => (
                <div
                  key={item.name}
                  className="manasu-card-hover"
                  style={{
                    background: 'linear-gradient(90deg, #FFFFFF 0%, #F3E8FF 100%)',
                    borderRadius: 20,
                    padding: '10px 12px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    color: '#071B66'
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <div style={{ width: 32, height: 32, borderRadius: '50%', background: idx === 0 ? '#FFC33D' : idx === 1 ? '#CBD5E1' : '#D97706', color: '#071B66', fontWeight: 800, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      {idx + 1}
                    </div>
                    <img src={item.avatar} alt={item.name} style={{ width: 46, height: 46, borderRadius: '50%', objectFit: 'cover', border: '2px solid #6B22C8' }} />
                    <div>
                      <div style={{ fontWeight: 800, fontSize: 14 }}>{item.name}</div>
                      <div style={{ fontSize: 11.5, color: '#5C6B9C', fontWeight: 700 }}>
                        {item.views} • {item.calls}
                      </div>
                    </div>
                  </div>
                  <button className="btn-purple" style={{ padding: '7px 14px', fontSize: 12 }} onClick={() => startCall(hosts[idx % hosts.length], 'video')}>
                    Join
                  </button>
                </div>
              ))}
          </div>

          <button className="btn-gold" style={{ marginTop: 14 }} onClick={() => showToast('Room creation request sent!')}>
            <Video size={18} />
            <span>Create Room</span>
            <ChevronRight size={18} />
          </button>
        </div>
      )}

      {/* 11. WALLET & GO PREMIUM SCREEN (image copy 9.png) */}
      {screen === 'wallet' && (
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', padding: '16px 18px 24px', gap: 14 }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <button
              onClick={() => setScreen('home')}
              style={{ width: 36, height: 36, borderRadius: '50%', background: 'rgba(255,255,255,0.16)', border: 'none', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}
            >
              <ArrowLeft size={18} />
            </button>
            <button
              onClick={() => setScreen('home')}
              style={{ width: 36, height: 36, borderRadius: '50%', background: 'rgba(255,255,255,0.16)', border: 'none', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}
            >
              <X size={18} />
            </button>
          </div>

          <div style={{ textAlign: 'center' }}>
            <Crown size={44} color="#FFC33D" fill="#FFC33D" />
            <h2 style={{ margin: '4px 0', fontSize: 30, fontWeight: 800 }}>
              Go <span style={{ color: '#FFC33D' }}>Premium</span>
            </h2>
            <div style={{ fontSize: 13.5, color: '#E0EAFF' }}>Unlock more features & enjoy an ad-free experience!</div>
          </div>

          <div style={{ background: 'rgba(255,255,255,0.95)', borderRadius: 24, padding: 18, color: '#071B66', display: 'flex', flexDirection: 'column', gap: 12 }}>
            {['Unlimited Voice Rooms', 'Advanced Filters', 'See Who Liked You', 'Premium Badge'].map((feat) => (
              <div key={feat} style={{ display: 'flex', alignItems: 'center', gap: 10, fontWeight: 700, fontSize: 14.5 }}>
                <span style={{ width: 22, height: 22, borderRadius: '50%', background: '#0755D9', color: '#fff', display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Check size={13} strokeWidth={3} />
                </span>
                {feat}
              </div>
            ))}

            <button
              className="btn-gold"
              style={{ marginTop: 6 }}
              onClick={() => {
                setIsPremium(true);
                showToast('Manasu Premium Activated!');
              }}
            >
              <span>{isPremium ? 'Premium Active ✓' : 'Upgrade Now'}</span>
              <ChevronRight size={19} />
            </button>
          </div>

          {/* Wallet Card */}
          <div style={{ background: '#FFFFFF', borderRadius: 20, padding: '14px 16px', color: '#071B66', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <div style={{ width: 44, height: 44, borderRadius: 14, background: 'linear-gradient(135deg, #6B22C8 0%, #0755D9 100%)', color: '#FFC33D', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Wallet size={22} />
              </div>
              <div>
                <div style={{ fontSize: 12, color: '#5C6B9C', fontWeight: 700 }}>My Wallet</div>
                <div style={{ fontSize: 22, fontWeight: 800 }}>₹{walletBalance}</div>
              </div>
            </div>
            <button className="btn-purple" style={{ padding: '10px 16px', fontSize: 13 }} onClick={() => setShowRechargeModal(true)}>
              Add Coins +
            </button>
          </div>

          {showRechargeModal && (
            <div style={{ background: '#FFFFFF', borderRadius: 18, padding: 14, color: '#071B66', display: 'flex', flexDirection: 'column', gap: 8 }}>
              <div style={{ fontWeight: 800, fontSize: 14 }}>Select Recharge Pack (Google Play / UPI)</div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8 }}>
                {[100, 250, 500].map((amt) => (
                  <button
                    key={amt}
                    onClick={() => {
                      setWalletBalance((b) => b + amt);
                      setShowRechargeModal(false);
                      showToast(`₹${amt} added! Receipt #RCG-${Math.floor(1000 + Math.random() * 9000)}`);
                    }}
                    style={{ border: '1.5px solid #0755D9', background: '#F1F5FF', color: '#071B66', borderRadius: 12, padding: '10px 6px', fontWeight: 800, cursor: 'pointer' }}
                  >
                    + ₹{amt}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* 12. HISTORY & ACTIVITY SCREEN */}
      {screen === 'history' && (
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', padding: '16px 16px 24px', gap: 12 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <button
              onClick={() => setScreen('home')}
              style={{ width: 36, height: 36, borderRadius: '50%', background: 'rgba(255,255,255,0.16)', border: 'none', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}
            >
              <ArrowLeft size={18} />
            </button>
            <h2 style={{ margin: 0, fontSize: 20, fontWeight: 800 }}>Activity & History</h2>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 6 }}>
            {[
              { id: 'calls', label: 'Calls' },
              { id: 'recharges', label: 'Recharges' },
              { id: 'gifts', label: 'Gifts' }
            ].map((t) => (
              <button
                key={t.id}
                onClick={() => setHistoryTab(t.id)}
                style={{
                  border: 'none',
                  borderRadius: 999,
                  padding: '8px',
                  fontWeight: 700,
                  fontSize: 12.5,
                  cursor: 'pointer',
                  background: historyTab === t.id ? '#FFC33D' : 'rgba(255,255,255,0.14)',
                  color: historyTab === t.id ? '#071B66' : '#fff'
                }}
              >
                {t.label}
              </button>
            ))}
          </div>

          <div style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 8 }}>
            {historyTab === 'calls' &&
              calls.map((c) => (
                <div key={c.id} style={{ background: '#fff', color: '#071B66', borderRadius: 16, padding: 12, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div>
                    <div style={{ fontWeight: 800, fontSize: 14 }}>{c.host} ({c.callType})</div>
                    <div style={{ fontSize: 11.5, color: '#5C6B9C' }}>{c.billableMinutes} min • {c.startTime}</div>
                  </div>
                  <div style={{ fontWeight: 800, color: '#0755D9' }}>-₹{c.chargeInr}</div>
                </div>
              ))}
            {historyTab === 'recharges' && (
              <div style={{ background: '#fff', color: '#071B66', borderRadius: 16, padding: 12, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <div style={{ fontWeight: 800, fontSize: 14 }}>Wallet Recharge (UPI)</div>
                  <div style={{ fontSize: 11.5, color: '#5C6B9C' }}>Receipt #RCG-1001 • Success</div>
                </div>
                <div style={{ fontWeight: 800, color: '#15803D' }}>+₹150</div>
              </div>
            )}
            {historyTab === 'gifts' && (
              <div style={{ background: '#fff', color: '#071B66', borderRadius: 16, padding: 14, textAlign: 'center', fontSize: 13, fontWeight: 600 }}>
                No gifts sent yet. Send a Rose or Crown during your next call!
              </div>
            )}
          </div>
        </div>
      )}

      {/* 13. SETTINGS & SAFETY SCREEN (image copy 8.png) */}
      {screen === 'settings' && (
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', padding: '16px 16px 24px', gap: 12 }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <button
                onClick={() => setScreen('home')}
                style={{ width: 36, height: 36, borderRadius: '50%', background: 'rgba(255,255,255,0.16)', border: 'none', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}
              >
                <ArrowLeft size={18} />
              </button>
              <h2 style={{ margin: 0, fontSize: 22, fontWeight: 800 }}>Settings</h2>
            </div>
            <Settings size={20} />
          </div>

          <div style={{ background: '#FFFFFF', borderRadius: 24, padding: 14, color: '#071B66', display: 'flex', flexDirection: 'column', gap: 10 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: 10, borderRadius: 16, background: 'linear-gradient(135deg, #F8FAFF 0%, #EDE9FE 100%)' }}>
              <img
                src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=80"
                alt={displayName}
                style={{ width: 52, height: 52, borderRadius: '50%', objectFit: 'cover' }}
              />
              <div>
                <div style={{ fontWeight: 800, fontSize: 16 }}>{displayName}</div>
                <div style={{ fontSize: 12, color: '#5C6B9C' }}>{userEmail}</div>
              </div>
            </div>

            {[
              { icon: User, color: '#7C3AED', label: 'Account Privacy', msg: 'Privacy controls updated' },
              { icon: Bell, color: '#F42BBE', label: 'Notifications', msg: 'Push notifications enabled' },
              { icon: Lock, color: '#0755D9', label: 'Blocked Users', msg: `${blockedHostIds.length} blocked users` },
              { icon: HelpCircle, color: '#059669', label: 'Help & Support', msg: 'Support ticket #SUP-204 opened' },
              { icon: Info, color: '#EA580C', label: 'About Manasu', msg: 'Manasu v1.0 • Safe 1-to-1 Social Calling' },
              { icon: Trash2, color: '#DC2626', label: 'Delete Account', msg: 'Account deletion request submitted to CEO Admin' }
            ].map((item) => {
              const IconComp = item.icon;
              return (
                <button
                  key={item.label}
                  onClick={() => showToast(item.msg)}
                  style={{
                    width: '100%',
                    border: '1px solid #EEF2FF',
                    background: '#F8FAFF',
                    borderRadius: 14,
                    padding: '11px 12px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    cursor: 'pointer',
                    color: '#071B66',
                    fontWeight: 700,
                    fontSize: 14
                  }}
                >
                  <span style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <span style={{ width: 30, height: 30, borderRadius: '50%', background: item.color, color: '#fff', display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}>
                      <IconComp size={15} />
                    </span>
                    {item.label}
                  </span>
                  <ChevronRight size={17} color="#5C6B9C" />
                </button>
              );
            })}

            <button
              onClick={() => setScreen('auth')}
              style={{
                width: '100%',
                border: '1px solid #FECDD3',
                background: '#FFF1F2',
                borderRadius: 14,
                padding: '11px 12px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                cursor: 'pointer',
                color: '#E11D48',
                fontWeight: 800,
                fontSize: 14
              }}
            >
              <span style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <span style={{ width: 30, height: 30, borderRadius: '50%', background: '#E11D48', color: '#fff', display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}>
                  <LogOut size={15} />
                </span>
                Log Out
              </span>
              <ChevronRight size={17} />
            </button>
          </div>

          <div style={{ display: 'flex', justifyContent: 'center', marginTop: 6 }}>
            <button
              className="btn-purple"
              style={{ padding: '11px 32px', fontSize: 14 }}
              onClick={() => setScreen('home')}
            >
              Continue
            </button>
          </div>
        </div>
      )}

      {/* 14. REFER PAGE */}
      {screen === 'refer' && (
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', padding: '16px 18px 24px', gap: 16 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <button
              onClick={() => setScreen('home')}
              style={{ width: 36, height: 36, borderRadius: '50%', background: 'rgba(255,255,255,0.16)', border: 'none', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}
            >
              <ArrowLeft size={18} />
            </button>
            <h2 style={{ margin: 0, fontSize: 20, fontWeight: 800 }}>Refer & Earn</h2>
          </div>

          <div style={{ background: '#FFFFFF', color: '#071B66', borderRadius: 24, padding: 20, textAlign: 'center', display: 'flex', flexDirection: 'column', gap: 12 }}>
            <Gift size={42} color="#F42BBE" style={{ margin: '0 auto' }} />
            <h3 style={{ margin: 0, fontSize: 20, fontWeight: 800 }}>Invite Friends to Manasu</h3>
            <p style={{ margin: 0, fontSize: 13.5, color: '#5C6B9C' }}>
              Share your referral code and get ₹50 bonus coins when your friend completes their first recharge.
            </p>
            <div style={{ background: '#F1F5FF', border: '1.5px dashed #0755D9', borderRadius: 14, padding: 12, fontWeight: 800, fontSize: 18, letterSpacing: 1.5 }}>
              MANASU-REF-2026
            </div>
            <button className="btn-gold" onClick={() => showToast('Referral code copied!')}>
              <Share2 size={18} /> Share Invite Link
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
