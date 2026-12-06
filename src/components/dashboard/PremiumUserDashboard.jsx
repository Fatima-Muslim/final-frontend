import React, { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import gsap from 'gsap';
import {
  ArrowLeft,
  ArrowRight,
  BadgeCheck,
  Bell,
  CalendarCheck,
  CheckCircle2,
  ChevronDown,
  Clock,
  Edit3,
  Globe,
  HeartPulse,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageCircle,
  Search,
  Sparkles,
  Star,
  User as UserIcon,
  Users,
  Wrench,
  X,
  XCircle,
  Zap,
} from 'lucide-react';
import { SahulatLogo } from '../SahulatLogo';
import { StatusBadge } from '../StatusBadge';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
import { useToast } from '../../context/ToastContext';
import { useBookings } from '../../hooks/useBookings';
import { useNotifications } from '../../hooks/useNotifications';
import { useChatUnread } from '../../hooks/useChatUnread';
import providersData from '../../data/providers.json';
import catalogServices from '../../data/catalogServices.json';
import { isValidPakistaniPhone } from '../../utils/validation';

const BANNERS = [
  {
    badge: 'Limited Time Offer',
    title: 'House Cleaning 20% OFF',
    subtitle: 'Hospital-grade deep sanitization & sofa care delivered across Karachi, Lahore & Islamabad.',
    image: catalogServices[0].image,
    fallback: catalogServices[0].fallbackImage,
    link: '/booking/prov-2',
    cta: 'Book Cleaning',
  },
  {
    badge: '24/7 Care at Home',
    title: 'Nurse at Home — 24/7',
    subtitle: 'PNC-verified male & female registered nurses for post-op recovery and elder support.',
    image: catalogServices[4].image,
    fallback: catalogServices[4].fallbackImage,
    link: '/booking/prov-3',
    cta: 'Book Nurse',
  },
  {
    badge: 'Express Dispatch',
    title: 'AC Repair Same Day',
    subtitle: 'Certified split & inverter AC diagnostics, gas refill, and electrical safety audit.',
    image: catalogServices[3].image,
    fallback: catalogServices[3].fallbackImage,
    link: '/booking/prov-1',
    cta: 'Book AC Service',
  },
];

export function PremiumUserDashboard() {
  const { currentUser, logout, updateProfile } = useAuth();
  const { lang, toggleLanguage } = useLanguage();
  const { showToast } = useToast();
  const { bookings, loading: bookingsLoading } = useBookings();
  const { notifications, unreadCount, markAllRead } = useNotifications();
  const { unreadChatCount } = useChatUnread();
  const navigate = useNavigate();

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [avatarOpen, setAvatarOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [bannerIndex, setBannerIndex] = useState(0);
  const [selectedBooking, setSelectedBooking] = useState(null);

  const [editingProfile, setEditingProfile] = useState(false);
  const [editName, setEditName] = useState(currentUser?.name || '');
  const [editPhone, setEditPhone] = useState(currentUser?.phone || '');
  const [profileErr, setProfileErr] = useState('');

  const bannerRef = useRef(null);
  const profileSectionRef = useRef(null);

  useEffect(() => {
    setEditName(currentUser?.name || '');
    setEditPhone(currentUser?.phone || '');
  }, [currentUser]);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setBannerIndex((i) => (i + 1) % BANNERS.length);
    }, 5000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    if (!bannerRef.current) return;
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;
    gsap.fromTo(
      bannerRef.current,
      { opacity: 0.75, y: 6 },
      { opacity: 1, y: 0, duration: 0.45, ease: 'power2.out' }
    );
  }, [bannerIndex]);

  const handleLogout = () => {
    logout();
    showToast('Signed out successfully');
    navigate('/');
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const q = searchTerm.trim();
    navigate(q ? `/providers?search=${encodeURIComponent(q)}` : '/providers');
  };

  const handleProfileSave = (e) => {
    e.preventDefault();
    if (!editName.trim() || editName.trim().length < 2) {
      setProfileErr('Name must be at least 2 characters.');
      return;
    }
    if (!isValidPakistaniPhone(editPhone)) {
      setProfileErr('Enter a valid Pakistani phone number (e.g. 0300-1234567).');
      return;
    }
    setProfileErr('');
    updateProfile({ name: editName, phone: editPhone });
    setEditingProfile(false);
    showToast('Profile updated successfully');
  };

  const totalCount = bookings.length;
  const pendingCount = bookings.filter((b) => b.status === 'Pending').length;
  const completedCount = bookings.filter((b) => b.status === 'Completed').length;
  const cancelledCount = bookings.filter((b) => b.status === 'Cancelled').length;
  const activeBanner = BANNERS[bannerIndex];

  const statsCards = [
    {
      label: 'Total Bookings',
      value: totalCount,
      trend: '+100% synced',
      icon: CalendarCheck,
      gradient: 'from-[#A78BFA] to-[#7C3AED]',
    },
    {
      label: 'Pending',
      value: pendingCount,
      trend: 'Awaiting dispatch',
      icon: Clock,
      gradient: 'from-amber-400 to-amber-500',
    },
    {
      label: 'Completed',
      value: completedCount,
      trend: 'Verified visits',
      icon: CheckCircle2,
      gradient: 'from-emerald-400 to-emerald-600',
    },
    {
      label: 'Cancelled',
      value: cancelledCount,
      trend: 'Closed requests',
      icon: XCircle,
      gradient: 'from-rose-400 to-rose-500',
    },
  ];

  const getServiceThumbnail = (serviceName) => {
    const match = catalogServices.find((c) =>
      serviceName?.toLowerCase().includes(c.title.toLowerCase().split(' ')[0])
    );
    return match || catalogServices[0];
  };

  const sidebarContent = (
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
          to="/dashboard"
          onClick={() => setDrawerOpen(false)}
          className="flex items-center gap-3 px-3.5 py-2.5 rounded-xl bg-gradient-to-r from-[#A78BFA] to-[#7C3AED] text-white font-semibold text-sm shadow-sm"
        >
          <LayoutDashboard className="w-4 h-4" />
          <span>Dashboard</span>
        </Link>
        <Link
          to="/my-bookings"
          onClick={() => setDrawerOpen(false)}
          className="flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-[#4C1D95] hover:bg-[#EDE9FE]/60 font-medium text-sm"
        >
          <CalendarCheck className="w-4 h-4 text-[#7C3AED]" />
          <span>My Bookings</span>
        </Link>
        <Link
          to="/providers"
          onClick={() => setDrawerOpen(false)}
          className="flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-[#4C1D95] hover:bg-[#EDE9FE]/60 font-medium text-sm"
        >
          <Users className="w-4 h-4 text-[#7C3AED]" />
          <span>Providers</span>
        </Link>
        <Link
          to="/chat"
          onClick={() => setDrawerOpen(false)}
          className="flex items-center justify-between px-3.5 py-2.5 rounded-xl text-[#4C1D95] hover:bg-[#EDE9FE]/60 font-medium text-sm"
        >
          <span className="flex items-center gap-3">
            <MessageCircle className="w-4 h-4 text-[#7C3AED]" />
            <span>Live Chat</span>
          </span>
          {unreadChatCount > 0 && (
            <span className="min-w-[20px] h-5 px-1.5 rounded-full bg-rose-500 text-white text-[10px] font-bold flex items-center justify-center tabular-nums">
              {unreadChatCount}
            </span>
          )}
        </Link>
        <button
          type="button"
          onClick={() => {
            setDrawerOpen(false);
            profileSectionRef.current?.scrollIntoView({ behavior: 'smooth' });
          }}
          className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-[#4C1D95] hover:bg-[#EDE9FE]/60 font-medium text-sm cursor-pointer"
        >
          <UserIcon className="w-4 h-4 text-[#7C3AED]" />
          <span>Profile</span>
        </button>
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
    <div className="min-h-screen bg-[#FAF9FF] flex pb-16 lg:pb-0">
      <aside className="hidden lg:block w-64 bg-white border-r border-[#EDE9FE] shrink-0 sticky top-0 h-screen">
        {sidebarContent}
      </aside>

      {drawerOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="fixed inset-0 bg-black/30" onClick={() => setDrawerOpen(false)} />
          <aside className="relative w-64 bg-white h-full z-10 shadow-xl">{sidebarContent}</aside>
        </div>
      )}

      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Navbar */}
        <header className="sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-[#EDE9FE] px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              aria-label="Open menu"
              className="lg:hidden p-2 rounded-xl text-[#4C1D95] hover:bg-[#EDE9FE]"
            >
              <Menu className="w-5 h-5" />
            </button>
            <span className="text-sm sm:text-base font-bold text-[#4C1D95] truncate">
              Sahulat Member Hub
            </span>
          </div>

          <form
            onSubmit={handleSearchSubmit}
            className="hidden md:flex items-center bg-[#FAF9FF] border border-[#EDE9FE] rounded-full px-3.5 py-1.5 w-72"
          >
            <Search className="w-4 h-4 text-[#7C3AED] shrink-0 mr-2" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search cleaning, nurse, plumber..."
              className="bg-transparent text-xs text-[#4C1D95] w-full focus:outline-none"
            />
          </form>

          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={toggleLanguage}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full border border-[#EDE9FE] text-xs font-semibold text-[#4C1D95] hover:border-[#A78BFA] cursor-pointer"
            >
              <Globe className="w-3.5 h-3.5 text-[#7C3AED]" />
              <span>{lang === 'en' ? 'اردو' : 'EN'}</span>
            </button>

            <Link
              to="/chat"
              aria-label="Live Chat"
              className="relative p-2 rounded-full bg-[#FAF9FF] border border-[#EDE9FE] text-[#4C1D95] hover:border-[#A78BFA]"
            >
              <MessageCircle className="w-4 h-4" />
              {unreadChatCount > 0 && (
                <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-rose-500 text-white text-[10px] font-bold flex items-center justify-center tabular-nums">
                  {unreadChatCount}
                </span>
              )}
            </Link>

            <div className="relative">
              <button
                type="button"
                onClick={() => setNotifOpen((o) => !o)}
                aria-label="Notifications"
                className="relative p-2 rounded-full bg-[#FAF9FF] border border-[#EDE9FE] text-[#4C1D95] hover:border-[#A78BFA] cursor-pointer"
              >
                <Bell className="w-4 h-4" />
                {unreadCount > 0 && (
                  <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-[#7C3AED] text-white text-[10px] font-bold flex items-center justify-center tabular-nums">
                    {unreadCount}
                  </span>
                )}
              </button>

              {notifOpen && (
                <div className="absolute right-0 mt-2 w-80 bg-white border border-[#EDE9FE] rounded-2xl shadow-xl z-50 overflow-hidden">
                  <div className="px-4 py-3 border-b border-[#EDE9FE] flex items-center justify-between">
                    <span className="text-xs font-bold text-[#4C1D95]">Notifications ({unreadCount})</span>
                    {unreadCount > 0 && (
                      <button
                        type="button"
                        onClick={markAllRead}
                        className="text-xs text-[#7C3AED] font-semibold hover:underline cursor-pointer"
                      >
                        Mark all read
                      </button>
                    )}
                  </div>
                  <div className="max-h-64 overflow-y-auto divide-y divide-[#EDE9FE]/60">
                    {notifications.length === 0 ? (
                      <p className="p-4 text-xs text-slate-500 text-center">No notifications yet.</p>
                    ) : (
                      notifications.map((n) => (
                        <div key={n.id} className={`p-3 text-xs ${n.isRead ? 'bg-white' : 'bg-[#FAF9FF]'}`}>
                          <div className="font-semibold text-[#4C1D95]">{n.title}</div>
                          <p className="text-slate-600 mt-0.5">{n.message}</p>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Avatar Dropdown */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setAvatarOpen((o) => !o)}
                className="flex items-center gap-1.5 pl-1 pr-2 py-1 rounded-full bg-[#EDE9FE] text-[#4C1D95] cursor-pointer"
              >
                <span className="w-7 h-7 rounded-full bg-gradient-to-br from-[#A78BFA] to-[#7C3AED] text-white font-bold text-xs flex items-center justify-center">
                  {currentUser?.name?.charAt(0).toUpperCase()}
                </span>
                <ChevronDown className="w-3.5 h-3.5" />
              </button>
              {avatarOpen && (
                <div className="absolute right-0 mt-2 w-48 bg-white border border-[#EDE9FE] rounded-2xl shadow-lg py-1.5 z-50 text-xs">
                  <div className="px-3.5 py-2 border-b border-[#EDE9FE]">
                    <div className="font-bold text-[#4C1D95] truncate">{currentUser?.name}</div>
                    <div className="text-slate-500 truncate">{currentUser?.email}</div>
                  </div>
                  <Link
                    to="/my-bookings"
                    onClick={() => setAvatarOpen(false)}
                    className="block px-3.5 py-2 text-[#4C1D95] hover:bg-[#FAF9FF]"
                  >
                    My Bookings
                  </Link>
                  <Link
                    to="/chat"
                    onClick={() => setAvatarOpen(false)}
                    className="block px-3.5 py-2 text-[#4C1D95] hover:bg-[#FAF9FF]"
                  >
                    Messages
                  </Link>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="w-full text-left px-3.5 py-2 text-rose-600 hover:bg-rose-50 cursor-pointer"
                  >
                    Logout
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        <main className="p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto space-y-8">
          {/* TOP GRADIENT PURPLE WELCOME CARD */}
          <section className="rounded-3xl bg-gradient-to-r from-[#A78BFA] via-[#8B5CF6] to-[#7C3AED] p-6 sm:p-8 text-white shadow-lg relative overflow-hidden">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center relative z-10">
              <div className="lg:col-span-7 space-y-4">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 text-[#D6B878] text-xs font-bold">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Ghar Ki Har Sahulat, Ab Ek Click Par</span>
                </span>
                <h1 className="text-2xl sm:text-3xl font-bold text-white">
                  Hello, {currentUser?.name} 👋
                </h1>
                <p className="text-sm text-white/90 max-w-lg">
                  What service do you need today? Book verified cleaning, plumbing, nursing, or AC experts in under 60 seconds.
                </p>

                <form
                  onSubmit={handleSearchSubmit}
                  className="flex flex-col sm:flex-row gap-2 bg-white p-1.5 rounded-full max-w-lg shadow-sm"
                >
                  <div className="flex items-center gap-2 px-3 flex-1">
                    <Search className="w-4 h-4 text-[#7C3AED]" />
                    <input
                      type="text"
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      placeholder="What service do you need today?"
                      className="w-full text-xs sm:text-sm text-[#4C1D95] focus:outline-none py-1.5"
                    />
                  </div>
                  <button
                    type="submit"
                    className="btn-purple-gold px-5 py-2 text-xs font-semibold cursor-pointer whitespace-nowrap"
                  >
                    Book Now
                  </button>
                </form>

                <div className="flex flex-wrap gap-3 pt-1">
                  <Link
                    to="/booking/prov-2"
                    className="px-5 py-2 rounded-full bg-white text-[#4C1D95] hover:bg-[#EDE9FE] text-xs font-bold transition-colors"
                  >
                    Book Now
                  </Link>
                  <Link
                    to="/providers"
                    className="px-5 py-2 rounded-full border border-white/40 text-white hover:bg-white/15 text-xs font-semibold transition-colors"
                  >
                    View Providers
                  </Link>
                </div>
              </div>

              <div className="lg:col-span-5 hidden sm:block">
                <div className="rounded-2xl overflow-hidden border-2 border-white/25 shadow-xl h-56 bg-white/10">
                  <img
                    src="/images/hero-home.jpg"
                    alt="Sahulat Home & Health Services"
                    className="w-full h-full object-cover"
                  />
                </div>
              </div>
            </div>
          </section>

          {/* 4 STATS CARDS */}
          <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {statsCards.map((card) => {
              const Icon = card.icon;
              return (
                <div
                  key={card.label}
                  className="bg-white border border-[#EDE9FE] card-lift p-5 shadow-xs"
                >
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-xs font-semibold text-slate-600">{card.label}</span>
                    <span
                      className={`w-9 h-9 rounded-xl bg-gradient-to-br ${card.gradient} text-white flex items-center justify-center`}
                    >
                      <Icon className="w-4 h-4" />
                    </span>
                  </div>
                  <div className="text-2xl sm:text-3xl font-bold text-[#4C1D95] tabular-nums">
                    {card.value}
                  </div>
                  <div className="text-[11px] font-semibold text-[#7C3AED] mt-1">{card.trend}</div>
                </div>
              );
            })}
          </section>

          {/* AUTO-SLIDING 3-BANNER HERO CAROUSEL */}
          <section ref={bannerRef} className="relative rounded-2xl overflow-hidden border border-[#EDE9FE] shadow-sm bg-white h-60 sm:h-72">
            <img
              src={activeBanner.image}
              alt={activeBanner.title}
              referrerPolicy="no-referrer"
              onError={(e) => {
                e.currentTarget.onerror = null;
                e.currentTarget.src = activeBanner.fallback;
              }}
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-[#4C1D95]/90 via-[#4C1D95]/60 to-transparent flex flex-col justify-center p-6 sm:p-10 text-white">
              <span className="inline-block w-fit px-3 py-1 rounded-full bg-[#D6B878] text-[#4C1D95] text-[11px] font-bold mb-2">
                {activeBanner.badge}
              </span>
              <h2 className="text-2xl sm:text-3xl font-bold text-white max-w-md">{activeBanner.title}</h2>
              <p className="text-xs sm:text-sm text-white/90 mt-2 max-w-md">{activeBanner.subtitle}</p>
              <div className="mt-5">
                <Link to={activeBanner.link} className="btn-purple-gold px-6 py-2.5 text-xs font-semibold inline-block">
                  {activeBanner.cta}
                </Link>
              </div>
            </div>

            <div className="absolute bottom-4 right-5 flex items-center gap-2">
              <button
                type="button"
                onClick={() => setBannerIndex((i) => (i - 1 + BANNERS.length) % BANNERS.length)}
                aria-label="Previous slide"
                className="p-1.5 rounded-full bg-white/25 hover:bg-white/40 text-white cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
              </button>
              {BANNERS.map((b, idx) => (
                <button
                  key={b.title}
                  type="button"
                  onClick={() => setBannerIndex(idx)}
                  aria-label={`Slide ${idx + 1}`}
                  className={`h-2 rounded-full transition-all cursor-pointer ${
                    idx === bannerIndex ? 'w-6 bg-[#D6B878]' : 'w-2 bg-white/60'
                  }`}
                />
              ))}
              <button
                type="button"
                onClick={() => setBannerIndex((i) => (i + 1) % BANNERS.length)}
                aria-label="Next slide"
                className="p-1.5 rounded-full bg-white/25 hover:bg-white/40 text-white cursor-pointer"
              >
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </section>

          {/* QUICK ACTIONS ROW */}
          <section>
            <h2 className="text-base font-bold text-[#4C1D95] mb-3">Quick Actions</h2>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <Link
                to="/booking/prov-2"
                className="bg-white border border-[#EDE9FE] hover:border-[#A78BFA] card-lift p-4 flex items-center gap-3"
              >
                <span className="w-10 h-10 rounded-full bg-[#EDE9FE] text-[#7C3AED] flex items-center justify-center shrink-0">
                  <Sparkles className="w-5 h-5" />
                </span>
                <span className="text-xs sm:text-sm font-bold text-[#4C1D95]">Cleaning</span>
              </Link>
              <Link
                to="/booking/prov-5"
                className="bg-white border border-[#EDE9FE] hover:border-[#A78BFA] card-lift p-4 flex items-center gap-3"
              >
                <span className="w-10 h-10 rounded-full bg-[#EDE9FE] text-[#7C3AED] flex items-center justify-center shrink-0">
                  <Wrench className="w-5 h-5" />
                </span>
                <span className="text-xs sm:text-sm font-bold text-[#4C1D95]">Plumber</span>
              </Link>
              <Link
                to="/booking/prov-1"
                className="bg-white border border-[#EDE9FE] hover:border-[#A78BFA] card-lift p-4 flex items-center gap-3"
              >
                <span className="w-10 h-10 rounded-full bg-[#EDE9FE] text-[#7C3AED] flex items-center justify-center shrink-0">
                  <Zap className="w-5 h-5" />
                </span>
                <span className="text-xs sm:text-sm font-bold text-[#4C1D95]">Electrician</span>
              </Link>
              <Link
                to="/booking/prov-3"
                className="bg-white border border-[#EDE9FE] hover:border-[#A78BFA] card-lift p-4 flex items-center gap-3"
              >
                <span className="w-10 h-10 rounded-full bg-[#EDE9FE] text-[#7C3AED] flex items-center justify-center shrink-0">
                  <HeartPulse className="w-5 h-5" />
                </span>
                <span className="text-xs sm:text-sm font-bold text-[#4C1D95]">Nurse</span>
              </Link>
            </div>
          </section>

          {/* HORIZONTAL CATEGORY SLIDER (12 UNIQUE SERVICE IMAGES) */}
          <section>
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-base font-bold text-[#4C1D95]">Explore 12 Signature Services</h2>
              <Link to="/providers" className="text-xs font-semibold text-[#7C3AED] hover:underline">
                See all →
              </Link>
            </div>
            <div className="flex gap-4 overflow-x-auto no-scrollbar pb-2">
              {catalogServices.map((svc) => (
                <Link
                  key={svc.id}
                  to={`/booking/${svc.providerId}`}
                  className="min-w-[215px] bg-white border border-[#EDE9FE] hover:border-[#A78BFA] card-lift overflow-hidden shrink-0"
                >
                  <div className="h-32 bg-[#EDE9FE] relative">
                    <img
                      src={svc.image}
                      alt={svc.title}
                      loading="lazy"
                      referrerPolicy="no-referrer"
                      onError={(e) => {
                        e.currentTarget.onerror = null;
                        e.currentTarget.src = svc.fallbackImage;
                      }}
                      className="w-full h-full object-cover"
                    />
                    <span className="absolute top-2 left-2 px-2.5 py-0.5 rounded-full bg-white/95 text-[#4C1D95] text-[10px] font-bold">
                      {svc.badge}
                    </span>
                  </div>
                  <div className="p-3.5">
                    <div className="text-sm font-bold text-[#4C1D95]">{svc.title}</div>
                    <div className="text-[11px] text-[#7C3AED] font-semibold mt-0.5">{svc.pricePKR}</div>
                  </div>
                </Link>
              ))}
            </div>
          </section>

          {/* TOP PROVIDERS SLIDER */}
          <section>
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-base font-bold text-[#4C1D95]">Top Verified Providers</h2>
              <Link to="/providers" className="text-xs font-semibold text-[#7C3AED] hover:underline">
                All Providers →
              </Link>
            </div>
            <div className="flex gap-4 overflow-x-auto no-scrollbar pb-2">
              {providersData.slice(0, 6).map((p) => (
                <div
                  key={p.id}
                  className="min-w-[260px] bg-white border border-[#EDE9FE] card-lift p-4 shrink-0 flex flex-col justify-between"
                >
                  <div className="flex items-center gap-3 mb-3">
                    <img src={p.image} alt={p.name} className="w-12 h-12 rounded-xl object-cover shrink-0" />
                    <div className="min-w-0">
                      <div className="text-sm font-bold text-[#4C1D95] truncate flex items-center gap-1">
                        <span className="truncate">{p.name}</span>
                        {p.verified && <BadgeCheck className="w-4 h-4 text-[#7C3AED] shrink-0" />}
                      </div>
                      <div className="text-xs text-slate-600 truncate">{p.service}</div>
                      <div className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#4C1D95] tabular-nums mt-0.5">
                        <Star className="w-3 h-3 fill-[#D6B878] text-[#D6B878]" />
                        <span>{p.rating.toFixed(1)}</span>
                      </div>
                    </div>
                  </div>
                  <Link
                    to={`/booking/${p.id}`}
                    className="btn-purple-gold w-full py-2 text-center text-xs font-semibold"
                  >
                    Book Now
                  </Link>
                </div>
              ))}
            </div>
          </section>

          {/* RECENT BOOKINGS (3 CARDS WITH SERVICE IMAGE) + EDITABLE PROFILE CARD */}
          <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-7 bg-white border border-[#EDE9FE] rounded-2xl p-6 shadow-xs">
              <div className="flex items-center justify-between mb-4 pb-3 border-b border-[#EDE9FE]">
                <h2 className="text-base font-bold text-[#4C1D95]">Recent Bookings</h2>
                <Link to="/my-bookings" className="text-xs font-semibold text-[#7C3AED] hover:underline">
                  View All
                </Link>
              </div>

              {bookingsLoading ? (
                <div className="space-y-3">
                  <div className="h-16 rounded-xl bg-[#FAF9FF] animate-pulse" />
                  <div className="h-16 rounded-xl bg-[#FAF9FF] animate-pulse" />
                </div>
              ) : bookings.length === 0 ? (
                <div className="py-8 text-center">
                  <p className="text-sm text-slate-600 mb-4">You have not made any bookings yet.</p>
                  <Link to="/providers" className="btn-purple-gold px-5 py-2 text-xs font-semibold inline-block">
                    Book Your First Service
                  </Link>
                </div>
              ) : (
                <div className="space-y-3">
                  {bookings.slice(0, 3).map((b) => {
                    const thumb = getServiceThumbnail(b.service);
                    return (
                      <div
                        key={b.id}
                        className="p-3 rounded-2xl border border-[#EDE9FE] bg-[#FAF9FF] flex flex-wrap items-center justify-between gap-3"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <img
                            src={thumb.image}
                            alt={b.service}
                            referrerPolicy="no-referrer"
                            onError={(e) => {
                              e.currentTarget.onerror = null;
                              e.currentTarget.src = thumb.fallbackImage;
                            }}
                            className="w-12 h-12 rounded-xl object-cover shrink-0"
                          />
                          <div className="min-w-0">
                            <div className="text-sm font-bold text-[#4C1D95] truncate">{b.service}</div>
                            <div className="text-xs text-slate-600 tabular-nums truncate">
                              {b.providerName} · {b.date} · {b.timeSlot}
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center gap-2">
                          <StatusBadge status={b.status} />
                          <button
                            type="button"
                            onClick={() => setSelectedBooking(b)}
                            className="px-3 py-1 rounded-full border border-[#C4B5FD] text-[11px] font-semibold text-[#4C1D95] hover:bg-[#EDE9FE] cursor-pointer"
                          >
                            View Details
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            <div ref={profileSectionRef} className="lg:col-span-5 bg-white border border-[#EDE9FE] rounded-2xl p-6 shadow-xs">
              <div className="flex items-center justify-between mb-4 pb-3 border-b border-[#EDE9FE]">
                <h2 className="text-base font-bold text-[#4C1D95]">My Profile</h2>
                {!editingProfile && (
                  <button
                    type="button"
                    onClick={() => setEditingProfile(true)}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#7C3AED] hover:underline cursor-pointer"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                    <span>Edit Profile</span>
                  </button>
                )}
              </div>

              {editingProfile ? (
                <form onSubmit={handleProfileSave} className="space-y-3">
                  {profileErr && <p className="text-xs text-rose-600">{profileErr}</p>}
                  <div>
                    <label className="block text-xs font-semibold text-[#4C1D95] mb-1">Full Name</label>
                    <input
                      type="text"
                      value={editName}
                      onChange={(e) => setEditName(e.target.value)}
                      className="w-full px-3 py-2 text-sm rounded-xl border border-[#EDE9FE] focus:outline-none focus:border-[#A78BFA]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#4C1D95] mb-1">Phone</label>
                    <input
                      type="tel"
                      value={editPhone}
                      onChange={(e) => setEditPhone(e.target.value)}
                      className="w-full px-3 py-2 text-sm rounded-xl border border-[#EDE9FE] focus:outline-none focus:border-[#A78BFA] tabular-nums"
                    />
                  </div>
                  <div className="flex items-center gap-2 pt-1">
                    <button type="submit" className="btn-purple-gold px-4 py-2 text-xs font-semibold cursor-pointer">
                      Save Profile
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditingProfile(false)}
                      className="px-4 py-2 rounded-full border border-[#EDE9FE] text-xs font-semibold text-[#4C1D95] cursor-pointer"
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              ) : (
                <div className="space-y-3 text-sm">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-full bg-gradient-to-br from-[#A78BFA] to-[#7C3AED] text-white font-bold text-lg flex items-center justify-center">
                      {currentUser?.name?.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <div className="font-bold text-[#4C1D95]">{currentUser?.name}</div>
                      <div className="text-xs text-slate-500">{currentUser?.email}</div>
                    </div>
                  </div>
                  <div className="pt-3 border-t border-[#EDE9FE] text-xs text-slate-600 space-y-1.5">
                    <div className="flex justify-between">
                      <span className="text-slate-500">Phone</span>
                      <span className="font-semibold tabular-nums text-[#4C1D95]">{currentUser?.phone}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-500">Account Role</span>
                      <span className="font-semibold capitalize text-[#7C3AED]">{currentUser?.role}</span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </section>
        </main>
      </div>

      {/* Booking Detail Modal */}
      {selectedBooking && (
        <div className="fixed inset-0 z-50 bg-black/35 flex items-center justify-center p-4">
          <div className="bg-white border border-[#C4B5FD] rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-[#4C1D95]">Booking Details</h3>
              <button
                type="button"
                onClick={() => setSelectedBooking(null)}
                className="p-1 text-slate-500 hover:text-[#4C1D95] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="text-xs space-y-2 bg-[#FAF9FF] p-4 rounded-xl border border-[#EDE9FE]">
              <div className="flex justify-between"><span>Service</span><strong className="text-[#4C1D95]">{selectedBooking.service}</strong></div>
              <div className="flex justify-between"><span>Provider</span><strong>{selectedBooking.providerName}</strong></div>
              <div className="flex justify-between"><span>Schedule</span><strong>{selectedBooking.date} · {selectedBooking.timeSlot}</strong></div>
              <div className="flex justify-between"><span>Address</span><strong className="text-right max-w-[200px]">{selectedBooking.address}</strong></div>
              <div className="flex justify-between"><span>Price</span><strong>{selectedBooking.priceRangePKR}</strong></div>
              <div className="flex justify-between items-center"><span>Status</span><StatusBadge status={selectedBooking.status} /></div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <Link to="/chat" className="btn-purple-gold px-4 py-2 text-xs font-semibold">
                Message Admin
              </Link>
              <button
                type="button"
                onClick={() => setSelectedBooking(null)}
                className="px-4 py-2 rounded-full border border-[#EDE9FE] text-xs font-semibold text-[#4C1D95] cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Mobile Bottom Navigation */}
      <nav className="lg:hidden fixed bottom-0 inset-x-0 bg-white border-t border-[#EDE9FE] flex items-center justify-around py-2 z-40">
        <Link to="/dashboard" className="flex flex-col items-center text-[11px] font-semibold text-[#7C3AED]">
          <LayoutDashboard className="w-4 h-4 mb-0.5" />
          <span>Dashboard</span>
        </Link>
        <Link to="/my-bookings" className="flex flex-col items-center text-[11px] font-medium text-[#4C1D95]">
          <CalendarCheck className="w-4 h-4 mb-0.5" />
          <span>Bookings</span>
        </Link>
        <Link to="/chat" className="relative flex flex-col items-center text-[11px] font-medium text-[#4C1D95]">
          <MessageCircle className="w-4 h-4 mb-0.5" />
          <span>Chat</span>
          {unreadChatCount > 0 && (
            <span className="absolute -top-1 right-0 w-2 h-2 rounded-full bg-rose-500" />
          )}
        </Link>
        <button type="button" onClick={handleLogout} className="flex flex-col items-center text-[11px] font-medium text-rose-700">
          <LogOut className="w-4 h-4 mb-0.5" />
          <span>Logout</span>
        </button>
      </nav>
    </div>
  );
}
