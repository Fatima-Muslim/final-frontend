import React from 'react';
import { Link } from 'react-router-dom';
import { CalendarX, Calendar, MapPin } from 'lucide-react';
import { MainLayout } from '../layouts/MainLayout';
import { useBookings } from '../hooks/useBookings';
import { StatusBadge } from '../components/StatusBadge';
import { useToast } from '../context/ToastContext';

export function MyBookings() {
  const { bookings, loading, updateBookingStatus } = useBookings();
  const { showToast } = useToast();

  const handleCancel = async (id) => {
    await updateBookingStatus(id, 'Cancelled');
    showToast('Booking cancelled');
  };

  return (
    <MainLayout>
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-bold text-[#0F2A44]">My Bookings</h1>
            <p className="text-sm text-[#263644] mt-1">
              Track your scheduled home, health, utility, and education appointments.
            </p>
          </div>
          <Link to="/providers" className="btn-sahulat px-5 py-2.5 rounded-full text-xs font-semibold">
            + New Booking
          </Link>
        </div>

        {loading ? (
          <div className="space-y-3">
            {[1, 2, 3].map((n) => (
              <div key={n} className="h-28 rounded-2xl bg-[#F5F9F4] animate-pulse border border-slate-200" />
            ))}
          </div>
        ) : bookings.length === 0 ? (
          <div className="bg-[#F5F9F4] border border-slate-200 rounded-2xl p-12 text-center">
            <CalendarX className="w-10 h-10 text-[#1E7A3E] mx-auto mb-3" />
            <h2 className="text-lg font-bold text-[#0F2A44]">No bookings yet</h2>
            <p className="text-sm text-[#263644] mt-1 mb-5">
              Browse verified Sahulat providers and schedule your first appointment.
            </p>
            <Link to="/providers" className="btn-sahulat px-6 py-2.5 rounded-full text-xs font-semibold">
              Explore Providers
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {bookings.map((b) => (
              <div
                key={b.id}
                className="bg-white border border-slate-200 hover:border-[#1E7A3E] rounded-2xl p-5 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-colors"
              >
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <h2 className="text-base font-bold text-[#0F2A44]">{b.service}</h2>
                    <StatusBadge status={b.status} />
                  </div>
                  <p className="text-xs font-semibold text-[#1E7A3E]">
                    Provider: {b.providerName} · {b.priceRangePKR}
                  </p>
                  <div className="flex flex-wrap items-center gap-4 text-xs text-[#263644] tabular-nums">
                    <span className="inline-flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5 text-[#1D5FA8]" />
                      {b.date} · {b.timeSlot}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-[#1E7A3E]" />
                      {b.address}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  {b.status === 'Pending' && (
                    <button
                      type="button"
                      onClick={() => handleCancel(b.id)}
                      className="px-4 py-2 rounded-full border border-rose-200 bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-semibold cursor-pointer"
                    >
                      Cancel Booking
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </MainLayout>
  );
}
