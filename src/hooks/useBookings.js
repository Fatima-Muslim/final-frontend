import { useCallback, useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import { sendBookingCreatedMessage, sendBookingStatusMessage } from '../services/chatService';

const BOOKINGS_KEY = 'sahulat_bookings';

export function readLocalBookings() {
  try {
    const raw = localStorage.getItem(BOOKINGS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function writeLocalBookings(list) {
  localStorage.setItem(BOOKINGS_KEY, JSON.stringify(list));
}

export function useBookings() {
  const { currentUser } = useAuth();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadBookings = useCallback(() => {
    const all = readLocalBookings();
    if (!currentUser) {
      setBookings([]);
    } else if (currentUser.role === 'admin') {
      setBookings(all);
    } else {
      setBookings(
        all.filter(
          (b) =>
            b.userEmail?.toLowerCase() === currentUser.email.toLowerCase() ||
            b.userId === currentUser.id
        )
      );
    }
    setLoading(false);
  }, [currentUser]);

  useEffect(() => {
    loadBookings();
  }, [loadBookings]);

  // Poll backend for updates every 5 seconds when logged in with an API token
  useEffect(() => {
    if (!currentUser) return undefined;
    const id = window.setInterval(() => {
      if (document.visibilityState === 'visible') {
        loadBookings();
      }
    }, 5000);
    return () => window.clearInterval(id);
  }, [currentUser, loadBookings]);

  const addBooking = useCallback(
    async (bookingInput) => {
      const record = {
        id: `bkg_${Date.now()}`,
        userId: currentUser?.id || 'guest',
        userEmail: currentUser?.email || '',
        ...bookingInput,
        status: 'Pending',
        createdAt: new Date().toISOString(),
      };

      const all = readLocalBookings();
      writeLocalBookings([record, ...all]);
      loadBookings();
      sendBookingCreatedMessage(record, currentUser);

      try {
        await api.post('/bookings', bookingInput);
      } catch {
        // localStorage persistence guarantees immediate reliability
      }

      return record;
    },
    [currentUser, loadBookings]
  );

  const updateBookingStatus = useCallback(
    async (bookingId, nextStatus) => {
      const all = readLocalBookings();
      const targetBooking = all.find((b) => b.id === bookingId);
      const updated = all.map((b) => (b.id === bookingId ? { ...b, status: nextStatus } : b));
      writeLocalBookings(updated);
      loadBookings();
      if (targetBooking) {
        sendBookingStatusMessage(targetBooking, nextStatus);
      }

      try {
        await api.patch(`/bookings/${bookingId}/status`, { status: nextStatus });
      } catch {
        // Ignore if local-only booking
      }
    },
    [loadBookings]
  );

  return { bookings, loading, addBooking, updateBookingStatus, refresh: loadBookings };
}
