import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  BadgeCheck,
  Banknote,
  Camera,
  CheckCircle2,
  Clock,
  FileCheck,
  HelpCircle,
  Mic,
  MicOff,
  Phone,
  PhoneIncoming,
  PhoneOff,
  ShieldAlert,
  TrendingUp,
  UserCheck,
  Video,
  Volume2,
  Wallet
} from 'lucide-react';
import { ManasuHeartEmblem } from '../components/ManasuLogo';

export default function HostApp({ host, rates, calls, withdrawals, onRequestWithdrawal }) {
  const [screen, setScreen] = useState('home'); // home | registration | verification | incoming | activeCall | earnings | withdrawals | safety
  const [isOnline, setIsOnline] = useState(host.onlineStatus === 'online');
  const [incomingType, setIncomingType] = useState('video');
  const [callSeconds, setCallSeconds] = useState(0);
  const [isMuted, setIsMuted] = useState(false);
  const [withdrawAmount, setWithdrawAmount] = useState(String(rates.minWithdrawalInr));
  const [toast, setToast] = useState('');

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 2600);
  };

  useEffect(() => {
    if (screen !== 'activeCall') return;
    const t = setInterval(() => setCallSeconds((s) => s + 1), 1000);
    return () => clearInterval(t);
  }, [screen]);

  const grossVideoInr = host.videoMinToday * rates.videoRatePerMin;
  const grossAudioInr = host.audioMinToday * rates.audioRatePerMin;
  const grossTotalInr = grossVideoInr + grossAudioInr + host.giftsTodayInr;
  const agencyCommissionInr = Number(((grossVideoInr + grossAudioInr) * (rates.agencyCommissionPct / 100)).toFixed(2));
  const netHostTodayInr = Number((grossTotalInr - agencyCommissionInr).toFixed(2));

  const formatTimer = (sec) => {
    const m = String(Math.floor(sec / 60)).padStart(2, '0');
    const s = String(sec % 60).padStart(2, '0');
    return `00:${m}:${s}`;
  };

  return (
    <div className="manasu-bg" style={{ paddingBottom: 14 }}>
      {toast && (
        <div
          style={{
            position: 'absolute',
            top: 14,
            left: '50%',
            transform: 'translateX(-50%)',
            zIndex: 90,
            background: '#071B66',
            border: '1px solid #FFC33D',
            color: '#fff',
            padding: '8px 14px',
            borderRadius: 999,
            fontSize: 12,
            fontWeight: 700,
            whiteSpace: 'nowrap'
          }}
        >
          {toast}
        </div>
      )}

      {/* Top Host Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '14px 16px 10px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          {screen !== 'home' ? (
            <button
              onClick={() => setScreen('home')}
              style={{ width: 34, height: 34, borderRadius: '50%', background: 'rgba(255,255,255,0.16)', border: 'none', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}
            >
              <ArrowLeft size={18} />
            </button>
          ) : (
            <ManasuHeartEmblem size={32} />
          )}
          <div>
            <div style={{ fontWeight: 800, fontSize: 16 }}>Manasu Host</div>
            <div style={{ fontSize: 11, color: '#DCE6FF' }}>Your calls & earnings</div>
          </div>
        </div>

        <button
          onClick={() => {
            setIsOnline(!isOnline);
            showToast(!isOnline ? 'You are now ONLINE for calls' : 'You are now OFFLINE');
          }}
          style={{
            border: 'none',
            borderRadius: 999,
            padding: '6px 12px',
            fontSize: 12,
            fontWeight: 800,
            cursor: 'pointer',
            background: isOnline ? '#16C765' : 'rgba(255,255,255,0.2)',
            color: '#FFFFFF'
          }}
        >
          {isOnline ? '● Online' : '○ Offline'}
        </button>
      </div>

      {/* HOST HOME DASHBOARD */}
      {screen === 'home' && (
        <div style={{ padding: '4px 16px 18px', display: 'flex', flexDirection: 'column', gap: 12, flex: 1, overflowY: 'auto' }}>
          {/* Host Profile Card */}
          <div style={{ background: '#FFFFFF', borderRadius: 20, padding: 14, color: '#071B66', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <img src={host.avatar} alt={host.name} style={{ width: 56, height: 56, borderRadius: '50%', objectFit: 'cover', border: '2.5px solid #0755D9' }} />
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 5, fontWeight: 800, fontSize: 16 }}>
                  {host.name}
                  <BadgeCheck size={17} color="#0755D9" />
                </div>
                <div style={{ fontSize: 11.5, color: '#5C6B9C', fontWeight: 600 }}>{host.agencyName}</div>
                <span className="badge badge-green" style={{ marginTop: 4 }}>Age & ID Verified</span>
              </div>
            </div>
            <button
              onClick={() => setScreen('verification')}
              style={{ border: '1px solid #D5E0FA', background: '#F1F5FF', color: '#071B66', borderRadius: 12, padding: '7px 10px', fontSize: 11.5, fontWeight: 700, cursor: 'pointer' }}
            >
              KYC Docs
            </button>
          </div>

          {/* Today's Calls & Earnings Summary */}
          <div style={{ background: 'linear-gradient(135deg, #FFFFFF 0%, #EEF4FF 100%)', borderRadius: 20, padding: 16, color: '#071B66' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
              <span style={{ fontSize: 12.5, fontWeight: 700, color: '#5C6B9C' }}>Today's Net Earnings</span>
              <span className="badge badge-gold">Server Ledger</span>
            </div>
            <div style={{ fontSize: 30, fontWeight: 800, color: '#071B66' }}>₹{netHostTodayInr.toLocaleString()}</div>
            <div style={{ fontSize: 12, color: '#5C6B9C', marginTop: 4 }}>
              Video: {host.videoMinToday}m (₹{rates.videoRatePerMin}/m) • Audio: {host.audioMinToday}m (₹{rates.audioRatePerMin}/m)
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginTop: 12 }}>
              <button className="btn-gold" style={{ padding: '10px 12px', fontSize: 13 }} onClick={() => setScreen('withdrawals')}>
                <Wallet size={15} /> Withdraw
              </button>
              <button className="btn-purple" style={{ padding: '10px 12px', fontSize: 13 }} onClick={() => setScreen('earnings')}>
                <TrendingUp size={15} /> Earnings
              </button>
            </div>
          </div>

          {/* Rate Rules Notice */}
          <div style={{ background: 'rgba(255,255,255,0.12)', border: '1px solid rgba(255,255,255,0.24)', borderRadius: 16, padding: 12, fontSize: 12 }}>
            <div style={{ fontWeight: 800, color: '#FFC33D', marginBottom: 4 }}>Active Host Rate Rules</div>
            <div>• Video Call: ₹{rates.videoRatePerMin} per eligible minute</div>
            <div>• Audio Call: ₹{rates.audioRatePerMin} per eligible minute</div>
            <div>• Agency Commission: {rates.agencyCommissionPct}% (deducted from gross call earnings)</div>
          </div>

          {/* Quick Actions */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
            <button
              onClick={() => {
                setIncomingType('video');
                setScreen('incoming');
              }}
              style={{ background: '#F42BBE', border: 'none', color: '#fff', borderRadius: 16, padding: '13px 10px', fontWeight: 800, fontSize: 12.5, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}
            >
              <PhoneIncoming size={16} /> Test Incoming Call
            </button>
            <button
              onClick={() => setScreen('safety')}
              style={{ background: 'rgba(255,255,255,0.16)', border: '1px solid rgba(255,255,255,0.28)', color: '#fff', borderRadius: 16, padding: '13px 10px', fontWeight: 800, fontSize: 12.5, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}
            >
              <HelpCircle size={16} /> Help & Safety
            </button>
          </div>
        </div>
      )}

      {/* INCOMING CALL SCREEN */}
      {screen === 'incoming' && (
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'space-between', padding: '26px 20px 36px' }}>
          <div className="badge badge-gold" style={{ fontSize: 13, padding: '6px 14px' }}>
            Incoming {incomingType === 'video' ? 'Video' : 'Audio'} Call • ₹{incomingType === 'video' ? rates.videoRatePerMin : rates.audioRatePerMin}/min
          </div>

          <div style={{ textAlign: 'center' }}>
            <div style={{ width: 126, height: 126, borderRadius: '50%', padding: 4, background: 'linear-gradient(135deg, #FFC33D, #F42BBE)', margin: '0 auto 14px' }}>
              <img
                src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=80"
                alt="Caller"
                style={{ width: '100%', height: '100%', borderRadius: '50%', objectFit: 'cover' }}
              />
            </div>
            <h2 style={{ margin: 0, fontSize: 24, fontWeight: 800 }}>Shaik Muzammil</h2>
            <div style={{ fontSize: 12.5, color: '#DCE6FF', marginTop: 6 }}>Verified Caller • 0 safety strikes</div>
          </div>

          <div style={{ width: '100%', display: 'flex', justifyContent: 'space-around' }}>
            <button
              onClick={() => setScreen('home')}
              style={{ width: 68, height: 68, borderRadius: '50%', background: '#F43F5E', border: '2px solid #fff', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}
            >
              <PhoneOff size={26} />
            </button>
            <button
              onClick={() => {
                setCallSeconds(0);
                setScreen('activeCall');
              }}
              style={{ width: 68, height: 68, borderRadius: '50%', background: '#16C765', border: '2px solid #fff', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}
            >
              <Phone size={26} />
            </button>
          </div>
        </div>
      )}

      {/* ACTIVE HOST CALL SCREEN */}
      {screen === 'activeCall' && (
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'space-between', padding: '24px 20px 34px' }}>
          <div style={{ background: 'rgba(7,27,102,0.8)', border: '1px solid #FFC33D', borderRadius: 999, padding: '6px 14px', fontSize: 12, fontWeight: 700, color: '#FFC33D' }}>
            Server-Calculated Earnings • {formatTimer(callSeconds)}
          </div>

          <div style={{ textAlign: 'center' }}>
            <h2 style={{ margin: 0, fontSize: 24, fontWeight: 800 }}>In Call with Shaik Muzammil</h2>
            <div style={{ fontSize: 13, color: '#DCE6FF', marginTop: 8 }}>
              Est. Gross: ₹{Math.max(1, Math.ceil(callSeconds / 60)) * rates.videoRatePerMin}
            </div>
          </div>

          <div style={{ display: 'flex', gap: 18 }}>
            <button
              onClick={() => setIsMuted(!isMuted)}
              style={{ width: 56, height: 56, borderRadius: '50%', background: isMuted ? '#F42BBE' : 'rgba(255,255,255,0.16)', border: '1.5px solid #fff', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}
            >
              {isMuted ? <MicOff size={22} /> : <Mic size={22} />}
            </button>
            <button
              onClick={() => showToast('Speaker toggled')}
              style={{ width: 56, height: 56, borderRadius: '50%', background: 'rgba(255,255,255,0.16)', border: '1.5px solid #fff', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}
            >
              <Volume2 size={22} />
            </button>
            <button
              onClick={() => {
                showToast('Call ended & settled on backend ledger');
                setScreen('home');
              }}
              style={{ width: 56, height: 56, borderRadius: '50%', background: '#F43F5E', border: '2px solid #fff', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}
            >
              <PhoneOff size={22} />
            </button>
          </div>
        </div>
      )}

      {/* EARNINGS BREAKDOWN */}
      {screen === 'earnings' && (
        <div style={{ padding: '8px 16px 20px', display: 'flex', flexDirection: 'column', gap: 12, overflowY: 'auto' }}>
          <div style={{ background: '#FFFFFF', borderRadius: 20, padding: 16, color: '#071B66' }}>
            <h3 style={{ margin: '0 0 12px', fontSize: 16, fontWeight: 800 }}>Earnings Breakdown (Today)</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8, fontSize: 13.5 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span>Video Calls ({host.videoMinToday} min × ₹{rates.videoRatePerMin})</span>
                <strong>₹{grossVideoInr}</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span>Audio Calls ({host.audioMinToday} min × ₹{rates.audioRatePerMin})</span>
                <strong>₹{grossAudioInr}</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span>Gifts</span>
                <strong>₹{host.giftsTodayInr}</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', color: '#BE123C' }}>
                <span>Agency Commission ({rates.agencyCommissionPct}%)</span>
                <strong>-₹{agencyCommissionInr}</strong>
              </div>
              <hr style={{ border: 'none', borderTop: '1px solid #E2E8F0', margin: '4px 0' }} />
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 16, fontWeight: 800, color: '#0755D9' }}>
                <span>Net Payable</span>
                <span>₹{netHostTodayInr}</span>
              </div>
            </div>
          </div>

          <div style={{ background: '#FFFFFF', borderRadius: 20, padding: 14, color: '#071B66' }}>
            <h4 style={{ margin: '0 0 10px', fontSize: 14, fontWeight: 800 }}>Recent Calls</h4>
            {calls.map((c) => (
              <div key={c.id} style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid #F1F5FF', fontSize: 12.5 }}>
                <span>{c.caller} • {c.callType} ({c.billableMinutes}m)</span>
                <strong style={{ color: '#15803D' }}>+₹{c.hostEarningInr}</strong>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* WITHDRAWALS */}
      {screen === 'withdrawals' && (
        <div style={{ padding: '8px 16px 20px', display: 'flex', flexDirection: 'column', gap: 12, overflowY: 'auto' }}>
          <div style={{ background: '#FFFFFF', borderRadius: 20, padding: 16, color: '#071B66', display: 'flex', flexDirection: 'column', gap: 10 }}>
            <div style={{ fontWeight: 800, fontSize: 15 }}>Request Withdrawal</div>
            <div style={{ fontSize: 12, color: '#5C6B9C' }}>
              Verified Bank: <strong>HDFC •••• 4821</strong> • CEO Limits: ₹{rates.minWithdrawalInr} – ₹{rates.maxWithdrawalInr}
            </div>
            <input
              type="number"
              value={withdrawAmount}
              onChange={(e) => setWithdrawAmount(e.target.value)}
              style={{ padding: '10px 12px', borderRadius: 12, border: '1.5px solid #D5E0FA', fontSize: 15, fontWeight: 700 }}
            />
            <button
              className="btn-gold"
              onClick={() => {
                const amt = Number(withdrawAmount);
                if (amt < rates.minWithdrawalInr || amt > rates.maxWithdrawalInr) {
                  showToast(`Amount must be between ₹${rates.minWithdrawalInr} and ₹${rates.maxWithdrawalInr}`);
                  return;
                }
                onRequestWithdrawal(host.name, amt);
                showToast(`Withdrawal request of ₹${amt} submitted!`);
              }}
            >
              <Banknote size={18} /> Submit Payout Request
            </button>
          </div>

          <div style={{ background: '#FFFFFF', borderRadius: 20, padding: 14, color: '#071B66' }}>
            <h4 style={{ margin: '0 0 8px', fontSize: 14, fontWeight: 800 }}>Payout History</h4>
            {withdrawals.map((w) => (
              <div key={w.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '8px 0', borderBottom: '1px solid #F1F5FF', fontSize: 12.5 }}>
                <div>
                  <div style={{ fontWeight: 700 }}>₹{w.amountInr} • {w.bank}</div>
                  <div style={{ fontSize: 11, color: '#5C6B9C' }}>{w.requestedAt}</div>
                </div>
                <span className={`badge ${w.status === 'approved' || w.status === 'paid' ? 'badge-green' : 'badge-gold'}`}>{w.status}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* VERIFICATION & KYC */}
      {screen === 'verification' && (
        <div style={{ padding: '8px 16px 20px' }}>
          <div style={{ background: '#FFFFFF', borderRadius: 20, padding: 16, color: '#071B66', display: 'flex', flexDirection: 'column', gap: 10 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 800, fontSize: 16 }}>
              <FileCheck size={20} color="#0755D9" /> Age & Identity Verification
            </div>
            <p style={{ margin: 0, fontSize: 13, color: '#5C6B9C' }}>
              Documents are encrypted and restricted to authorized CEO Admin compliance staff only.
            </p>
            <div className="badge badge-green" style={{ alignSelf: 'flex-start' }}>
              <CheckCircle2 size={14} /> KYC Verified (18+ Confirmed)
            </div>
          </div>
        </div>
      )}

      {/* HELP & SAFETY */}
      {screen === 'safety' && (
        <div style={{ padding: '8px 16px 20px' }}>
          <div style={{ background: '#FFFFFF', borderRadius: 20, padding: 16, color: '#071B66', display: 'flex', flexDirection: 'column', gap: 10 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 800, fontSize: 16 }}>
              <ShieldAlert size={20} color="#F42BBE" /> Host Help & Safety
            </div>
            <button className="btn-silver" onClick={() => showToast('Safety report logged with moderation team')}>Report / Block Caller</button>
            <button className="btn-silver" onClick={() => showToast('Support ticket opened')}>Customer Support</button>
            <button className="btn-silver" onClick={() => showToast('Account deletion request queued')}>Request Account Deletion</button>
          </div>
        </div>
      )}
    </div>
  );
}
