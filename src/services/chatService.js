import { api } from './api';

const MESSAGES_KEY = 'sahulat_messages';
const ACTIVITY_KEY = 'sahulat_activity';
const TYPING_KEY = 'sahulat_typing';
export const CHAT_EVENT = 'sahulat-chat-update';

export function playNotificationSound() {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(660, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(880, ctx.currentTime + 0.12);
    gain.gain.setValueAtTime(0.06, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.25);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.26);
  } catch {
    // Ignore autoplay restriction if user has not interacted yet
  }
}

export function readLocalMessages() {
  try {
    const raw = localStorage.getItem(MESSAGES_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function writeLocalMessages(list) {
  localStorage.setItem(MESSAGES_KEY, JSON.stringify(list.slice(-400)));
  window.dispatchEvent(new CustomEvent(CHAT_EVENT));
}

export function readLocalActivity() {
  try {
    const raw = localStorage.getItem(ACTIVITY_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function pushLocalActivity(entry) {
  const list = readLocalActivity();
  const next = [
    {
      id: `act_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`,
      createdAt: new Date().toISOString(),
      ...entry,
    },
    ...list,
  ].slice(0, 40);
  localStorage.setItem(ACTIVITY_KEY, JSON.stringify(next));
  window.dispatchEvent(new CustomEvent(CHAT_EVENT));
}

export function getUserAdminConversationId(user) {
  if (!user) return 'admin-guest';
  return `admin-${user.id || user.email}`;
}

export function getChatbotConversationId(user) {
  if (!user) return 'chatbot-guest';
  return `chatbot-${user.id || user.email}`;
}

export function appendLocalMessage(msgInput) {
  const all = readLocalMessages();
  const record = {
    id: `msg_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    isRead: false,
    createdAt: new Date().toISOString(),
    ...msgInput,
  };
  writeLocalMessages([...all, record]);
  return record;
}

export function getMessagesForConversation(conversationId) {
  return readLocalMessages()
    .filter((m) => m.conversationId === conversationId)
    .sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());
}

export function markConversationAsRead(conversationId, readerEmail) {
  const emailLower = (readerEmail || '').toLowerCase();
  const all = readLocalMessages();
  let changed = false;
  const next = all.map((m) => {
    if (
      m.conversationId === conversationId &&
      !m.isRead &&
      m.senderEmail?.toLowerCase() !== emailLower
    ) {
      changed = true;
      return { ...m, isRead: true };
    }
    return m;
  });
  if (changed) writeLocalMessages(next);

  api.patch(`/chat/messages/${encodeURIComponent(conversationId)}/read`).catch(() => {});
}

export function getUnreadChatCount(user) {
  if (!user) return 0;
  const emailLower = (user.email || '').toLowerCase();
  const all = readLocalMessages();
  if (user.role === 'admin') {
    return all.filter(
      (m) =>
        !m.isRead &&
        m.senderRole !== 'admin' &&
        m.senderRole !== 'bot' &&
        m.conversationId.startsWith('admin-')
    ).length;
  }
  const convId = getUserAdminConversationId(user);
  return all.filter(
    (m) =>
      !m.isRead &&
      (m.conversationId === convId || m.receiverEmail?.toLowerCase() === emailLower) &&
      m.senderEmail?.toLowerCase() !== emailLower
  ).length;
}

export function listAdminThreads() {
  const all = readLocalMessages().filter((m) => m.conversationId.startsWith('admin-'));
  const map = new Map();

  for (const m of all) {
    const existing = map.get(m.conversationId);
    const unreadInc = !m.isRead && m.senderRole !== 'admin' ? 1 : 0;
    const labelName =
      m.participantName || (m.senderRole !== 'admin' ? m.senderName : 'Customer');
    const labelEmail =
      m.participantEmail || (m.senderRole !== 'admin' ? m.senderEmail : m.receiverEmail);

    if (!existing) {
      map.set(m.conversationId, {
        conversationId: m.conversationId,
        participantName: labelName,
        participantEmail: labelEmail,
        lastMessage: m.message,
        lastMessageAt: m.createdAt,
        unreadCount: unreadInc,
      });
    } else {
      existing.unreadCount += unreadInc;
      if (new Date(m.createdAt).getTime() >= new Date(existing.lastMessageAt).getTime()) {
        existing.lastMessage = m.message;
        existing.lastMessageAt = m.createdAt;
      }
      if (labelName && labelName !== 'Customer') existing.participantName = labelName;
      if (labelEmail) existing.participantEmail = labelEmail;
    }
  }

  return Array.from(map.values()).sort(
    (a, b) => new Date(b.lastMessageAt).getTime() - new Date(a.lastMessageAt).getTime()
  );
}

export function setLocalTyping(conversationId, userName, isTyping) {
  try {
    const raw = localStorage.getItem(TYPING_KEY);
    const map = raw ? JSON.parse(raw) : {};
    if (isTyping) {
      map[conversationId] = { userName, updatedAt: Date.now() };
    } else {
      delete map[conversationId];
    }
    localStorage.setItem(TYPING_KEY, JSON.stringify(map));
    window.dispatchEvent(new CustomEvent(CHAT_EVENT));
  } catch {
    // Ignore
  }
  api.post(`/chat/typing/${encodeURIComponent(conversationId)}`, { isTyping }).catch(() => {});
}

export function getLocalTyping(conversationId, currentUserName) {
  try {
    const raw = localStorage.getItem(TYPING_KEY);
    const map = raw ? JSON.parse(raw) : {};
    const item = map[conversationId];
    if (!item || Date.now() - item.updatedAt > 5000) return null;
    if (item.userName === currentUserName) return null;
    return item;
  } catch {
    return null;
  }
}

export async function sendChatMessage({
  conversationId,
  sender,
  receiverEmail = '',
  receiverRole = '',
  participantName = '',
  participantEmail = '',
  message,
  attachment = null,
  bookingId = null,
  type = 'text',
}) {
  const localMsg = appendLocalMessage({
    conversationId,
    senderId: sender?.id || 'guest',
    senderEmail: sender?.email || 'guest@sahulat.com',
    senderName: sender?.name || 'Guest',
    senderRole: sender?.role || 'user',
    receiverEmail,
    receiverRole,
    participantName: participantName || (sender?.role === 'admin' ? 'Customer' : sender?.name),
    participantEmail: participantEmail || (sender?.role === 'admin' ? receiverEmail : sender?.email),
    message,
    attachment,
    bookingId,
    type,
    isRead: false,
  });

  pushLocalActivity({
    type: 'message',
    actor: sender?.name || 'User',
    summary: message.slice(0, 100),
  });

  try {
    await api.post('/chat/messages', {
      conversationId,
      message,
      receiverEmail,
      receiverRole,
      attachment,
      bookingId,
      type,
    });
  } catch {
    // localStorage keeps instant delivery when offline or unauthenticated
  }

  return localMsg;
}

export async function syncConversationFromBackend(conversationId) {
  try {
    const { data } = await api.get(`/chat/messages/${encodeURIComponent(conversationId)}`);
    if (data?.success && Array.isArray(data.messages)) {
      const existing = readLocalMessages();
      const map = new Map(existing.map((m) => [m.id, m]));
      let added = false;
      for (const remote of data.messages) {
        if (!map.has(remote.id)) {
          map.set(remote.id, remote);
          added = true;
        }
      }
      if (added) {
        writeLocalMessages(Array.from(map.values()));
      }
      return data.typing || null;
    }
  } catch {
    // Fallback gracefully
  }
  return null;
}

export function sendBookingCreatedMessage(booking, user) {
  const convId = `admin-${user?.id || user?.email || booking.userId || booking.name}`;
  const msg = `🔔 New Booking! ${booking.name} booked ${booking.service} on ${booking.date} at ${booking.timeSlot}, Address: ${booking.address}. Price: ${booking.priceRangePKR}.`;

  appendLocalMessage({
    conversationId: convId,
    senderId: user?.id || booking.userId || 'customer',
    senderEmail: user?.email || booking.userEmail || 'customer@sahulat.com',
    senderName: booking.name,
    senderRole: 'user',
    receiverEmail: 'admin@sahulat.com',
    receiverRole: 'admin',
    participantName: booking.name,
    participantEmail: user?.email || booking.userEmail || '',
    bookingId: booking.id,
    type: 'booking',
    message: msg,
    isRead: false,
  });

  pushLocalActivity({
    type: 'booking',
    actor: booking.name,
    summary: `Booked ${booking.service} (${booking.date} · ${booking.timeSlot})`,
  });

  playNotificationSound();
}

export function sendBookingStatusMessage(booking, nextStatus) {
  if (!booking) return;
  const convId = `admin-${booking.userId || booking.userEmail || booking.name}`;
  const text =
    nextStatus === 'Confirmed'
      ? `✅ Admin Accepted Your Booking! Your ${booking.service} specialist (${booking.providerName}) will arrive on ${booking.date} at ${booking.timeSlot}.`
      : nextStatus === 'Cancelled'
      ? `❌ Your Booking was Rejected (${booking.service}). Please try another provider.`
      : nextStatus === 'Completed'
      ? `🎉 Your ${booking.service} booking with ${booking.providerName} is Completed! Thank you for choosing Sahulat.`
      : `ℹ️ Your booking status for ${booking.service} is now ${nextStatus}.`;

  appendLocalMessage({
    conversationId: convId,
    senderId: 'usr_admin_sahulat',
    senderEmail: 'admin@sahulat.com',
    senderName: 'Sahulat Admin',
    senderRole: 'admin',
    receiverEmail: booking.userEmail || '',
    receiverRole: 'user',
    participantName: booking.name || 'Customer',
    participantEmail: booking.userEmail || '',
    bookingId: booking.id,
    type: 'booking-status',
    message: text,
    isRead: false,
  });

  pushLocalActivity({
    type: 'booking-status',
    actor: 'Sahulat Admin',
    summary: `${nextStatus} booking for ${booking.name} (${booking.service})`,
  });

  playNotificationSound();
}
