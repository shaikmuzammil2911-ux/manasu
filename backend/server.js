import express from 'express';
import cors from 'cors';
import crypto from 'crypto';

const app = express();
app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 4000;

// In-memory store representing PostgreSQL tables for local/demo execution
const db = {
  rates: {
    videoRatePerMin: 11,
    audioRatePerMin: 5,
    agencyCommissionPct: 15, // 15% of eligible gross host call earnings attributable to agency
    bdCommissionEnabled: false, // Disabled/unset until CEO confirms rate & base
    bdCommissionPct: null,
    minWithdrawalInr: 500,
    maxWithdrawalInr: 25000,
    effectiveFrom: new Date().toISOString(),
    updatedBy: 'CEO Admin'
  },
  auditLogs: [
    {
      id: 'aud-1',
      actor: 'Koteswarao Gaddam (CEO)',
      role: 'ceo',
      action: 'INITIAL_RATE_CONFIG',
      previousValue: null,
      newValue: { videoRatePerMin: 11, audioRatePerMin: 5, agencyCommissionPct: 15, bdCommissionEnabled: false },
      timestamp: '2026-12-01T09:00:00.000Z'
    }
  ],
  ledger: [
    {
      id: 'tx-1001',
      idempotencyKey: 'seed-recharge-1001',
      txType: 'recharge',
      accountRole: 'user',
      accountId: 'user-1',
      amountInr: 150,
      referenceId: 'rcg-1001',
      serverTimestamp: '2026-12-09T06:15:00.000Z'
    }
  ],
  calls: [
    {
      id: 'CALL-9041',
      callerId: 'user-1',
      callerName: 'Shaik Muzammil',
      hostId: 'host-1',
      hostName: 'Sravani',
      agencyId: 'ag-1',
      callType: 'video',
      startedAt: '2026-12-09T07:10:00.000Z',
      endedAt: '2026-12-09T07:18:00.000Z',
      billableMinutes: 8,
      appliedRateInr: 11,
      grossChargeInr: 88,
      agencyCommissionInr: 13.2,
      hostNetEarningInr: 74.8,
      recordingEnabled: false,
      status: 'completed'
    },
    {
      id: 'CALL-9042',
      callerId: 'user-1',
      callerName: 'Shaik Muzammil',
      hostId: 'host-2',
      hostName: 'Jenifer',
      agencyId: 'ag-1',
      callType: 'audio',
      startedAt: '2026-12-09T07:45:00.000Z',
      endedAt: '2026-12-09T07:55:00.000Z',
      billableMinutes: 10,
      appliedRateInr: 5,
      grossChargeInr: 50,
      agencyCommissionInr: 7.5,
      hostNetEarningInr: 42.5,
      recordingEnabled: false,
      status: 'completed'
    }
  ]
};

// Health check
app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', service: 'manasu-api', timestamp: new Date().toISOString() });
});

// Get active platform rates
app.get('/api/rates', (_req, res) => {
  res.json({ rates: db.rates, auditLogs: db.auditLogs });
});

// CEO-only: update platform rates with audit trail
app.put('/api/ceo/rates', (req, res) => {
  const { role, actorName = 'CEO Admin', videoRatePerMin, audioRatePerMin, agencyCommissionPct, bdCommissionEnabled, bdCommissionPct, minWithdrawalInr, maxWithdrawalInr } = req.body;
  if (role !== 'ceo') {
    return res.status(403).json({ error: 'Forbidden: Only CEO Admin can modify platform rates.' });
  }

  const prev = { ...db.rates };
  db.rates = {
    videoRatePerMin: Number(videoRatePerMin ?? db.rates.videoRatePerMin),
    audioRatePerMin: Number(audioRatePerMin ?? db.rates.audioRatePerMin),
    agencyCommissionPct: Number(agencyCommissionPct ?? db.rates.agencyCommissionPct),
    bdCommissionEnabled: Boolean(bdCommissionEnabled ?? db.rates.bdCommissionEnabled),
    bdCommissionPct: bdCommissionEnabled ? Number(bdCommissionPct ?? 0) : null,
    minWithdrawalInr: Number(minWithdrawalInr ?? db.rates.minWithdrawalInr),
    maxWithdrawalInr: Number(maxWithdrawalInr ?? db.rates.maxWithdrawalInr),
    effectiveFrom: new Date().toISOString(),
    updatedBy: actorName
  };

  db.auditLogs.unshift({
    id: `aud-${crypto.randomUUID().slice(0, 8)}`,
    actor: actorName,
    role: 'ceo',
    action: 'UPDATE_PLATFORM_RATES',
    previousValue: prev,
    newValue: { ...db.rates },
    timestamp: new Date().toISOString()
  });

  res.json({ rates: db.rates, auditLogs: db.auditLogs });
});

// Server-side call billing with idempotency key (never calculated only on mobile)
app.post('/api/calls/settle', (req, res) => {
  const { idempotencyKey, callerId, callerName, hostId, hostName, agencyId, callType, durationSeconds } = req.body;
  if (!idempotencyKey) {
    return res.status(400).json({ error: 'idempotencyKey is required' });
  }

  const existing = db.ledger.find((entry) => entry.idempotencyKey === idempotencyKey);
  if (existing) {
    return res.json({ deduplicated: true, ledgerEntry: existing });
  }

  const billableMinutes = Math.max(1, Math.ceil((Number(durationSeconds) || 0) / 60));
  const rate = callType === 'video' ? db.rates.videoRatePerMin : db.rates.audioRatePerMin;
  const grossChargeInr = Number((billableMinutes * rate).toFixed(2));
  const agencyCommissionInr = agencyId
    ? Number(((grossChargeInr * db.rates.agencyCommissionPct) / 100).toFixed(2))
    : 0;
  const hostNetEarningInr = Number((grossChargeInr - agencyCommissionInr).toFixed(2));

  const callRecord = {
    id: `CALL-${Math.floor(1000 + Math.random() * 9000)}`,
    callerId: callerId || 'user-1',
    callerName: callerName || 'Manasu User',
    hostId: hostId || 'host-1',
    hostName: hostName || 'Sravani',
    agencyId: agencyId || null,
    callType: callType === 'video' ? 'video' : 'audio',
    startedAt: new Date(Date.now() - billableMinutes * 60000).toISOString(),
    endedAt: new Date().toISOString(),
    billableMinutes,
    appliedRateInr: rate,
    grossChargeInr,
    agencyCommissionInr,
    hostNetEarningInr,
    recordingEnabled: false,
    status: 'completed'
  };

  db.calls.unshift(callRecord);

  const ledgerEntry = {
    id: `tx-${crypto.randomUUID().slice(0, 8)}`,
    idempotencyKey,
    txType: 'call_settlement',
    accountRole: 'host',
    accountId: callRecord.hostId,
    amountInr: hostNetEarningInr,
    referenceId: callRecord.id,
    meta: { grossChargeInr, agencyCommissionInr, appliedRateInr: rate, callType: callRecord.callType },
    serverTimestamp: new Date().toISOString()
  };

  db.ledger.unshift(ledgerEntry);
  res.status(201).json({ deduplicated: false, call: callRecord, ledgerEntry });
});

// Ledger & calls read endpoints
app.get('/api/calls', (_req, res) => {
  res.json({ calls: db.calls });
});

app.get('/api/ledger', (_req, res) => {
  res.json({ ledger: db.ledger });
});

app.listen(PORT, () => {
  console.log(`Manasu API running on http://localhost:${PORT}`);
});
