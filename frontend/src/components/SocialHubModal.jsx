import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  Bookmark,
  Check,
  Heart,
  MessageCircle,
  Send,
  UserPlus,
  Users,
  X
} from 'lucide-react';
import { manasuApi } from '../api/client';

export default function SocialHubScreen({ onBack, onToast, currentUser }) {
  const [tab, setTab] = useState('feed'); // feed | chat | friends | notifications
  const [posts, setPosts] = useState([]);
  const [newCaption, setNewCaption] = useState('');
  const [commentText, setCommentText] = useState({});
  const [conversations, setConversations] = useState([]);
  const [activeConv, setActiveConv] = useState(null);
  const [messages, setMessages] = useState([]);
  const [msgText, setMsgText] = useState('');
  const [friends, setFriends] = useState([]);
  const [requests, setRequests] = useState({ received: [], sent: [] });
  const [discoverPeople, setDiscoverPeople] = useState([]);
  const [notifications, setNotifications] = useState([]);

  const loadAll = async () => {
    try {
      const [pRes, cRes, fRes, rRes, dRes, nRes] = await Promise.all([
        manasuApi.getPosts(),
        manasuApi.getConversations(),
        manasuApi.getFriends(),
        manasuApi.getFriendRequests(),
        manasuApi.discoverUsers(),
        manasuApi.getNotifications()
      ]);
      setPosts(pRes.posts || []);
      setConversations(cRes.conversations || []);
      setFriends(fRes.friends || []);
      setRequests({ received: rRes.received || [], sent: rRes.sent || [] });
      setDiscoverPeople(dRes.users || []);
      setNotifications(nRes.notifications || []);
    } catch {
      // Backend offline fallback handled gracefully
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const openConversation = async (conv) => {
    setActiveConv(conv);
    try {
      const res = await manasuApi.getMessages(conv.id);
      setMessages(res.messages || []);
      await manasuApi.markConversationRead(conv.id);
    } catch {
      setMessages([]);
    }
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!msgText.trim() || !activeConv) return;
    try {
      const res = await manasuApi.sendMessage(activeConv.id, msgText.trim());
      setMessages((prev) => [...prev, res.message]);
      setMsgText('');
    } catch (err) {
      onToast?.(err.message);
    }
  };

  const handleCreatePost = async (e) => {
    e.preventDefault();
    if (!newCaption.trim()) return;
    try {
      await manasuApi.createPost(newCaption.trim());
      setNewCaption('');
      onToast?.('Post published!');
      loadAll();
    } catch (err) {
      onToast?.(err.message);
    }
  };

  return (
    <div className="flex min-h-dvh w-full flex-col bg-[linear-gradient(155deg,#0755D9_0%,#0930A8_48%,#6B22C8_100%)] p-4 text-white">
      <div className="mb-3 flex items-center justify-between">
        <button
          type="button"
          onClick={onBack}
          className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-white/15"
        >
          <ArrowLeft className="h-5 w-5" />
        </button>
        <h2 className="text-lg font-extrabold">Manasu Social Hub</h2>
        <span className="text-xs font-bold text-[#FFC33D]">{currentUser?.username || 'Live'}</span>
      </div>

      {/* Sub-tabs */}
      <div className="mb-3 grid grid-cols-4 gap-1.5 rounded-full bg-[#071B66]/60 p-1">
        {[
          { id: 'feed', label: 'Feed' },
          { id: 'chat', label: 'Chat' },
          { id: 'friends', label: 'Friends' },
          { id: 'notifications', label: 'Alerts' }
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`cursor-pointer rounded-full py-1.5 text-xs font-extrabold ${
              tab === t.id ? 'bg-[#FFC33D] text-[#071B66]' : 'text-white'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* FEED TAB */}
      {tab === 'feed' && (
        <div className="flex-1 space-y-3 overflow-y-auto">
          <form onSubmit={handleCreatePost} className="flex gap-2 rounded-2xl bg-white p-2.5 text-[#071B66]">
            <input
              value={newCaption}
              onChange={(e) => setNewCaption(e.target.value)}
              placeholder="Share something with friends..."
              className="flex-1 px-2 text-xs font-semibold focus:outline-none"
            />
            <button type="submit" className="cursor-pointer rounded-full bg-[#0755D9] px-3.5 py-1.5 text-xs font-extrabold text-white">
              Post
            </button>
          </form>

          {posts.map((p) => (
            <div key={p.id} className="space-y-2 rounded-2xl bg-white p-3 text-[#071B66] shadow">
              <div className="flex items-center gap-2">
                <img src={p.authorAvatar} alt={p.authorName} className="h-9 w-9 rounded-full object-cover" />
                <div>
                  <div className="text-xs font-extrabold">{p.authorName}</div>
                  <div className="text-[10px] text-slate-500">{new Date(p.createdAt).toLocaleString()}</div>
                </div>
              </div>
              <p className="text-xs font-semibold leading-relaxed">{p.caption}</p>
              {p.imageUrl && <img src={p.imageUrl} alt="Post" className="h-36 w-full rounded-xl object-cover" />}
              <div className="flex items-center justify-between border-t border-slate-100 pt-2 text-xs font-bold">
                <button
                  type="button"
                  onClick={async () => {
                    await manasuApi.toggleLike(p.id);
                    loadAll();
                  }}
                  className={`flex cursor-pointer items-center gap-1 ${p.likedByMe ? 'text-[#F42BBE]' : 'text-slate-600'}`}
                >
                  <Heart className="h-4 w-4" /> {p.likesCount}
                </button>
                <span className="flex items-center gap-1 text-slate-600">
                  <MessageCircle className="h-4 w-4" /> {p.comments?.length || 0}
                </span>
                <button
                  type="button"
                  onClick={async () => {
                    await manasuApi.toggleSavePost(p.id);
                    loadAll();
                  }}
                  className={`flex cursor-pointer items-center gap-1 ${p.savedByMe ? 'text-[#0755D9]' : 'text-slate-600'}`}
                >
                  <Bookmark className="h-4 w-4" /> Save
                </button>
              </div>

              <div className="flex gap-1.5">
                <input
                  value={commentText[p.id] || ''}
                  onChange={(e) => setCommentText((prev) => ({ ...prev, [p.id]: e.target.value }))}
                  placeholder="Write a comment..."
                  className="flex-1 rounded-full bg-slate-100 px-3 py-1 text-[11px] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={async () => {
                    const txt = commentText[p.id];
                    if (!txt?.trim()) return;
                    await manasuApi.addComment(p.id, txt.trim());
                    setCommentText((prev) => ({ ...prev, [p.id]: '' }));
                    loadAll();
                  }}
                  className="cursor-pointer rounded-full bg-[#6B22C8] px-3 py-1 text-[11px] font-bold text-white"
                >
                  Send
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* CHAT TAB */}
      {tab === 'chat' && (
        <div className="flex flex-1 flex-col overflow-hidden rounded-2xl bg-white text-[#071B66]">
          {!activeConv ? (
            <div className="flex-1 divide-y divide-slate-100 overflow-y-auto p-2">
              {conversations.length === 0 && (
                <div className="p-6 text-center text-xs font-semibold text-slate-500">
                  No conversations yet. Connect with people in Friends!
                </div>
              )}
              {conversations.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => openConversation(c)}
                  className="flex w-full cursor-pointer items-center justify-between p-2.5 text-left hover:bg-slate-50"
                >
                  <div className="flex items-center gap-2.5">
                    <img src={c.peer?.avatarUrl} alt={c.peer?.displayName} className="h-10 w-10 rounded-full object-cover" />
                    <div>
                      <div className="text-xs font-extrabold">{c.peer?.displayName || 'User'}</div>
                      <div className="text-[11px] text-slate-500">{c.lastMessage?.body || 'Start chatting...'}</div>
                    </div>
                  </div>
                  {c.unreadCount > 0 && (
                    <span className="rounded-full bg-[#F42BBE] px-2 py-0.5 text-[10px] font-extrabold text-white">
                      {c.unreadCount}
                    </span>
                  )}
                </button>
              ))}
            </div>
          ) : (
            <div className="flex flex-1 flex-col">
              <div className="flex items-center gap-2 border-b border-slate-100 p-2.5">
                <button type="button" onClick={() => setActiveConv(null)} className="cursor-pointer rounded-full p-1 hover:bg-slate-100">
                  <ArrowLeft className="h-4 w-4" />
                </button>
                <span className="text-xs font-extrabold">{activeConv.peer?.displayName}</span>
              </div>
              <div className="flex-1 space-y-2 overflow-y-auto p-3">
                {messages.map((m) => {
                  const mine = m.sender_id === currentUser?.id;
                  return (
                    <div key={m.id} className={`flex ${mine ? 'justify-end' : 'justify-start'}`}>
                      <div
                        className={`max-w-[78%] rounded-2xl px-3 py-2 text-xs font-semibold ${
                          mine ? 'bg-[#0755D9] text-white' : 'bg-slate-100 text-[#071B66]'
                        }`}
                      >
                        {m.body}
                      </div>
                    </div>
                  );
                })}
              </div>
              <form onSubmit={handleSendMessage} className="flex gap-2 border-t border-slate-100 p-2">
                <input
                  value={msgText}
                  onChange={(e) => setMsgText(e.target.value)}
                  placeholder="Type a message..."
                  className="flex-1 rounded-full bg-slate-100 px-3 py-1.5 text-xs focus:outline-none"
                />
                <button type="submit" className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-[#FFC33D] text-[#071B66]">
                  <Send className="h-4 w-4" />
                </button>
              </form>
            </div>
          )}
        </div>
      )}

      {/* FRIENDS TAB */}
      {tab === 'friends' && (
        <div className="flex-1 space-y-3 overflow-y-auto">
          {requests.received.length > 0 && (
            <div className="rounded-2xl bg-white p-3 text-[#071B66]">
              <div className="mb-2 text-xs font-extrabold">Friend Requests ({requests.received.length})</div>
              {requests.received.map((r) => (
                <div key={r.id} className="flex items-center justify-between py-1.5">
                  <span className="text-xs font-bold">{r.display_name}</span>
                  <div className="flex gap-1.5">
                    <button
                      type="button"
                      onClick={async () => {
                        await manasuApi.respondFriendRequest(r.id, 'accept');
                        onToast?.('Friend request accepted!');
                        loadAll();
                      }}
                      className="cursor-pointer rounded-full bg-emerald-600 p-1.5 text-white"
                    >
                      <Check className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={async () => {
                        await manasuApi.respondFriendRequest(r.id, 'reject');
                        loadAll();
                      }}
                      className="cursor-pointer rounded-full bg-rose-600 p-1.5 text-white"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          <div className="rounded-2xl bg-white p-3 text-[#071B66]">
            <div className="mb-2 flex items-center gap-1.5 text-xs font-extrabold">
              <Users className="h-4 w-4 text-[#0755D9]" /> My Friends ({friends.length})
            </div>
            {friends.map((f) => (
              <div key={f.id} className="flex items-center justify-between py-1.5">
                <span className="text-xs font-bold">{f.display_name}</span>
                <button
                  type="button"
                  onClick={async () => {
                    const res = await manasuApi.createConversation(f.id);
                    setTab('chat');
                    openConversation({ id: res.conversationId, peer: { id: f.id, displayName: f.display_name } });
                  }}
                  className="cursor-pointer rounded-full bg-[#0755D9] px-3 py-1 text-[10px] font-bold text-white"
                >
                  Message
                </button>
              </div>
            ))}
          </div>

          <div className="rounded-2xl bg-white p-3 text-[#071B66]">
            <div className="mb-2 text-xs font-extrabold">Discover People</div>
            {discoverPeople.slice(0, 6).map((u) => (
              <div key={u.id} className="flex items-center justify-between py-1.5">
                <div className="flex items-center gap-2">
                  <img src={u.avatarUrl} alt={u.displayName} className="h-8 w-8 rounded-full object-cover" />
                  <div>
                    <div className="text-xs font-bold">{u.displayName}</div>
                    <div className="text-[10px] text-slate-500">@{u.username}</div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={async () => {
                    try {
                      await manasuApi.sendFriendRequest(u.id);
                      onToast?.(`Request sent to ${u.displayName}`);
                      loadAll();
                    } catch (err) {
                      onToast?.(err.message);
                    }
                  }}
                  className="flex cursor-pointer items-center gap-1 rounded-full bg-[#FFC33D] px-2.5 py-1 text-[10px] font-extrabold text-[#071B66]"
                >
                  <UserPlus className="h-3 w-3" /> Add
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* NOTIFICATIONS TAB */}
      {tab === 'notifications' && (
        <div className="flex-1 space-y-2 overflow-y-auto rounded-2xl bg-white p-3 text-[#071B66]">
          <div className="flex items-center justify-between">
            <span className="text-xs font-extrabold">Notifications</span>
            <button
              type="button"
              onClick={async () => {
                await manasuApi.markAllNotificationsRead();
                loadAll();
              }}
              className="cursor-pointer text-[11px] font-bold text-[#0755D9]"
            >
              Mark all read
            </button>
          </div>
          {notifications.map((n) => (
            <div key={n.id} className={`rounded-xl p-2.5 ${n.is_read ? 'bg-slate-50' : 'bg-blue-50'}`}>
              <div className="text-xs font-extrabold">{n.title}</div>
              <div className="text-[11px] text-slate-600">{n.body}</div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
