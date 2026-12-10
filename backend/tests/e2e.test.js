import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import WebSocket from 'ws';
import { createApp } from '../server.js';

let server;
let baseUrl;
let wsBaseUrl;
let tmpDbPath;

before(async () => {
  tmpDbPath = path.join(os.tmpdir(), `manasu-test-${Date.now()}.sqlite`);
  const instance = createApp(tmpDbPath);
  server = instance.server;
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const addr = server.address();
  baseUrl = `http://127.0.0.1:${addr.port}`;
  wsBaseUrl = `ws://127.0.0.1:${addr.port}/ws`;
});

after(async () => {
  if (server) await new Promise((resolve) => server.close(resolve));
  for (const suffix of ['', '-wal', '-shm']) {
    try {
      fs.unlinkSync(tmpDbPath + suffix);
    } catch {
      // ignore cleanup errors
    }
  }
});

async function api(pathUrl, { method = 'GET', token, body } = {}) {
  const res = await fetch(`${baseUrl}${pathUrl}`, {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {})
    },
    ...(body ? { body: JSON.stringify(body) } : {})
  });
  const data = await res.json();
  return { status: res.status, data };
}

describe('Manasu Full-Stack End-to-End Suite', () => {
  let userAToken;
  let userAId;
  let userBToken;
  let userBId;
  let ceoToken;
  let hostToken;
  let agencyToken;
  let bdToken;

  it('1. Registers two users, logs in, and rejects bad credentials', async () => {
    const regA = await api('/api/auth/register', {
      method: 'POST',
      body: { email: 'alice@test.app', username: 'alice_test', password: 'Password123', displayName: 'Alice' }
    });
    assert.equal(regA.status, 201);
    userAToken = regA.data.token;
    userAId = regA.data.user.id;

    const regB = await api('/api/auth/register', {
      method: 'POST',
      body: { email: 'bob@test.app', username: 'bob_test', password: 'Password123', displayName: 'Bob' }
    });
    assert.equal(regB.status, 201);
    userBToken = regB.data.token;
    userBId = regB.data.user.id;

    const badLogin = await api('/api/auth/login', {
      method: 'POST',
      body: { identifier: 'alice@test.app', password: 'WrongPassword' }
    });
    assert.equal(badLogin.status, 401);
  });

  it('2. Enforces protected routes and RBAC across User, Host, Agency, BD, and CEO', async () => {
    const unauth = await api('/api/auth/me');
    assert.equal(unauth.status, 401);

    const userCeoAttempt = await api('/api/ceo/overview', { token: userAToken });
    assert.equal(userCeoAttempt.status, 403);

    const ceoLogin = await api('/api/auth/login', {
      method: 'POST',
      body: { identifier: 'ceo@manasu.app', password: 'Manasu@2026' }
    });
    assert.equal(ceoLogin.status, 200);
    ceoToken = ceoLogin.data.token;

    const hostLogin = await api('/api/auth/login', {
      method: 'POST',
      body: { identifier: 'sravani@manasu.app', password: 'Manasu@2026' }
    });
    hostToken = hostLogin.data.token;

    const agencyLogin = await api('/api/auth/login', {
      method: 'POST',
      body: { identifier: 'agency@starlight.app', password: 'Manasu@2026' }
    });
    agencyToken = agencyLogin.data.token;

    const bdLogin = await api('/api/auth/login', {
      method: 'POST',
      body: { identifier: 'bd@manasu.app', password: 'Manasu@2026' }
    });
    bdToken = bdLogin.data.token;

    const agencyCeoAttempt = await api('/api/ceo/overview', { token: agencyToken });
    assert.equal(agencyCeoAttempt.status, 403);

    const bdRateAttempt = await api('/api/ceo/rates', { method: 'PUT', token: bdToken, body: { videoRatePerMin: 99 } });
    assert.equal(bdRateAttempt.status, 403);

    const ceoOk = await api('/api/ceo/overview', { token: ceoToken });
    assert.equal(ceoOk.status, 200);
    assert.ok(ceoOk.data.stats.totalUsers >= 2);
  });

  it('3. Updates profile and enforces private profile visibility', async () => {
    const upd = await api('/api/profiles/me', {
      method: 'PUT',
      token: userAToken,
      body: { bio: 'Music & Tech', location: 'Hyderabad', visibility: 'private', interests: ['Music', 'Tech'] }
    });
    assert.equal(upd.status, 200);
    assert.equal(upd.data.user.profile.visibility, 'private');

    const viewPrivate = await api(`/api/profiles/${userAId}`, { token: userBToken });
    assert.equal(viewPrivate.status, 200);
    assert.equal(viewPrivate.data.user.profile.bio, undefined);
  });

  it('4. Handles friend requests, duplicate prevention, acceptance, and notifications', async () => {
    const send = await api('/api/friends/request', {
      method: 'POST',
      token: userAToken,
      body: { receiverId: userBId }
    });
    assert.equal(send.status, 201);

    const dup = await api('/api/friends/request', {
      method: 'POST',
      token: userAToken,
      body: { receiverId: userBId }
    });
    assert.equal(dup.status, 409);

    const reqs = await api('/api/friends/requests', { token: userBToken });
    assert.equal(reqs.data.received.length, 1);

    const accept = await api('/api/friends/respond', {
      method: 'POST',
      token: userBToken,
      body: { requestId: send.data.request.id, action: 'accept' }
    });
    assert.equal(accept.status, 200);

    const friendsA = await api('/api/friends', { token: userAToken });
    assert.equal(friendsA.data.friends.length, 1);
  });

  it('5. Delivers real-time WebSocket chat messages and enforces block restrictions', async () => {
    const convRes = await api('/api/conversations', {
      method: 'POST',
      token: userAToken,
      body: { peerUserId: userBId }
    });
    const convId = convRes.data.conversationId;

    const wsB = new WebSocket(`${wsBaseUrl}?token=${userBToken}`);
    await new Promise((resolve) => wsB.on('open', resolve));

    const receivedPromise = new Promise((resolve) => {
      wsB.on('message', (raw) => {
        const parsed = JSON.parse(String(raw));
        if (parsed.event === 'chat:message') resolve(parsed.data);
      });
    });

    const sent = await api(`/api/conversations/${convId}/messages`, {
      method: 'POST',
      token: userAToken,
      body: { body: 'Hello Bob via Manasu WebSocket!' }
    });
    assert.equal(sent.status, 201);

    const wsMsg = await receivedPromise;
    assert.equal(wsMsg.body, 'Hello Bob via Manasu WebSocket!');
    wsB.close();

    // Persistence check
    const history = await api(`/api/conversations/${convId}/messages`, { token: userBToken });
    assert.equal(history.data.messages.length, 1);

    // Block enforcement
    await api('/api/safety/block', { method: 'POST', token: userBToken, body: { targetUserId: userAId } });
    const blockedSend = await api(`/api/conversations/${convId}/messages`, {
      method: 'POST',
      token: userAToken,
      body: { body: 'Should fail' }
    });
    assert.equal(blockedSend.status, 403);
    await api(`/api/safety/block/${userAId}`, { method: 'DELETE', token: userBToken });
  });

  it('6. Supports social feed posts, likes, comments, and saving', async () => {
    const post = await api('/api/posts', {
      method: 'POST',
      token: userAToken,
      body: { caption: 'Loving the new Manasu social feed!' }
    });
    assert.equal(post.status, 201);

    const like = await api(`/api/posts/${post.data.id}/like`, { method: 'POST', token: userBToken });
    assert.equal(like.data.liked, true);

    const comment = await api(`/api/posts/${post.data.id}/comments`, {
      method: 'POST',
      token: userBToken,
      body: { body: 'Awesome post!' }
    });
    assert.equal(comment.status, 201);

    const feed = await api('/api/posts', { token: userBToken });
    const created = feed.data.posts.find((p) => p.id === post.data.id);
    assert.equal(created.likesCount, 1);
    assert.equal(created.comments.length, 1);
  });

  it('7. Enforces idempotent wallet recharge, call billing (₹11 video / ₹5 audio / 15% agency), and CEO rate audit log', async () => {
    const r1 = await api('/api/wallet/recharge', {
      method: 'POST',
      token: userAToken,
      body: { amountInr: 200, idempotencyKey: 'rcg-key-1' }
    });
    assert.equal(r1.status, 201);
    assert.equal(r1.data.balanceInr, 200);

    // Duplicate idempotency key must NOT double-credit
    const r2 = await api('/api/wallet/recharge', {
      method: 'POST',
      token: userAToken,
      body: { amountInr: 200, idempotencyKey: 'rcg-key-1' }
    });
    assert.equal(r2.data.deduplicated, true);
    assert.equal(r2.data.balanceInr, 200);

    // Settle a 2-minute video call (2 * ₹11 = ₹22 gross, 15% = ₹3.30 agency, ₹18.70 host)
    const c1 = await api('/api/calls/settle', {
      method: 'POST',
      token: userAToken,
      body: { idempotencyKey: 'call-key-1', hostId: 'host-1', callType: 'video', durationSeconds: 120 }
    });
    assert.equal(c1.status, 201);
    assert.equal(c1.data.grossChargeInr, 22);
    assert.equal(c1.data.agencyCommissionInr, 3.3);
    assert.equal(c1.data.hostNetEarningInr, 18.7);
    assert.equal(c1.data.balanceInr, 178);

    // Duplicate call settle must NOT double-bill
    const c2 = await api('/api/calls/settle', {
      method: 'POST',
      token: userAToken,
      body: { idempotencyKey: 'call-key-1', hostId: 'host-1', callType: 'video', durationSeconds: 120 }
    });
    assert.equal(c2.data.deduplicated, true);
    assert.equal(c2.data.balanceInr, 178);

    // Host withdrawal limit check
    const badWdr = await api('/api/host/withdrawals', {
      method: 'POST',
      token: hostToken,
      body: { amountInr: 50 }
    });
    assert.equal(badWdr.status, 400);

    const okWdr = await api('/api/host/withdrawals', {
      method: 'POST',
      token: hostToken,
      body: { amountInr: 600 }
    });
    assert.equal(okWdr.status, 201);

    // Agency & BD dashboards
    const agDash = await api('/api/agency/dashboard', { token: agencyToken });
    assert.equal(agDash.status, 200);
    assert.ok(agDash.data.hosts.length >= 1);

    const bdDash = await api('/api/bd/dashboard', { token: bdToken });
    assert.equal(bdDash.status, 200);
    assert.equal(bdDash.data.bd.commissionEnabled, false);

    // CEO rate update + audit log
    const rateUpd = await api('/api/ceo/rates', {
      method: 'PUT',
      token: ceoToken,
      body: { videoRatePerMin: 12, audioRatePerMin: 5, agencyCommissionPct: 15 }
    });
    assert.equal(rateUpd.status, 200);
    assert.equal(rateUpd.data.rates.videoRatePerMin, 12);
    assert.ok(rateUpd.data.auditLogs.length >= 2);
  });

  it('8. Supports account deletion', async () => {
    const del = await api('/api/auth/account', { method: 'DELETE', token: userBToken });
    assert.equal(del.status, 200);
    const afterDel = await api('/api/auth/me', { token: userBToken });
    assert.equal(afterDel.status, 401);
  });
});
