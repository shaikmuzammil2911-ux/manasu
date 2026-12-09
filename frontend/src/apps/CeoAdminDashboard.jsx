import React, { useState } from 'react';
import {
  Activity,
  BarChart3,
  Briefcase,
  Building2,
  Check,
  Download,
  PhoneCall,
  Settings,
  ShieldAlert,
  Sliders,
  UserCheck,
  Users,
  Wallet
} from 'lucide-react';

export default function CeoAdminDashboard({
  hosts,
  agencies,
  bds,
  calls,
  rates,
  auditLogs,
  withdrawals,
  reports,
  onUpdateRates,
  onUpdateWithdrawalStatus,
  onUpdateReportStatus
}) {
  const [section, setSection] = useState('overview');
  const [videoRate, setVideoRate] = useState(String(rates.videoRatePerMin));
  const [audioRate, setAudioRate] = useState(String(rates.audioRatePerMin));
  const [agencyPct, setAgencyPct] = useState(String(rates.agencyCommissionPct));
  const [bdEnabled, setBdEnabled] = useState(rates.bdCommissionEnabled);
  const [bdPct, setBdPct] = useState(String(rates.bdCommissionPct ?? 0));
  const [minWdr, setMinWdr] = useState(String(rates.minWithdrawalInr));
  const [maxWdr, setMaxWdr] = useState(String(rates.maxWithdrawalInr));
  const [toast, setToast] = useState('');

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 2600);
  };

  const totalRevenue = calls.reduce((s, c) => s + c.chargeInr, 0);
  const totalAgencyComm = calls.reduce((s, c) => s + c.agencyCommissionInr, 0);
  const totalHostPayable = calls.reduce((s, c) => s + c.hostEarningInr, 0);

  const exportAllCsv = () => {
    const rows = [
      ['Call ID', 'Caller', 'Host', 'Type', 'Minutes', 'Charge (INR)', 'Agency Comm (INR)', 'Host Earning (INR)'],
      ...calls.map((c) => [c.id, c.caller, c.host, c.callType, c.billableMinutes, c.chargeInr, c.agencyCommissionInr, c.hostEarningInr])
    ];
    const csv = rows.map((r) => r.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'manasu-ceo-calls-report.csv';
    a.click();
    URL.revokeObjectURL(url);
    showToast('CEO report exported to CSV');
  };

  return (
    <div className="portal-shell">
      <aside className="portal-sidebar">
        <div style={{ marginBottom: 18, padding: '4px 8px' }}>
          <div style={{ fontSize: 11, fontWeight: 700, color: '#FFC33D', letterSpacing: 1 }}>MANASU</div>
          <div style={{ fontSize: 16, fontWeight: 800 }}>CEO CONTROL CENTRE</div>
        </div>

        {[
          { id: 'overview', label: 'Overview', icon: BarChart3 },
          { id: 'hosts', label: 'Users & Hosts', icon: Users },
          { id: 'agencies', label: 'Agencies & BDs', icon: Building2 },
          { id: 'calls', label: 'Calls Ledger', icon: PhoneCall },
          { id: 'finance', label: 'Finance & Payouts', icon: Wallet },
          { id: 'moderation', label: 'Moderation', icon: ShieldAlert },
          { id: 'settings', label: 'Rates & Settings', icon: Settings }
        ].map((item) => {
          const IconComp = item.icon;
          return (
            <button key={item.id} className={`portal-nav-btn ${section === item.id ? 'active' : ''}`} onClick={() => setSection(item.id)}>
              <IconComp size={17} /> {item.label}
            </button>
          );
        })}
      </aside>

      <main className="portal-main">
        {toast && (
          <div style={{ marginBottom: 14, background: '#071B66', color: '#FFC33D', padding: '10px 16px', borderRadius: 12, fontWeight: 700, fontSize: 13 }}>
            {toast}
          </div>
        )}

        {/* OVERVIEW */}
        {section === 'overview' && (
          <>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16, flexWrap: 'wrap', gap: 10 }}>
              <div>
                <h1 style={{ margin: 0, fontSize: 22, fontWeight: 800 }}>Founder Overview</h1>
                <div style={{ fontSize: 13, color: '#5C6B9C' }}>Real-time platform metrics, immutable ledger & compliance status</div>
              </div>
              <button
                onClick={exportAllCsv}
                style={{ border: 'none', background: '#0755D9', color: '#fff', borderRadius: 10, padding: '9px 14px', fontSize: 12.5, fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: 6, cursor: 'pointer' }}
              >
                <Download size={15} /> Export CSV Report
              </button>
            </div>

            <div className="kpi-grid">
              <div className="kpi-card">
                <div style={{ fontSize: 11.5, color: '#5C6B9C', fontWeight: 700 }}>TOTAL USERS</div>
                <div style={{ fontSize: 25, fontWeight: 800, color: '#0755D9', marginTop: 4 }}>1,240</div>
              </div>
              <div className="kpi-card">
                <div style={{ fontSize: 11.5, color: '#5C6B9C', fontWeight: 700 }}>ONLINE HOSTS</div>
                <div style={{ fontSize: 25, fontWeight: 800, color: '#15803D', marginTop: 4 }}>{hosts.filter((h) => h.onlineStatus === 'online').length} / {hosts.length}</div>
              </div>
              <div className="kpi-card">
                <div style={{ fontSize: 11.5, color: '#5C6B9C', fontWeight: 700 }}>CALLS TODAY</div>
                <div style={{ fontSize: 25, fontWeight: 800, color: '#071B66', marginTop: 4 }}>{calls.length}</div>
              </div>
              <div className="kpi-card">
                <div style={{ fontSize: 11.5, color: '#5C6B9C', fontWeight: 700 }}>PLATFORM REVENUE</div>
                <div style={{ fontSize: 25, fontWeight: 800, color: '#0755D9', marginTop: 4 }}>₹{totalRevenue.toFixed(2)}</div>
              </div>
              <div className="kpi-card">
                <div style={{ fontSize: 11.5, color: '#5C6B9C', fontWeight: 700 }}>HOST PAYABLE</div>
                <div style={{ fontSize: 25, fontWeight: 800, color: '#15803D', marginTop: 4 }}>₹{totalHostPayable.toFixed(2)}</div>
              </div>
              <div className="kpi-card">
                <div style={{ fontSize: 11.5, color: '#5C6B9C', fontWeight: 700 }}>AGENCY COMMISSION</div>
                <div style={{ fontSize: 25, fontWeight: 800, color: '#F42BBE', marginTop: 4 }}>₹{totalAgencyComm.toFixed(2)}</div>
              </div>
            </div>

            <div className="data-card">
              <h3 style={{ margin: '0 0 12px', fontSize: 16 }}>Recent Calls (No Recording by Default)</h3>
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Call ID</th>
                    <th>Caller</th>
                    <th>Host</th>
                    <th>Type</th>
                    <th>Duration</th>
                    <th>Charge</th>
                    <th>Agency Comm</th>
                    <th>Host Earning</th>
                  </tr>
                </thead>
                <tbody>
                  {calls.map((c) => (
                    <tr key={c.id}>
                      <td><strong>{c.id}</strong></td>
                      <td>{c.caller}</td>
                      <td>{c.host}</td>
                      <td><span className={`badge ${c.callType === 'video' ? 'badge-pink' : 'badge-blue'}`}>{c.callType}</span></td>
                      <td>{c.billableMinutes} min</td>
                      <td><strong>₹{c.chargeInr}</strong></td>
                      <td>₹{c.agencyCommissionInr}</td>
                      <td style={{ color: '#15803D', fontWeight: 700 }}>₹{c.hostEarningInr}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}

        {/* HOSTS */}
        {section === 'hosts' && (
          <div className="data-card">
            <h2 style={{ margin: '0 0 14px', fontSize: 18 }}>Users & Hosts Management</h2>
            <table className="data-table">
              <thead>
                <tr>
                  <th>Host</th>
                  <th>Agency</th>
                  <th>Languages</th>
                  <th>Verification</th>
                  <th>Online</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {hosts.map((h) => (
                  <tr key={h.id}>
                    <td><strong>{h.name}</strong></td>
                    <td>{h.agencyName}</td>
                    <td>{h.languages.join(', ')}</td>
                    <td><span className="badge badge-green">Verified</span></td>
                    <td><span className={`badge ${h.onlineStatus === 'online' ? 'badge-green' : 'badge-gold'}`}>{h.onlineStatus}</span></td>
                    <td>
                      <button
                        onClick={() => showToast(`Updated status for ${h.name}`)}
                        style={{ border: '1px solid #0755D9', background: '#fff', color: '#0755D9', borderRadius: 8, padding: '5px 10px', fontSize: 12, fontWeight: 700, cursor: 'pointer' }}
                      >
                        Manage
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* AGENCIES & BDS */}
        {section === 'agencies' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div className="data-card">
              <h2 style={{ margin: '0 0 12px', fontSize: 18 }}>Agencies</h2>
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Agency</th>
                    <th>Code</th>
                    <th>Owner</th>
                    <th>BD Team</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {agencies.map((a) => (
                    <tr key={a.id}>
                      <td><strong>{a.name}</strong></td>
                      <td>{a.code}</td>
                      <td>{a.owner}</td>
                      <td>{a.bdAssigned}</td>
                      <td><span className="badge badge-green">{a.status}</span></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="data-card">
              <h2 style={{ margin: '0 0 12px', fontSize: 18 }}>Business Development (BD)</h2>
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Region</th>
                    <th>Agencies</th>
                    <th>Onboarded Hosts</th>
                    <th>Commission</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {bds.map((b) => (
                    <tr key={b.id}>
                      <td><strong>{b.name}</strong></td>
                      <td>{b.region}</td>
                      <td>{b.assignedAgencies}</td>
                      <td>{b.onboardedHosts}</td>
                      <td><span className="badge badge-gray">{rates.bdCommissionEnabled ? `${rates.bdCommissionPct}%` : 'Disabled'}</span></td>
                      <td><span className={`badge ${b.status === 'approved' ? 'badge-green' : 'badge-gold'}`}>{b.status}</span></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* CALLS */}
        {section === 'calls' && (
          <div className="data-card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
              <h2 style={{ margin: 0, fontSize: 18 }}>Calls Ledger</h2>
              <span className="badge badge-blue">No Call Recording by Default</span>
            </div>
            <table className="data-table">
              <thead>
                <tr>
                  <th>Call ID</th>
                  <th>Caller</th>
                  <th>Host</th>
                  <th>Type</th>
                  <th>Time</th>
                  <th>Billable</th>
                  <th>Charge</th>
                  <th>Host Earning</th>
                </tr>
              </thead>
              <tbody>
                {calls.map((c) => (
                  <tr key={c.id}>
                    <td><strong>{c.id}</strong></td>
                    <td>{c.caller}</td>
                    <td>{c.host}</td>
                    <td>{c.callType}</td>
                    <td>{c.startTime} – {c.endTime}</td>
                    <td>{c.billableMinutes} min</td>
                    <td>₹{c.chargeInr}</td>
                    <td>₹{c.hostEarningInr}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* FINANCE & PAYOUTS */}
        {section === 'finance' && (
          <div className="data-card">
            <h2 style={{ margin: '0 0 12px', fontSize: 18 }}>Payout Requests & Reconciliation</h2>
            <table className="data-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Requester</th>
                  <th>Amount</th>
                  <th>Bank</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {withdrawals.map((w) => (
                  <tr key={w.id}>
                    <td><strong>{w.id}</strong></td>
                    <td>{w.requester}</td>
                    <td><strong>₹{w.amountInr}</strong></td>
                    <td>{w.bank}</td>
                    <td><span className={`badge ${w.status === 'approved' || w.status === 'paid' ? 'badge-green' : w.status === 'rejected' ? 'badge-red' : 'badge-gold'}`}>{w.status}</span></td>
                    <td style={{ display: 'flex', gap: 6 }}>
                      <button
                        onClick={() => {
                          onUpdateWithdrawalStatus(w.id, 'approved');
                          showToast(`Approved payout ${w.id}`);
                        }}
                        style={{ border: 'none', background: '#15803D', color: '#fff', borderRadius: 8, padding: '5px 10px', fontSize: 11.5, fontWeight: 700, cursor: 'pointer' }}
                      >
                        Approve
                      </button>
                      <button
                        onClick={() => {
                          onUpdateWithdrawalStatus(w.id, 'rejected');
                          showToast(`Rejected payout ${w.id}`);
                        }}
                        style={{ border: 'none', background: '#BE123C', color: '#fff', borderRadius: 8, padding: '5px 10px', fontSize: 11.5, fontWeight: 700, cursor: 'pointer' }}
                      >
                        Reject
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* MODERATION */}
        {section === 'moderation' && (
          <div className="data-card">
            <h2 style={{ margin: '0 0 12px', fontSize: 18 }}>Moderation & Complaint Queue</h2>
            <table className="data-table">
              <thead>
                <tr>
                  <th>Report ID</th>
                  <th>Reporter</th>
                  <th>Target</th>
                  <th>Reason</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {reports.map((r) => (
                  <tr key={r.id}>
                    <td><strong>{r.id}</strong></td>
                    <td>{r.reporter}</td>
                    <td>{r.target}</td>
                    <td>{r.reason}</td>
                    <td><span className={`badge ${r.status === 'resolved' ? 'badge-green' : 'badge-pink'}`}>{r.status}</span></td>
                    <td>
                      <button
                        onClick={() => {
                          onUpdateReportStatus(r.id, 'resolved');
                          showToast(`Marked ${r.id} resolved`);
                        }}
                        style={{ border: 'none', background: '#0755D9', color: '#fff', borderRadius: 8, padding: '5px 10px', fontSize: 11.5, fontWeight: 700, cursor: 'pointer' }}
                      >
                        Resolve
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* PROTECTED SETTINGS & AUDIT LOG */}
        {section === 'settings' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div className="data-card">
              <h2 style={{ margin: '0 0 12px', fontSize: 18 }}>Protected Platform Rate Settings</h2>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 12 }}>
                <div>
                  <label style={{ fontSize: 12, fontWeight: 700, color: '#5C6B9C' }}>Video Call Rate (₹/min)</label>
                  <input value={videoRate} onChange={(e) => setVideoRate(e.target.value)} type="number" style={{ width: '100%', marginTop: 4, padding: 10, borderRadius: 10, border: '1px solid #D5E0FA', fontWeight: 700 }} />
                </div>
                <div>
                  <label style={{ fontSize: 12, fontWeight: 700, color: '#5C6B9C' }}>Audio Call Rate (₹/min)</label>
                  <input value={audioRate} onChange={(e) => setAudioRate(e.target.value)} type="number" style={{ width: '100%', marginTop: 4, padding: 10, borderRadius: 10, border: '1px solid #D5E0FA', fontWeight: 700 }} />
                </div>
                <div>
                  <label style={{ fontSize: 12, fontWeight: 700, color: '#5C6B9C' }}>Agency Commission (%)</label>
                  <input value={agencyPct} onChange={(e) => setAgencyPct(e.target.value)} type="number" style={{ width: '100%', marginTop: 4, padding: 10, borderRadius: 10, border: '1px solid #D5E0FA', fontWeight: 700 }} />
                </div>
                <div>
                  <label style={{ fontSize: 12, fontWeight: 700, color: '#5C6B9C' }}>Min / Max Withdrawal (₹)</label>
                  <div style={{ display: 'flex', gap: 6, marginTop: 4 }}>
                    <input value={minWdr} onChange={(e) => setMinWdr(e.target.value)} type="number" style={{ width: '50%', padding: 10, borderRadius: 10, border: '1px solid #D5E0FA', fontWeight: 700 }} />
                    <input value={maxWdr} onChange={(e) => setMaxWdr(e.target.value)} type="number" style={{ width: '50%', padding: 10, borderRadius: 10, border: '1px solid #D5E0FA', fontWeight: 700 }} />
                  </div>
                </div>
              </div>

              <div style={{ marginTop: 14, padding: 12, background: '#F8FAFF', borderRadius: 12, display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10 }}>
                <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 700, fontSize: 13 }}>
                  <input type="checkbox" checked={bdEnabled} onChange={(e) => setBdEnabled(e.target.checked)} />
                  Enable BD Commission (Unset by default until CEO confirms rate & base)
                </label>
                {bdEnabled && (
                  <input
                    value={bdPct}
                    onChange={(e) => setBdPct(e.target.value)}
                    placeholder="BD %"
                    type="number"
                    style={{ width: 110, padding: '6px 10px', borderRadius: 8, border: '1px solid #D5E0FA', fontWeight: 700 }}
                  />
                )}
              </div>

              <button
                onClick={() => {
                  onUpdateRates({
                    videoRatePerMin: Number(videoRate),
                    audioRatePerMin: Number(audioRate),
                    agencyCommissionPct: Number(agencyPct),
                    bdCommissionEnabled: bdEnabled,
                    bdCommissionPct: bdEnabled ? Number(bdPct) : null,
                    minWithdrawalInr: Number(minWdr),
                    maxWithdrawalInr: Number(maxWdr)
                  });
                  showToast('Platform rates updated with immutable audit log entry');
                }}
                style={{ marginTop: 14, border: 'none', background: '#0755D9', color: '#fff', borderRadius: 10, padding: '10px 18px', fontWeight: 800, fontSize: 13.5, cursor: 'pointer' }}
              >
                Save & Log Rate Change
              </button>
            </div>

            <div className="data-card">
              <h3 style={{ margin: '0 0 10px', fontSize: 16 }}>Immutable Rate Audit History</h3>
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Timestamp</th>
                    <th>Actor</th>
                    <th>Action</th>
                    <th>New Rates</th>
                  </tr>
                </thead>
                <tbody>
                  {auditLogs.map((log) => (
                    <tr key={log.id}>
                      <td>{log.timestamp}</td>
                      <td><strong>{log.actor}</strong></td>
                      <td><span className="badge badge-blue">{log.action}</span></td>
                      <td style={{ fontSize: 12 }}>
                        Video ₹{log.newValue.videoRatePerMin} • Audio ₹{log.newValue.audioRatePerMin} • Agency {log.newValue.agencyCommissionPct}%
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
