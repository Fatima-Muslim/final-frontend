import { useCallback, useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import { readLocalBookings } from './useBookings';

export function useNotifications() {
  const { currentUser } = useAuth();
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);

  const refresh = useCallback(async () => {
    if (!currentUser) {
      setNotifications([]);
      setUnreadCount(0);
      return;
    }

    try {
      const { data } = await api.get('/notifications');
      if (data?.success && Array.isArray(data.notifications) && data.notifications.length > 0) {
        setNotifications(data.notifications);
        setUnreadCount(data.unreadCount);
        return;
      }
    } catch {
      // Fallback cleanly to local booking notifications
    }

    const bookings = readLocalBookings().filter(
      (b) => currentUser.role === 'admin' || b.userEmail === currentUser.email
    );
    const derived = bookings.slice(0, 6).map((b) => ({
      id: `loc_${b.id}`,
      title: `Booking ${b.status}`,
      message: `${b.service} with ${b.providerName} on ${b.date} (${b.timeSlot})`,
      isRead: b.status === 'Completed',
      createdAt: b.createdAt,
    }));
    setNotifications(derived);
    setUnreadCount(derived.filter((d) => !d.isRead).length);
  }, [currentUser]);

  useEffect(() => {
    refresh();
    if (!currentUser) return undefined;
    const id = window.setInterval(() => {
      if (document.visibilityState === 'visible') refresh();
    }, 5000);
    return () => window.clearInterval(id);
  }, [currentUser, refresh]);

  const markAllRead = useCallback(async () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
    setUnreadCount(0);
    try {
      await api.patch('/notifications/read-all');
    } catch {
      // Ignore
    }
  }, []);

  return { notifications, unreadCount, refresh, markAllRead };
}
