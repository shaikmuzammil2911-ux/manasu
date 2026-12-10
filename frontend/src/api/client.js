const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:4000';
const WS_BASE = API_BASE.replace(/^http/, 'ws');

const TOKEN_KEY = 'manasu_jwt_token';

export function getToken() {
  return localStorage.getItem(TOKEN_KEY);
}

export function setToken(token) {
  if (token) localStorage.setItem(TOKEN_KEY, token);
  else localStorage.removeItem(TOKEN_KEY);
}

export async function apiRequest(path, { method = 'GET', body, token = getToken() } = {}) {
  const res = await fetch(`${API_BASE}${path}`, {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {})
    },
    ...(body !== undefined ? { body: JSON.stringify(body) } : {})
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || `Request failed (${res.status})`);
  }
  return data;
}

export function connectRealtime(token, onEvent) {
  if (!token) return null;
  try {
    const ws = new WebSocket(`${WS_BASE}/ws?token=${encodeURIComponent(token)}`);
    ws.onmessage = (evt) => {
      try {
        const parsed = JSON.parse(evt.data);
        onEvent?.(parsed);
      } catch {
        // ignore
      }
    };
    return ws;
  } catch {
    return null;
  }
}

export const manasuApi = {
  health: () => apiRequest('/api/health', { token: null }),
  register: (payload) => apiRequest('/api/auth/register', { method: 'POST', body: payload, token: null }),
  login: (identifier, password) => apiRequest('/api/auth/login', { method: 'POST', body: { identifier, password }, token: null }),
  sendOtp: (target) => apiRequest('/api/auth/otp/send', { method: 'POST', body: { target }, token: null }),
  verifyOtp: (target, code) => apiRequest('/api/auth/otp/verify', { method: 'POST', body: { target, code }, token: null }),
  me: () => apiRequest('/api/auth/me'),
  deleteAccount: () => apiRequest('/api/auth/account', { method: 'DELETE' }),
  updateProfile: (payload) => apiRequest('/api/profiles/me', { method: 'PUT', body: payload }),
  discoverUsers: (q = '', language = '') => apiRequest(`/api/users/discover?q=${encodeURIComponent(q)}&language=${encodeURIComponent(language)}`),
  discoverHosts: (q = '', language = '') => apiRequest(`/api/hosts/discover?q=${encodeURIComponent(q)}&language=${encodeURIComponent(language)}`),
  getFriends: () => apiRequest('/api/friends'),
  getFriendRequests: () => apiRequest('/api/friends/requests'),
  sendFriendRequest: (receiverId) => apiRequest('/api/friends/request', { method: 'POST', body: { receiverId } }),
  respondFriendRequest: (requestId, action) => apiRequest('/api/friends/respond', { method: 'POST', body: { requestId, action } }),
  blockUser: (targetUserId) => apiRequest('/api/safety/block', { method: 'POST', body: { targetUserId } }),
  reportUser: (payload) => apiRequest('/api/safety/report', { method: 'POST', body: payload }),
  getConversations: () => apiRequest('/api/conversations'),
  createConversation: (peerUserId) => apiRequest('/api/conversations', { method: 'POST', body: { peerUserId } }),
  getMessages: (convId) => apiRequest(`/api/conversations/${convId}/messages`),
  sendMessage: (convId, body) => apiRequest(`/api/conversations/${convId}/messages`, { method: 'POST', body: { body } }),
  markConversationRead: (convId) => apiRequest(`/api/conversations/${convId}/read`, { method: 'POST' }),
  getPosts: () => apiRequest('/api/posts'),
  createPost: (caption, imageUrl) => apiRequest('/api/posts', { method: 'POST', body: { caption, imageUrl } }),
  toggleLike: (postId) => apiRequest(`/api/posts/${postId}/like`, { method: 'POST' }),
  addComment: (postId, body) => apiRequest(`/api/posts/${postId}/comments`, { method: 'POST', body: { body } }),
  toggleSavePost: (postId) => apiRequest(`/api/posts/${postId}/save`, { method: 'POST' }),
  getNotifications: () => apiRequest('/api/notifications'),
  markAllNotificationsRead: () => apiRequest('/api/notifications/read-all', { method: 'POST' }),
  getRates: () => apiRequest('/api/rates'),
  rechargeWallet: (amountInr, idempotencyKey) => apiRequest('/api/wallet/recharge', { method: 'POST', body: { amountInr, idempotencyKey } }),
  settleCall: (payload) => apiRequest('/api/calls/settle', { method: 'POST', body: payload }),
  getMyCalls: () => apiRequest('/api/calls/my'),
  getHostDashboard: () => apiRequest('/api/host/dashboard'),
  setHostStatus: (onlineStatus) => apiRequest('/api/host/status', { method: 'PUT', body: { onlineStatus } }),
  requestHostWithdrawal: (amountInr) => apiRequest('/api/host/withdrawals', { method: 'POST', body: { amountInr } }),
  getAgencyDashboard: () => apiRequest('/api/agency/dashboard'),
  getBdDashboard: () => apiRequest('/api/bd/dashboard'),
  getCeoOverview: () => apiRequest('/api/ceo/overview'),
  updateCeoRates: (payload) => apiRequest('/api/ceo/rates', { method: 'PUT', body: payload }),
  updateCeoWithdrawal: (id, status) => apiRequest(`/api/ceo/withdrawals/${id}`, { method: 'PUT', body: { status } }),
  updateCeoReport: (id, status) => apiRequest(`/api/ceo/reports/${id}`, { method: 'PUT', body: { status } })
};
