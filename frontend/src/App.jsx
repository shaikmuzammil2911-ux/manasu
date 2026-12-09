import React, { useState } from 'react';
import {
  AGENCIES_DATA,
  BDS_DATA,
  HOSTS_DATA,
  INITIAL_CALLS,
  INITIAL_RATES,
  MODERATION_REPORTS,
  WITHDRAWAL_REQUESTS
} from './data/mockData';
import UserApp from './apps/UserApp';
import HostApp from './apps/HostApp';
import AgencyBdPortal from './apps/AgencyBdPortal';
import CeoAdminDashboard from './apps/CeoAdminDashboard';

export default function App() {
  const [activeProduct, setActiveProduct] = useState('user'); // user | host | agency | ceo
  const [rates, setRates] = useState(INITIAL_RATES);
  const [calls, setCalls] = useState(INITIAL_CALLS);
  const [withdrawals, setWithdrawals] = useState(WITHDRAWAL_REQUESTS);
  const [reports, setReports] = useState(MODERATION_REPORTS);
  const [auditLogs, setAuditLogs] = useState([
    {
      id: 'aud-1',
      actor: 'Koteswarao Gaddam (CEO)',
      action: 'INITIAL_RATE_CONFIG',
      newValue: INITIAL_RATES,
      timestamp: '2026-12-09 08:00:00'
    }
  ]);

  const handleCompleteCall = ({ caller, host, agencyId, callType, durationSeconds }) => {
    const billableMinutes = Math.max(1, Math.ceil(durationSeconds / 60));
    const rate = callType === 'video' ? rates.videoRatePerMin : rates.audioRatePerMin;
    const chargeInr = Number((billableMinutes * rate).toFixed(2));
    const agencyCommissionInr = agencyId ? Number(((chargeInr * rates.agencyCommissionPct) / 100).toFixed(2)) : 0;
    const hostEarningInr = Number((chargeInr - agencyCommissionInr).toFixed(2));

    const newCall = {
      id: `CALL-${Math.floor(1000 + Math.random() * 9000)}`,
      caller,
      host,
      callType,
      startTime: 'Just now',
      endTime: 'Just now',
      billableMinutes,
      status: 'completed',
      chargeInr,
      agencyCommissionInr,
      hostEarningInr
    };
    setCalls((prev) => [newCall, ...prev]);
  };

  const handleUpdateRates = (nextRates) => {
    setRates(nextRates);
    setAuditLogs((prev) => [
      {
        id: `aud-${Date.now()}`,
        actor: 'Koteswarao Gaddam (CEO)',
        action: 'UPDATE_PLATFORM_RATES',
        newValue: nextRates,
        timestamp: new Date().toLocaleString()
      },
      ...prev
    ]);
  };

  const handleRequestWithdrawal = (hostName, amountInr) => {
    setWithdrawals((prev) => [
      {
        id: `WDR-${Math.floor(100 + Math.random() * 900)}`,
        requester: `${hostName} (Host)`,
        role: 'host',
        amountInr,
        bank: 'HDFC •••• 4821',
        status: 'pending',
        requestedAt: 'Just now'
      },
      ...prev
    ]);
  };

  const handleUpdateWithdrawalStatus = (id, status) => {
    setWithdrawals((prev) => prev.map((w) => (w.id === id ? { ...w, status } : w)));
  };

  const handleReportUser = (targetName) => {
    setReports((prev) => [
      {
        id: `REP-${Math.floor(400 + Math.random() * 500)}`,
        reporter: 'Shaik Muzammil',
        target: targetName,
        reason: 'User safety report',
        status: 'open',
        createdAt: 'Just now'
      },
      ...prev
    ]);
  };

  const handleUpdateReportStatus = (id, status) => {
    setReports((prev) => prev.map((r) => (r.id === id ? { ...r, status } : r)));
  };

  return (
    <div className="app-workspace">
      <header className="product-switcher-bar">
        <div className="switcher-brand">
          <span style={{ color: '#F42BBE', fontSize: 16 }}>♥</span>
          <span>MANASU</span>
        </div>
        <div className="switcher-tabs">
          {[
            { id: 'user', label: 'User App (Mobile)' },
            { id: 'host', label: 'Host App (Mobile)' },
            { id: 'agency', label: 'Agency / BD Portal' },
            { id: 'ceo', label: 'CEO Admin' }
          ].map((tab) => (
            <button
              key={tab.id}
              className={`switcher-tab ${activeProduct === tab.id ? 'active' : ''}`}
              onClick={() => setActiveProduct(tab.id)}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </header>

      {(activeProduct === 'user' || activeProduct === 'host') ? (
        <div className="mobile-stage">
          <div className="mobile-viewport">
            {activeProduct === 'user' ? (
              <UserApp
                hosts={HOSTS_DATA}
                rates={rates}
                calls={calls}
                onCompleteCall={handleCompleteCall}
                onReportUser={handleReportUser}
              />
            ) : (
              <HostApp
                host={HOSTS_DATA[0]}
                rates={rates}
                calls={calls}
                withdrawals={withdrawals}
                onRequestWithdrawal={handleRequestWithdrawal}
              />
            )}
          </div>
        </div>
      ) : activeProduct === 'agency' ? (
        <AgencyBdPortal
          hosts={HOSTS_DATA}
          agencies={AGENCIES_DATA}
          bds={BDS_DATA}
          rates={rates}
          withdrawals={withdrawals}
        />
      ) : (
        <CeoAdminDashboard
          hosts={HOSTS_DATA}
          agencies={AGENCIES_DATA}
          bds={BDS_DATA}
          calls={calls}
          rates={rates}
          auditLogs={auditLogs}
          withdrawals={withdrawals}
          reports={reports}
          onUpdateRates={handleUpdateRates}
          onUpdateWithdrawalStatus={handleUpdateWithdrawalStatus}
          onUpdateReportStatus={handleUpdateReportStatus}
        />
      )}
    </div>
  );
}
