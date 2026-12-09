import React, { useState } from 'react';
import {
  BadgeCheck,
  Briefcase,
  Building2,
  Copy,
  Download,
  FileSpreadsheet,
  LayoutDashboard,
  Lock,
  TrendingUp,
  Users,
  Wallet
} from 'lucide-react';

export default function AgencyBdPortal({ hosts, agencies, bds, rates, withdrawals }) {
  const [portalRole, setPortalRole] = useState('agency'); // agency | bd
  const [section, setSection] = useState('overview');
  const [dateFilter, setDateFilter] = useState('Today');
  const [search, setSearch] = useState('');
  const [toast, setToast] = useState('');

  const activeAgency = agencies[0];
  const agencyHosts = hosts.filter((h) => h.agencyId === activeAgency.id);

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 2500);
  };

  const exportCsv = () => {
    const rows = [
      ['Host', 'Languages', 'Video Min', 'Audio Min', 'Gross (INR)', `Agency ${rates.agencyCommissionPct}% (INR)`, 'Net Host (INR)'],
      ...agencyHosts.map((h) => {
        const gross = h.videoMinToday * rates.videoRatePerMin + h.audioMinToday * rates.audioRatePerMin;
        const comm = ((gross * rates.agencyCommissionPct) / 100).toFixed(2);
        const net = (gross - Number(comm)).toFixed(2);
        return [h.name, h.languages.join('|'), h.videoMinToday, h.audioMinToday, gross, comm, net];
      })
    ];
    const csv = rows.map((r) => r.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `manasu-agency-statement-${activeAgency.code}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Commission statement CSV downloaded');
  };

  const totalGross = agencyHosts.reduce(
    (sum, h) => sum + h.videoMinToday * rates.videoRatePerMin + h.audioMinToday * rates.audioRatePerMin,
    0
  );
  const totalCommission = Number(((totalGross * rates.agencyCommissionPct) / 100).toFixed(2));
  const totalNet = Number((totalGross - totalCommission).toFixed(2));

  return (
    <div className="portal-shell">
      {/* Navy Sidebar */}
      <aside className="portal-sidebar">
        <div style={{ marginBottom: 18, padding: '4px 8px' }}>
          <div style={{ fontSize: 11, fontWeight: 700, color: '#FFC33D', letterSpacing: 1 }}>MANASU</div>
          <div style={{ fontSize: 16, fontWeight: 800 }}>AGENCY / BD PORTAL</div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6, marginBottom: 16, background: 'rgba(255,255,255,0.08)', padding: 4, borderRadius: 10 }}>
          <button
            onClick={() => { setPortalRole('agency'); setSection('overview'); }}
            style={{
              border: 'none',
              borderRadius: 8,
              padding: '7px',
              fontSize: 12,
              fontWeight: 700,
              cursor: 'pointer',
              background: portalRole === 'agency' ? '#FFC33D' : 'transparent',
              color: portalRole === 'agency' ? '#071B66' : '#DCE6FF'
            }}
          >
            Agency
          </button>
          <button
            onClick={() => { setPortalRole('bd'); setSection('bdOverview'); }}
            style={{
              border: 'none',
              borderRadius: 8,
              padding: '7px',
              fontSize: 12,
              fontWeight: 700,
              cursor: 'pointer',
              background: portalRole === 'bd' ? '#FFC33D' : 'transparent',
              color: portalRole === 'bd' ? '#071B66' : '#DCE6FF'
            }}
          >
            BD View
          </button>
        </div>

        {portalRole === 'agency' ? (
          <>
            {[
              { id: 'overview', label: 'Overview', icon: LayoutDashboard },
              { id: 'hosts', label: 'My Hosts', icon: Users },
              { id: 'earnings', label: 'Host Earnings', icon: TrendingUp },
              { id: 'commission', label: 'Commission Statement', icon: FileSpreadsheet },
              { id: 'payouts', label: 'Payout Requests', icon: Wallet }
            ].map((item) => {
              const IconComp = item.icon;
              return (
                <button key={item.id} className={`portal-nav-btn ${section === item.id ? 'active' : ''}`} onClick={() => setSection(item.id)}>
                  <IconComp size={17} /> {item.label}
                </button>
              );
            })}
          </>
        ) : (
          <>
            {[
              { id: 'bdOverview', label: 'BD Dashboard', icon: Briefcase },
              { id: 'bdAgencies', label: 'Assigned Agencies', icon: Building2 }
            ].map((item) => {
              const IconComp = item.icon;
              return (
                <button key={item.id} className={`portal-nav-btn ${section === item.id ? 'active' : ''}`} onClick={() => setSection(item.id)}>
                  <IconComp size={17} /> {item.label}
                </button>
              );
            })}
          </>
        )}
      </aside>

      {/* Main Content */}
      <main className="portal-main">
        {toast && (
          <div style={{ marginBottom: 14, background: '#071B66', color: '#FFC33D', padding: '10px 16px', borderRadius: 12, fontWeight: 700, fontSize: 13 }}>
            {toast}
          </div>
        )}

        {portalRole === 'agency' && (
          <>
            <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 12, marginBottom: 18 }}>
              <div>
                <h1 style={{ margin: 0, fontSize: 22, fontWeight: 800 }}>{activeAgency.name}</h1>
                <div style={{ fontSize: 13, color: '#5C6B9C', marginTop: 2 }}>
                  Restricted to own linked hosts & statements • Code: <strong>{activeAgency.code}</strong>
                </div>
              </div>
              <button
                onClick={() => showToast(`Copied invite link: https://manasu.app/join/${activeAgency.code}`)}
                style={{ border: '1.5px solid #0755D9', background: '#fff', color: '#0755D9', borderRadius: 999, padding: '8px 14px', fontWeight: 700, fontSize: 12.5, display: 'inline-flex', alignItems: 'center', gap: 6, cursor: 'pointer' }}
              >
                <Copy size={14} /> Copy Onboarding Link
              </button>
            </div>

            <div className="kpi-grid">
              <div className="kpi-card">
                <div style={{ fontSize: 12, color: '#5C6B9C', fontWeight: 700 }}>LINKED HOSTS</div>
                <div style={{ fontSize: 26, fontWeight: 800, color: '#0755D9', marginTop: 4 }}>{agencyHosts.length}</div>
              </div>
              <div className="kpi-card">
                <div style={{ fontSize: 12, color: '#5C6B9C', fontWeight: 700 }}>GROSS HOST EARNINGS</div>
                <div style={{ fontSize: 26, fontWeight: 800, color: '#071B66', marginTop: 4 }}>₹{totalGross.toLocaleString()}</div>
              </div>
              <div className="kpi-card">
                <div style={{ fontSize: 12, color: '#5C6B9C', fontWeight: 700 }}>AGENCY COMMISSION ({rates.agencyCommissionPct}%)</div>
                <div style={{ fontSize: 26, fontWeight: 800, color: '#F42BBE', marginTop: 4 }}>₹{totalCommission.toLocaleString()}</div>
              </div>
              <div className="kpi-card">
                <div style={{ fontSize: 12, color: '#5C6B9C', fontWeight: 700 }}>NET PAYABLE TO HOSTS</div>
                <div style={{ fontSize: 26, fontWeight: 800, color: '#15803D', marginTop: 4 }}>₹{totalNet.toLocaleString()}</div>
              </div>
            </div>

            {(section === 'overview' || section === 'hosts' || section === 'earnings' || section === 'commission') && (
              <div className="data-card">
                <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 10, marginBottom: 14 }}>
                  <div style={{ fontWeight: 800, fontSize: 16 }}>
                    {section === 'commission' ? 'Commission Statement (Immutable Ledger)' : 'Linked Hosts & Eligible Earnings'}
                  </div>
                  <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                    <input
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                      placeholder="Search host..."
                      style={{ padding: '7px 12px', borderRadius: 10, border: '1px solid #D5E0FA', fontSize: 12.5 }}
                    />
                    <select value={dateFilter} onChange={(e) => setDateFilter(e.target.value)} style={{ padding: '7px 10px', borderRadius: 10, border: '1px solid #D5E0FA', fontSize: 12.5 }}>
                      <option>Today</option>
                      <option>This Week</option>
                      <option>This Month</option>
                    </select>
                    <button
                      onClick={exportCsv}
                      style={{ border: 'none', background: '#0755D9', color: '#fff', borderRadius: 10, padding: '7px 12px', fontSize: 12.5, fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: 6, cursor: 'pointer' }}
                    >
                      <Download size={14} /> Export CSV
                    </button>
                  </div>
                </div>

                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Host</th>
                      <th>Languages</th>
                      <th>Status</th>
                      <th>Video Min</th>
                      <th>Audio Min</th>
                      <th>Gifts</th>
                      <th>Gross Base</th>
                      <th>{rates.agencyCommissionPct}% Commission</th>
                      <th>Net Host</th>
                    </tr>
                  </thead>
                  <tbody>
                    {agencyHosts
                      .filter((h) => h.name.toLowerCase().includes(search.toLowerCase()))
                      .map((h) => {
                        const gross = h.videoMinToday * rates.videoRatePerMin + h.audioMinToday * rates.audioRatePerMin;
                        const comm = Number(((gross * rates.agencyCommissionPct) / 100).toFixed(2));
                        const net = Number((gross - comm).toFixed(2));
                        return (
                          <tr key={h.id}>
                            <td>
                              <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 700 }}>
                                <img src={h.avatar} alt={h.name} style={{ width: 32, height: 32, borderRadius: '50%', objectFit: 'cover' }} />
                                {h.name}
                              </div>
                            </td>
                            <td>{h.languages.join(', ')}</td>
                            <td>
                              <span className={`badge ${h.onlineStatus === 'online' ? 'badge-green' : 'badge-gold'}`}>{h.onlineStatus}</span>
                            </td>
                            <td>{h.videoMinToday}m</td>
                            <td>{h.audioMinToday}m</td>
                            <td>₹{h.giftsTodayInr}</td>
                            <td><strong>₹{gross}</strong></td>
                            <td style={{ color: '#BE185D', fontWeight: 700 }}>₹{comm}</td>
                            <td style={{ color: '#15803D', fontWeight: 700 }}>₹{net}</td>
                          </tr>
                        );
                      })}
                  </tbody>
                </table>
              </div>
            )}

            {section === 'payouts' && (
              <div className="data-card">
                <h3 style={{ margin: '0 0 12px', fontSize: 16 }}>Agency & Host Payout Requests</h3>
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Request ID</th>
                      <th>Requester</th>
                      <th>Amount</th>
                      <th>Bank</th>
                      <th>Status</th>
                      <th>Requested At</th>
                    </tr>
                  </thead>
                  <tbody>
                    {withdrawals.map((w) => (
                      <tr key={w.id}>
                        <td><strong>{w.id}</strong></td>
                        <td>{w.requester}</td>
                        <td><strong>₹{w.amountInr}</strong></td>
                        <td>{w.bank}</td>
                        <td><span className={`badge ${w.status === 'approved' || w.status === 'paid' ? 'badge-green' : 'badge-gold'}`}>{w.status}</span></td>
                        <td>{w.requestedAt}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </>
        )}

        {portalRole === 'bd' && (
          <>
            <div style={{ marginBottom: 16 }}>
              <h1 style={{ margin: 0, fontSize: 22, fontWeight: 800 }}>BD Performance Dashboard</h1>
              <div style={{ fontSize: 13, color: '#5C6B9C', marginTop: 4 }}>
                Read-only scope for assigned agencies & onboarding metrics.
              </div>
            </div>

            {/* BD Commission Disabled Notice per Brief */}
            <div style={{ background: '#FEF3C7', border: '1px solid #F59E0B', color: '#92400E', borderRadius: 14, padding: '12px 16px', marginBottom: 18, display: 'flex', alignItems: 'center', gap: 10, fontSize: 13, fontWeight: 700 }}>
              <Lock size={18} />
              <span>
                BD Commission / Incentive Rate: {rates.bdCommissionEnabled ? `${rates.bdCommissionPct}% (Enabled)` : 'DISABLED / UNSET — Pending CEO confirmation of percentage and calculation base.'}
              </span>
            </div>

            <div className="kpi-grid">
              <div className="kpi-card">
                <div style={{ fontSize: 12, color: '#5C6B9C', fontWeight: 700 }}>ASSIGNED AGENCIES</div>
                <div style={{ fontSize: 26, fontWeight: 800, color: '#0755D9', marginTop: 4 }}>{bds[0].assignedAgencies}</div>
              </div>
              <div className="kpi-card">
                <div style={{ fontSize: 12, color: '#5C6B9C', fontWeight: 700 }}>ONBOARDED HOSTS</div>
                <div style={{ fontSize: 26, fontWeight: 800, color: '#15803D', marginTop: 4 }}>{bds[0].onboardedHosts}</div>
              </div>
              <div className="kpi-card">
                <div style={{ fontSize: 12, color: '#5C6B9C', fontWeight: 700 }}>BD REGION</div>
                <div style={{ fontSize: 22, fontWeight: 800, color: '#071B66', marginTop: 6 }}>{bds[0].region}</div>
              </div>
            </div>

            <div className="data-card">
              <h3 style={{ margin: '0 0 12px', fontSize: 16 }}>Assigned Agencies (Read-Only)</h3>
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Agency</th>
                    <th>Code</th>
                    <th>Owner</th>
                    <th>Hosts</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {agencies.slice(0, 1).map((a) => (
                    <tr key={a.id}>
                      <td><strong>{a.name}</strong></td>
                      <td>{a.code}</td>
                      <td>{a.owner}</td>
                      <td>{a.hostsCount}</td>
                      <td><span className="badge badge-green">{a.status}</span></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </main>
    </div>
  );
}
