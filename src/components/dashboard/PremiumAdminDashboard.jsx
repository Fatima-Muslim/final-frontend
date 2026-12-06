import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Activity,
  BarChart3,
  Briefcase,
  CalendarCheck,
  Check,
  CheckCircle2,
  Clock,
  DollarSign,
  Eye,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageCircle,
  ShieldCheck,
  Users,
  X,
  XCircle,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { SahulatLogo } from '../SahulatLogo';
import { StatusBadge } from '../StatusBadge';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { readLocalBookings, useBookings } from '../../hooks/useBookings';
import { useChatUnread } from '../../hooks/useChatUnread';
import { CHAT_EVENT, readLocalActivity } from '../../services/chatService';
import providersData from '../../data/providers.json';
import catalogServices from '../../data/catalogServices.json';

const PIE_COLORS = ['#A78BFA', '#7C3AED', '#D6B878', '#10B981'];

export function PremiumAdminDashboard() {
  const { currentUser, logout } = useAuth();
  const { bookings, updateBookingStatus, refresh } = useBookings();
  const { unreadChatCount } = useChatUnread();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [usersList, setUsersList] = useState([]);
  const [activityFeed, setActivityFeed] = useState([]);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [inspectBooking, setInspectBooking] = useState(null);

  const loadMeta = () => {
    try {
      const raw = localStorage.getItem('sahulat_users');
      setUsersList(raw ? JSON.parse(raw) : []);
    } catch {
      setUsersList([]);
    }
    setActivityFeed(readLocalActivity());
  };

  useEffect(() => {
    loadMeta();
    window.addEventListener(CHAT_EVENT, loadMeta);
    const id = window.setInterval(() => {
      if (document.visibilityState === 'visible') {
        loadMeta();
        refresh();
      }
    }, 3000);
    return () => {
      window.removeEventListener(CHAT_EVENT, loadMeta);
      window.clearInterval(id);
    };
  }, [refresh]);

  const handleStatusChange = async (id, status) => {
    await updateBookingStatus(id, status);
    refresh();
    loadMeta();
    showToast(`Booking ${status} — instant message sent to customer!`);
  };

  const handleLogout = () => {
    logout();
    showToast('Signed out of Admin Console');
    navigate('/');
  };

  const allBookings = bookings.length > 0 ? bookings : readLocalBookings();
  const pendingCount = allBookings.filter((b) => b.status === 'Pending').length;
  const completedCount = allBookings.filter((b) => b.status === 'Completed').length;
  const cancelledCount = allBookings.filter((b) => b.status === 'Cancelled').length;

  const revenueEstimatePKR = useMemo(() => {
    const base = allBookings
      .filter((b) => b.status !== 'Cancelled')
      .reduce((sum, b) => {
        const match = String(b.priceRangePKR || '').match(/(\d[\d,]*)/);
        const num = match ? Number(match[1].replace(/,/g, '')) : 2500;
        return sum + num;
      }, 0);
    return base;
  }, [allBookings]);

  const dailyChartData = useMemo(() => {
    const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    const counts = days.map((day, idx) => ({
      day,
      bookings: 2 + ((idx * 3 + allBookings.length) % 6),
    }));
    if (allBookings.length > 0) {
      counts[counts.length - 1].bookings += allBookings.length;
    }
    return counts;
  }, [allBookings.length]);

  const categoryChartData = useMemo(() => {
    const counts = {
      'Home Services': 4,
      Health: 3,
      'Bills & Top-ups': 2,
      Education: 2,
    };
    for (const b of allBookings) {
      const cat = b.category || 'Home Services';
      counts[cat] = (counts[cat] || 0) + 1;
    }
    return Object.entries(counts).map(([name, value]) => ({ name, value }));
  }, [allBookings]);

  const analyticsCards = [
    { label: 'Total Users', value: usersList.length, icon: Users, color: 'from-[#A78BFA] to-[#7C3AED]' },
    { label: 'Total Providers', value: providersData.length, icon: Briefcase, color: 'from-indigo-400 to-indigo-600' },
    { label: 'Total Services', value: catalogServices.length, icon: BarChart3, color: 'from-violet-400 to-purple-600' },
    { label: 'Total Bookings', value: allBookings.length, icon: CalendarCheck, color: 'from-[#7C3AED] to-[#4C1D95]' },
    { label: 'Pending', value: pendingCount, icon: Clock, color: 'from-amber-400 to-amber-500' },
    { label: 'Completed', value: completedCount, icon: CheckCircle2, color: 'from-emerald-400 to-emerald-600' },
    { label: 'Cancelled', value: cancelledCount, icon: XCircle, color: 'from-rose-400 to-rose-500' },
    {
      label: 'Revenue (PKR)',
      value: `PKR ${revenueEstimatePKR.toLocaleString()}`,
      icon: DollarSign,
      color: 'from-[#D6B878] to-amber-600',
    },
  ];

  const sidebar = (
    <div className="flex flex-col h-full bg-white">
      <div className="h-16 px-5 border-b border-[#EDE9FE] flex items-center justify-between">
        <Link to="/">
          <SahulatLogo size={32} />
        </Link>
        <button type="button" onClick={() => setDrawerOpen(false)} className="lg:hidden p-1 text-[#4C1D95]">
          <X className="w-5 h-5" />
        </button>
      </div>

      <nav className="flex-1 p-3.5 space-y-1.5">
        <Link
          to="/admin"
          onClick={() => setDrawerOpen(false)}
          className="flex items-center gap-3 px-3.5 py-2.5 rounded-xl bg-gradient-to-r from-[#A78BFA] to-[#7C3AED] text-white font-semibold text-sm shadow-sm"
        >
          <LayoutDashboard className="w-4 h-4" />
          <span>Admin Overview</span>
        </Link>
        <Link
          to="/admin/chat"
          onClick={() => setDrawerOpen(false)}
          className="flex items-center justify-between px-3.5 py-2.5 rounded-xl text-[#4C1D95] hover:bg-[#EDE9FE]/60 font-medium text-sm"
        >
          <span className="flex items-center gap-3">
            <MessageCircle className="w-4 h-4 text-[#7C3AED]" />
            <span>Customer Inbox</span>
          </span>
          {unreadChatCount > 0 && (
            <span className="min-w-[20px] h-5 px-1.5 rounded-full bg-rose-500 text-white text-[10px] font-bold flex items-center justify-center tabular-nums">
              {unreadChatCount}
            </span>
          )}
        </Link>
        <Link
          to="/providers"
          onClick={() => setDrawerOpen(false)}
          className="flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-[#4C1D95] hover:bg-[#EDE9FE]/60 font-medium text-sm"
        >
          <Briefcase className="w-4 h-4 text-[#7C3AED]" />
          <span>Providers Directory</span>
        </Link>
      </nav>

      <div className="p-4 border-t border-[#EDE9FE]">
        <button
          type="button"
          onClick={handleLogout}
          className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-full bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-semibold cursor-pointer"
        >
          <LogOut className="w-4 h-4" />
          <span>Logout</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#FAF9FF] flex">
      <aside className="hidden lg:block w-64 bg-white border-r border-[#EDE9FE] shrink-0 sticky top-0 h-screen">
        {sidebar}
      </aside>

      {drawerOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="fixed inset-0 bg-black/30" onClick={() => setDrawerOpen(false)} />
          <aside className="relative w-64 bg-white h-full z-10 shadow-xl">{sidebar}</aside>
        </div>
      )}

      <div className="flex-1 flex flex-col min-w-0">
        <header className="sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-[#EDE9FE] px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              aria-label="Open menu"
              className="lg:hidden p-2 rounded-xl text-[#4C1D95] hover:bg-[#EDE9FE]"
            >
              <Menu className="w-5 h-5" />
            </button>
            <span className="text-xs font-bold px-3 py-1 rounded-full bg-[#EDE9FE] text-[#4C1D95] inline-flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-[#D6B878]" />
              <span>Sahulat Admin Control Center</span>
            </span>
          </div>

          <div className="flex items-center gap-3">
            <Link
              to="/admin/chat"
              className="relative inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#EDE9FE] hover:bg-[#C4B5FD] text-[#4C1D95] text-xs font-semibold"
            >
              <MessageCircle className="w-4 h-4 text-[#7C3AED]" />
              <span>Chat Inbox</span>
              {unreadChatCount > 0 && (
                <span className="min-w-[18px] h-[18px] px-1 rounded-full bg-rose-500 text-white text-[10px] font-bold flex items-center justify-center tabular-nums">
                  {unreadChatCount}
                </span>
              )}
            </Link>
            <span className="hidden sm:inline text-xs font-semibold text-[#4C1D95]">
              {currentUser?.email}
            </span>
          </div>
        </header>

        <main className="p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto space-y-8">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-[#4C1D95]">Admin Analytics & Operations</h1>
            <p className="text-sm text-slate-600 mt-1">
              Real-time booking dispatch, revenue monitoring, and instant customer chat alerts.
            </p>
          </div>

          {/* 8 ANALYTICS CARDS */}
          <section className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {analyticsCards.map((card) => {
              const Icon = card.icon;
              return (
                <div key={card.label} className="bg-white border border-[#EDE9FE] card-lift p-5 shadow-xs">
                  <div className="flex items-center justify-between mb-2.5">
                    <span className="text-xs font-semibold text-slate-500">{card.label}</span>
                    <span className={`w-8 h-8 rounded-xl bg-gradient-to-br ${card.color} text-white flex items-center justify-center`}>
                      <Icon className="w-4 h-4" />
                    </span>
                  </div>
                  <div className="text-xl sm:text-2xl font-bold text-[#4C1D95] tabular-nums">{card.value}</div>
                </div>
              );
            })}
          </section>

          {/* RECHARTS: BAR CHART + PIE CHART */}
          <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-7 bg-white border border-[#EDE9FE] rounded-2xl p-6 shadow-xs">
              <h2 className="text-base font-bold text-[#4C1D95] mb-4">Bookings Per Day</h2>
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={dailyChartData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#EDE9FE" />
                    <XAxis dataKey="day" tick={{ fill: '#4C1D95', fontSize: 12 }} />
                    <YAxis tick={{ fill: '#4C1D95', fontSize: 12 }} />
                    <Tooltip />
                    <Bar dataKey="bookings" fill="#8B5CF6" radius={[8, 8, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="lg:col-span-5 bg-white border border-[#EDE9FE] rounded-2xl p-6 shadow-xs">
              <h2 className="text-base font-bold text-[#4C1D95] mb-4">Services Distribution</h2>
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={categoryChartData}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      innerRadius={48}
                      outerRadius={82}
                      paddingAngle={4}
                    >
                      {categoryChartData.map((entry, idx) => (
                        <Cell key={entry.name} fill={PIE_COLORS[idx % PIE_COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="flex flex-wrap gap-3 justify-center mt-2">
                {categoryChartData.map((c, idx) => (
                  <span key={c.name} className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#4C1D95]">
                    <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: PIE_COLORS[idx % PIE_COLORS.length] }} />
                    <span>{c.name}</span>
                  </span>
                ))}
              </div>
            </div>
          </section>

          {/* RECENT BOOKINGS TABLE (VIEW / ACCEPT / REJECT) */}
          <section className="bg-white border border-[#EDE9FE] rounded-2xl overflow-hidden shadow-xs">
            <div className="px-6 py-4 border-b border-[#EDE9FE] flex items-center justify-between">
              <h2 className="text-base font-bold text-[#4C1D95] flex items-center gap-2">
                <CalendarCheck className="w-4 h-4 text-[#7C3AED]" />
                <span>Recent Bookings (Accept / Reject Triggers Customer Chat)</span>
              </h2>
            </div>

            {allBookings.length === 0 ? (
              <p className="p-8 text-center text-sm text-slate-500">No bookings recorded yet.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs sm:text-sm">
                  <thead className="bg-[#FAF9FF] text-[#4C1D95] font-semibold">
                    <tr>
                      <th className="px-4 py-3">Customer</th>
                      <th className="px-4 py-3">Service & Provider</th>
                      <th className="px-4 py-3">Schedule</th>
                      <th className="px-4 py-3">Status</th>
                      <th className="px-4 py-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#EDE9FE]">
                    {allBookings.map((b) => (
                      <tr key={b.id} className="hover:bg-[#FAF9FF]">
                        <td className="px-4 py-3">
                          <div className="font-semibold text-[#4C1D95]">{b.name}</div>
                          <div className="text-xs text-slate-500 tabular-nums">{b.phone}</div>
                        </td>
                        <td className="px-4 py-3">
                          <div className="font-medium text-[#4C1D95]">{b.service}</div>
                          <div className="text-xs text-[#7C3AED]">{b.providerName}</div>
                        </td>
                        <td className="px-4 py-3 tabular-nums text-xs">
                          {b.date} · {b.timeSlot}
                        </td>
                        <td className="px-4 py-3">
                          <StatusBadge status={b.status} />
                        </td>
                        <td className="px-4 py-3 text-right">
                          <div className="inline-flex items-center gap-1.5 flex-wrap justify-end">
                            <button
                              type="button"
                              onClick={() => setInspectBooking(b)}
                              title="View booking"
                              className="p-1.5 rounded-full bg-[#EDE9FE] text-[#4C1D95] hover:bg-[#C4B5FD] cursor-pointer"
                            >
                              <Eye className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleStatusChange(b.id, 'Confirmed')}
                              className="px-2.5 py-1 rounded-full bg-emerald-50 hover:bg-emerald-100 text-emerald-700 text-[11px] font-semibold inline-flex items-center gap-1 cursor-pointer"
                            >
                              <Check className="w-3 h-3" />
                              <span>Accept</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => handleStatusChange(b.id, 'Cancelled')}
                              className="px-2.5 py-1 rounded-full bg-rose-50 hover:bg-rose-100 text-rose-700 text-[11px] font-semibold inline-flex items-center gap-1 cursor-pointer"
                            >
                              <X className="w-3 h-3" />
                              <span>Reject</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => handleStatusChange(b.id, 'Completed')}
                              className="px-2.5 py-1 rounded-full bg-[#EDE9FE] hover:bg-[#C4B5FD] text-[#4C1D95] text-[11px] font-semibold cursor-pointer"
                            >
                              Complete
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>

          {/* RECENT USERS TABLE + LIVE ACTIVITY FEED */}
          <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-7 bg-white border border-[#EDE9FE] rounded-2xl overflow-hidden shadow-xs">
              <div className="px-6 py-4 border-b border-[#EDE9FE]">
                <h2 className="text-base font-bold text-[#4C1D95] flex items-center gap-2">
                  <Users className="w-4 h-4 text-[#7C3AED]" />
                  <span>Recent Users</span>
                </h2>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs sm:text-sm">
                  <thead className="bg-[#FAF9FF] text-[#4C1D95] font-semibold">
                    <tr>
                      <th className="px-4 py-3">Name</th>
                      <th className="px-4 py-3">Email</th>
                      <th className="px-4 py-3">Phone</th>
                      <th className="px-4 py-3">Role</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#EDE9FE]">
                    {usersList.map((u) => (
                      <tr key={u.email}>
                        <td className="px-4 py-3 font-semibold text-[#4C1D95]">{u.name}</td>
                        <td className="px-4 py-3 text-slate-600">{u.email}</td>
                        <td className="px-4 py-3 tabular-nums">{u.phone}</td>
                        <td className="px-4 py-3 capitalize font-semibold text-[#7C3AED]">{u.role || 'user'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="lg:col-span-5 bg-white border border-[#EDE9FE] rounded-2xl p-6 shadow-xs">
              <div className="flex items-center justify-between mb-4 pb-3 border-b border-[#EDE9FE]">
                <h2 className="text-base font-bold text-[#4C1D95] flex items-center gap-2">
                  <Activity className="w-4 h-4 text-[#7C3AED]" />
                  <span>Live Activity Feed</span>
                </h2>
                <span className="text-[11px] font-semibold text-emerald-600">Auto-updating</span>
              </div>

              <div className="space-y-3 max-h-72 overflow-y-auto">
                {activityFeed.length === 0 ? (
                  <p className="text-xs text-slate-500 text-center py-6">
                    Bookings and messages will stream here live.
                  </p>
                ) : (
                  activityFeed.slice(0, 12).map((act) => (
                    <div key={act.id} className="p-3 rounded-xl bg-[#FAF9FF] border border-[#EDE9FE] text-xs">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-[#4C1D95]">{act.actor}</span>
                        <span className="text-[10px] text-slate-400 tabular-nums">
                          {new Date(act.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>
                      <p className="text-slate-600 mt-0.5">{act.summary}</p>
                    </div>
                  ))
                )}
              </div>
            </div>
          </section>
        </main>
      </div>

      {inspectBooking && (
        <div className="fixed inset-0 z-50 bg-black/35 flex items-center justify-center p-4">
          <div className="bg-white border border-[#C4B5FD] rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-[#4C1D95]">Customer Booking</h3>
              <button
                type="button"
                onClick={() => setInspectBooking(null)}
                className="p-1 text-slate-500 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="text-xs space-y-2 bg-[#FAF9FF] p-4 rounded-xl border border-[#EDE9FE]">
              <div className="flex justify-between"><span>Customer</span><strong className="text-[#4C1D95]">{inspectBooking.name}</strong></div>
              <div className="flex justify-between"><span>Phone</span><strong>{inspectBooking.phone}</strong></div>
              <div className="flex justify-between"><span>Service</span><strong>{inspectBooking.service}</strong></div>
              <div className="flex justify-between"><span>Provider</span><strong>{inspectBooking.providerName}</strong></div>
              <div className="flex justify-between"><span>Schedule</span><strong>{inspectBooking.date} · {inspectBooking.timeSlot}</strong></div>
              <div className="flex justify-between"><span>Address</span><strong className="text-right max-w-[200px]">{inspectBooking.address}</strong></div>
              {inspectBooking.notes && (
                <div className="flex justify-between"><span>Notes</span><strong className="text-right max-w-[200px]">{inspectBooking.notes}</strong></div>
              )}
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => {
                  handleStatusChange(inspectBooking.id, 'Confirmed');
                  setInspectBooking(null);
                }}
                className="btn-purple-gold px-4 py-2 text-xs font-semibold cursor-pointer"
              >
                Accept & Notify
              </button>
              <button
                type="button"
                onClick={() => setInspectBooking(null)}
                className="px-4 py-2 rounded-full border border-[#EDE9FE] text-xs font-semibold text-[#4C1D95] cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
