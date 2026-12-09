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
import { AntiGravityFloat, InteractiveCard, ScreenReveal } from '../components/MotionPrimitives';
import ManasuStyledScreen from '../components/screens/ManasuStyledScreen';
import ManasuHomeScreen from '../components/screens/ManasuHomeScreen';
import VideoRanksScreen from '../components/screens/VideoRanksScreen';
import VoiceCallScreen from '../components/screens/VoiceCallScreen';
import LiveVideoCallScreen from '../components/screens/LiveVideoCallScreen';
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

          <ScreenReveal style={{ marginTop: 18, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
            <ManasuHeartEmblem size={196} fullCard />
          </ScreenReveal>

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
        <ManasuStyledScreen
          onGoogleClick={() => setScreen('profileSetup')}
          onFacebookClick={() => setScreen('profileSetup')}
          onPhoneClick={() => setScreen('otp')}
          onEmailClick={() => setScreen('otp')}
          onFooterActionClick={() => setScreen('otp')}
        />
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
        <ManasuHomeScreen
          hosts={visibleHosts}
          rates={rates}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          selectedLanguage={selectedLanguage}
          onLanguageChange={setSelectedLanguage}
          onSelectHost={(host) => {
            setSelectedHost(host);
            setScreen('hostProfile');
          }}
          onStartCall={startCall}
          onNavigate={(target) => setScreen(target)}
        />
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
        <VoiceCallScreen
          callerName={selectedHost.name}
          callerAvatar={selectedHost.avatar}
          seconds={callSeconds}
          ratePerMin={rates.audioRatePerMin}
          onBack={endCall}
          onSwitchToVideo={() => {
            setActiveCallType('video');
            setScreen('videoCall');
            showToast(`Switched to Video Call (₹${rates.videoRatePerMin}/m)`);
          }}
          onEndCall={endCall}
        />
      )}

      {/* 9. VIDEO CALL SCREEN (image copy 10.png) */}
      {screen === 'videoCall' && selectedHost && (
        <LiveVideoCallScreen
          remotePosterImage={selectedHost.avatar}
          remoteName={selectedHost.name}
          onBack={endCall}
          onEndCall={endCall}
          onMoreAction={(action) => {
            if (action === 'report') {
              onReportUser(selectedHost.name);
              showToast(`Reported ${selectedHost.name} to Moderation Team`);
            }
          }}
        />
      )}

      {/* 10. EXPLORE / VIDEO RANKS SCREEN (image copy 6.png) */}
      {screen === 'videoRanks' && (
        <VideoRanksScreen
          hosts={hosts}
          onBack={() => setScreen('home')}
          onSelectHost={(host) => {
            setSelectedHost(host);
            setScreen('hostProfile');
          }}
          onCreateRoom={() => showToast('Room creation request sent!')}
        />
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

      {/* 13. SETTINGS & PROFILE SCREEN (image copy 8.png — framed white card on purple gradient) */}
      {screen === 'settings' && (
        <div
          className="screen-animate"
          style={{
            flex: 1,
            display: 'flex',
            flexDirection: 'column',
            padding: '16px 14px 20px',
            gap: 12,
            background: 'radial-gradient(circle at 80% 10%, rgba(168,85,247,0.45) 0%, transparent 45%), linear-gradient(155deg, #3B0CA3 0%, #6B22C8 55%, #43169E 100%)'
          }}
        >
          <div style={{ background: '#FFFFFF', borderRadius: 28, padding: '18px 14px', color: '#071B66', display: 'flex', flexDirection: 'column', gap: 10, boxShadow: '0 16px 40px rgba(7,27,102,0.42)' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 4px 4px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <button
                  onClick={() => setScreen('home')}
                  style={{ width: 32, height: 32, borderRadius: '50%', background: '#F1F5FF', border: 'none', color: '#6B22C8', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}
                >
                  <Settings size={18} />
                </button>
                <h2 style={{ margin: 0, fontSize: 22, fontWeight: 800, color: '#071B66' }}>Settings</h2>
              </div>
              <MoreHorizontal size={20} color="#071B66" />
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: 12, borderRadius: 18, background: 'linear-gradient(135deg, #F8FAFF 0%, #DDD6FE 100%)' }}>
              <img
                src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=80"
                alt={displayName}
                style={{ width: 54, height: 54, borderRadius: '50%', objectFit: 'cover', border: '2px solid #fff' }}
              />
              <div>
                <div style={{ fontWeight: 800, fontSize: 16.5 }}>{displayName}</div>
                <div style={{ fontSize: 12, color: '#5C6B9C', fontWeight: 600 }}>{userEmail}</div>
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
