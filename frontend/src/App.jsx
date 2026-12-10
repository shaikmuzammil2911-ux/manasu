import React, { useEffect, useState } from 'react';
import {
  AGENCIES_DATA,
  BDS_DATA,
  HOSTS_DATA,
  INITIAL_CALLS,
  INITIAL_RATES,
  MODERATION_REPORTS,
  WITHDRAWAL_REQUESTS
} from './data/mockData';
import { manasuApi, setToken } from './api/client';
import UserApp from './apps/UserApp';
import HostApp from './apps/HostApp';
import AgencyBdPortal from './apps/AgencyBdPortal';
import CeoAdminDashboard from './apps/CeoAdminDashboard';
import GlobalAnimatedBackground from './components/GlobalAnimatedBackground';

export default function App() {
  const [activeProduct, setActiveProduct] = useState('user'); // user | host | agency | ceo
  const [apiConnected, setApiConnected] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);
  const [hosts, setHosts] = useState(HOSTS_DATA);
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

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const [ratesRes, hostsRes] = await Promise.all([
          manasuApi.getRates(),
          manasuApi.discoverHosts()
        ]);
        if (!mounted) return;
        setApiConnected(true);
        if (ratesRes?.rates) setRates(ratesRes.rates);
        if (ratesRes?.auditLogs?.length) setAuditLogs(ratesRes.auditLogs);
        if (hostsRes?.hosts?.length) setHosts(hostsRes.hosts);
      } catch {
        if (mounted) setApiConnected(false);
      }
    })();
    return () => {
      mounted = false;
    };
  }, []);

  const handleCompleteCall = async ({ caller, host, hostId, agencyId, callType, durationSeconds }) => {
    const billableMinutes = Math.max(1, Math.ceil(durationSeconds / 60));
    const rate = callType === 'video' ? rates.videoRatePerMin : rates.audioRatePerMin;
    const chargeInr = Number((billableMinutes * rate).toFixed(2));
    const agencyCommissionInr = agencyId ? Number(((chargeInr * rates.agencyCommissionPct) / 100).toFixed(2)) : 0;
    const hostEarningInr = Number((chargeInr - agencyCommissionInr).toFixed(2));

    if (apiConnected && currentUser) {
      try {
        const res = await manasuApi.settleCall({
          idempotencyKey: `call-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          hostId: hostId || 'host-1',
          callType,
          durationSeconds
        });
        setCurrentUser((prev) => (prev ? { ...prev, walletBalanceInr: res.balanceInr } : prev));
      } catch {
        // fallback handled below
      }
    }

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

  const handleUpdateRates = async (nextRates) => {
    setRates(nextRates);
    if (apiConnected) {
      try {
        const res = await manasuApi.updateCeoRates(nextRates);
        if (res?.auditLogs) setAuditLogs(res.auditLogs);
        return;
      } catch {
        // fallback to local audit
      }
    }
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

  const handleRequestWithdrawal = async (hostName, amountInr) => {
    if (apiConnected) {
      try {
        await manasuApi.requestHostWithdrawal(amountInr);
      } catch {
        // ignore if offline
      }
    }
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

  const handleUpdateWithdrawalStatus = async (id, status) => {
    setWithdrawals((prev) => prev.map((w) => (w.id === id ? { ...w, status } : w)));
    if (apiConnected) {
      try {
        await manasuApi.updateCeoWithdrawal(id, status);
      } catch {
        // ignore
      }
    }
  };

  const handleReportUser = async (targetName) => {
    if (apiConnected && currentUser) {
      try {
        await manasuApi.reportUser({ targetLabel: targetName, reason: 'User safety report' });
      } catch {
        // ignore
      }
    }
    setReports((prev) => [
      {
        id: `REP-${Math.floor(400 + Math.random() * 500)}`,
        reporter: currentUser?.profile?.displayName || 'Shaik Muzammil',
        target: targetName,
        reason: 'User safety report',
        status: 'open',
        createdAt: 'Just now'
      },
      ...prev
    ]);
  };

  const handleUpdateReportStatus = async (id, status) => {
    setReports((prev) => prev.map((r) => (r.id === id ? { ...r, status } : r)));
    if (apiConnected) {
      try {
        await manasuApi.updateCeoReport(id, status);
      } catch {
        // ignore
      }
    }
  };

  const switchProduct = async (tabId) => {
    setActiveProduct(tabId);
    if (!apiConnected) return;
    const roleEmailMap = {
      user: 'muzammilshaik826@gmail.com',
      host: 'sravani@manasu.app',
      agency: 'agency@starlight.app',
      ceo: 'ceo@manasu.app'
    };
    try {
      const res = await manasuApi.login(roleEmailMap[tabId], 'Manasu@2026');
      setToken(res.token);
      setCurrentUser(res.user);
    } catch {
      // ignore if user switches without backend
    }
  };

  return (
    <div className="app-workspace">
      <GlobalAnimatedBackground />
      <header className="product-switcher-bar">
        <div className="switcher-brand">
          <span style={{ color: '#F42BBE', fontSize: 16 }}>♥</span>
          <span>MANASU</span>
          <span style={{ fontSize: 10, padding: '2px 7px', borderRadius: 999, background: apiConnected ? '#15803D' : '#475569', color: '#fff' }}>
            {apiConnected ? 'Live API' : 'Standalone'}
          </span>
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
              onClick={() => switchProduct(tab.id)}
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
                hosts={hosts}
                rates={rates}
                calls={calls}
                currentUser={currentUser}
                onAuthSuccess={(user) => setCurrentUser(user)}
                onCompleteCall={handleCompleteCall}
                onReportUser={handleReportUser}
              />
            ) : (
              <HostApp
                host={hosts[0]}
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
          hosts={hosts}
          agencies={AGENCIES_DATA}
          bds={BDS_DATA}
          rates={rates}
          withdrawals={withdrawals}
        />
      ) : (
        <CeoAdminDashboard
          hosts={hosts}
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
