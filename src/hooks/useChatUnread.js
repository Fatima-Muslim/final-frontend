import { useCallback, useEffect, useRef, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { CHAT_EVENT, getUnreadChatCount, playNotificationSound, readLocalMessages } from '../services/chatService';

export function useChatUnread() {
  const { currentUser } = useAuth();
  const { showToast } = useToast();
  const [unreadChatCount, setUnreadChatCount] = useState(0);
  const lastSeenMsgIdRef = useRef(null);

  const refreshUnread = useCallback(() => {
    if (!currentUser) {
      setUnreadChatCount(0);
      return;
    }

    const count = getUnreadChatCount(currentUser);
    setUnreadChatCount(count);

    // Toast + chime when a brand new incoming message arrives from another party
    const all = readLocalMessages();
    const relevant = all.filter((m) => {
      if (m.senderEmail?.toLowerCase() === currentUser.email?.toLowerCase()) return false;
      if (m.senderRole === 'bot') return false;
      if (currentUser.role === 'admin') {
        return m.conversationId.startsWith('admin-') && m.senderRole !== 'admin';
      }
      return (
        m.conversationId === `admin-${currentUser.id || currentUser.email}` ||
        m.receiverEmail?.toLowerCase() === currentUser.email?.toLowerCase()
      );
    });

    const newest = relevant[relevant.length - 1];
    if (newest) {
      if (lastSeenMsgIdRef.current && lastSeenMsgIdRef.current !== newest.id && !newest.isRead) {
        playNotificationSound();
        showToast(`${newest.senderName}: ${newest.message.slice(0, 60)}`);
      }
      lastSeenMsgIdRef.current = newest.id;
    }
  }, [currentUser, showToast]);

  useEffect(() => {
    refreshUnread();
    window.addEventListener(CHAT_EVENT, refreshUnread);
    window.addEventListener('storage', refreshUnread);

    const timer = window.setInterval(() => {
      if (document.visibilityState === 'visible') {
        refreshUnread();
      }
    }, 3000);

    return () => {
      window.removeEventListener(CHAT_EVENT, refreshUnread);
      window.removeEventListener('storage', refreshUnread);
      window.clearInterval(timer);
    };
  }, [refreshUnread]);

  return { unreadChatCount, refreshUnread };
}
