import React, { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, CheckCircle2 } from 'lucide-react';
import { MainLayout } from '../layouts/MainLayout';
import providersData from '../data/providers.json';
import { useAuth } from '../context/AuthContext';
import { useBookings } from '../hooks/useBookings';
import { useToast } from '../context/ToastContext';
import { isNotPastDate, isValidPakistaniPhone } from '../utils/validation';

const TIME_SLOTS = ['09:00 AM', '11:30 AM', '02:00 PM', '04:30 PM', '07:00 PM'];

export function BookingForm() {
  const { id } = useParams();
  const { currentUser } = useAuth();
  const { addBooking } = useBookings();
  const { showToast } = useToast();

  const provider = providersData.find((p) => p.id === id) || providersData[0];

  const [name, setName] = useState(currentUser?.name || '');
  const [phone, setPhone] = useState(currentUser?.phone || '');
  const [address, setAddress] = useState('');
  const [date, setDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [timeSlot, setTimeSlot] = useState(TIME_SLOTS[0]);
  const [notes, setNotes] = useState('');

  const [errors, setErrors] = useState({});
  const [confirmed, setConfirmed] = useState(null);

  const validate = () => {
    const next = {};
    if (!name.trim() || name.trim().length < 2) next.name = 'Full name is required.';
    if (!isValidPakistaniPhone(phone)) {
      next.phone = 'Enter a valid Pakistani phone number (e.g. 0300-1234567).';
    }
    if (!address.trim() || address.trim().length < 6) {
      next.address = 'Please enter a complete home address.';
    }
    if (!isNotPastDate(date)) {
      next.date = 'Booking date cannot be in the past.';
    }
    if (!timeSlot) {
      next.timeSlot = 'Please select a time slot.';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    const saved = await addBooking({
      providerId: provider.id,
      providerName: provider.name,
      service: provider.service,
      category: provider.category,
      priceRangePKR: provider.priceRangePKR,
      name: name.trim(),
      phone: phone.trim(),
      address: address.trim(),
      date,
      timeSlot,
      notes: notes.trim(),
    });

    setConfirmed(saved);
    showToast('Booking Confirmed!');
  };

  return (
    <MainLayout>
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <Link to={`/provider/${provider.id}`} className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#1E7A3E] hover:underline mb-6">
          <ArrowLeft className="w-4 h-4" />
          <span>Back to {provider.name}</span>
        </Link>

        {confirmed ? (
          <div className="bg-white border border-slate-200 rounded-2xl p-8 text-center shadow-sm">
            <div className="w-14 h-14 rounded-full bg-[#F5F9F4] text-[#1E7A3E] flex items-center justify-center mx-auto mb-4">
              <CheckCircle2 className="w-8 h-8" />
            </div>
            <h1 className="text-2xl font-bold text-[#0F2A44]">Booking Confirmed</h1>
            <p className="text-sm text-[#263644] mt-1">
              Your request has been saved and scheduled with {confirmed.providerName}.
            </p>

            <div className="mt-6 bg-[#F5F9F4] border border-slate-200 rounded-xl p-5 text-left max-w-md mx-auto space-y-2 text-xs text-[#263644]">
              <div className="flex justify-between"><span>Provider</span><strong className="text-[#0F2A44]">{confirmed.providerName}</strong></div>
              <div className="flex justify-between"><span>Service</span><strong>{confirmed.service}</strong></div>
              <div className="flex justify-between"><span>Customer</span><strong>{confirmed.name}</strong></div>
              <div className="flex justify-between"><span>Phone</span><strong className="tabular-nums">{confirmed.phone}</strong></div>
              <div className="flex justify-between"><span>Date & Slot</span><strong className="tabular-nums">{confirmed.date} · {confirmed.timeSlot}</strong></div>
              <div className="flex justify-between"><span>Address</span><strong className="text-right max-w-[200px]">{confirmed.address}</strong></div>
              <div className="flex justify-between"><span>Status</span><strong className="text-amber-700">{confirmed.status}</strong></div>
            </div>

            <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
              <Link to="/my-bookings" className="btn-sahulat px-6 py-2.5 rounded-full text-xs font-semibold">
                View My Bookings
              </Link>
              <Link to="/providers" className="px-5 py-2.5 rounded-full border border-slate-200 text-xs font-semibold text-[#0F2A44] hover:border-[#1E7A3E]">
                Browse More Providers
              </Link>
            </div>
          </div>
        ) : (
          <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-sm">
            <div className="pb-5 mb-6 border-b border-slate-100 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h1 className="text-2xl font-bold text-[#0F2A44]">Book {provider.service}</h1>
                <p className="text-xs text-[#263644] mt-0.5">
                  Provider: <strong>{provider.name}</strong> · {provider.priceRangePKR}
                </p>
              </div>
              <span className="text-xs font-semibold text-[#1D5FA8]">{provider.category}</span>
            </div>

            <form onSubmit={handleSubmit} noValidate className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="bk-name" className="block text-xs font-semibold text-[#0F2A44] mb-1">Full Name</label>
                  <input
                    id="bk-name"
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Your full name"
                    className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-200 focus:outline-none focus:border-[#1E7A3E]"
                  />
                  {errors.name && <p className="text-xs text-rose-600 mt-1">{errors.name}</p>}
                </div>

                <div>
                  <label htmlFor="bk-phone" className="block text-xs font-semibold text-[#0F2A44] mb-1">
                    Phone (03xx-xxxxxxx)
                  </label>
                  <input
                    id="bk-phone"
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="0300-1234567"
                    className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-200 focus:outline-none focus:border-[#1E7A3E] tabular-nums"
                  />
                  {errors.phone && <p className="text-xs text-rose-600 mt-1">{errors.phone}</p>}
                </div>
              </div>

              <div>
                <label htmlFor="bk-address" className="block text-xs font-semibold text-[#0F2A44] mb-1">Home Address</label>
                <input
                  id="bk-address"
                  type="text"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="House #, Street, Sector / Block, City"
                  className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-200 focus:outline-none focus:border-[#1E7A3E]"
                />
                {errors.address && <p className="text-xs text-rose-600 mt-1">{errors.address}</p>}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="bk-date" className="block text-xs font-semibold text-[#0F2A44] mb-1">Preferred Date</label>
                  <input
                    id="bk-date"
                    type="date"
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-200 focus:outline-none focus:border-[#1E7A3E] tabular-nums"
                  />
                  {errors.date && <p className="text-xs text-rose-600 mt-1">{errors.date}</p>}
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#0F2A44] mb-1">Time Slot</label>
                  <div className="flex flex-wrap gap-1.5">
                    {TIME_SLOTS.map((slot) => (
                      <button
                        key={slot}
                        type="button"
                        onClick={() => setTimeSlot(slot)}
                        className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition-colors cursor-pointer tabular-nums ${
                          timeSlot === slot
                            ? 'bg-[#1E7A3E] border-[#1E7A3E] text-white'
                            : 'bg-[#F5F9F4] border-slate-200 text-[#0F2A44] hover:border-[#1E7A3E]'
                        }`}
                      >
                        {slot}
                      </button>
                    ))}
                  </div>
                  {errors.timeSlot && <p className="text-xs text-rose-600 mt-1">{errors.timeSlot}</p>}
                </div>
              </div>

              <div>
                <label htmlFor="bk-notes" className="block text-xs font-semibold text-[#0F2A44] mb-1">
                  Additional Notes (Optional)
                </label>
                <textarea
                  id="bk-notes"
                  rows={3}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Share gate access or specific repair instructions..."
                  className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-200 focus:outline-none focus:border-[#1E7A3E]"
                />
              </div>

              <button type="submit" className="btn-sahulat w-full py-3 rounded-full text-sm font-semibold cursor-pointer">
                Confirm Booking
              </button>
            </form>
          </div>
        )}
      </div>
    </MainLayout>
  );
}
