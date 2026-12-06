import React, { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { Globe, LogOut, Menu, MessageCircle, X } from 'lucide-react';
import { SahulatLogo } from './SahulatLogo';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { useToast } from '../context/ToastContext';
import { useChatUnread } from '../hooks/useChatUnread';

export function Navbar() {
  const { currentUser, logout } = useAuth();
  const { lang, toggleLanguage, t } = useLanguage();
  const { showToast } = useToast();
  const { unreadChatCount } = useChatUnread();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = () => {
    logout();
    showToast('Signed out successfully');
    setMobileOpen(false);
    navigate('/');
  };

  const linkClass = ({ isActive }) =>
    `text-sm font-medium whitespace-nowrap shrink-0 transition-colors pb-0.5 border-b-2 ${
      isActive
        ? 'text-[#1E7A3E] border-[#1E7A3E]'
        : 'text-[#263644] border-transparent hover:text-[#1E7A3E]'
    }`;

  const dashboardPath = currentUser?.role === 'admin' ? '/admin' : '/dashboard';

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-slate-200/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-6">
        <Link to="/" className="shrink-0">
          <SahulatLogo size={34} />
        </Link>

        <nav className="hidden md:flex items-center gap-6" aria-label="Primary Navigation">
          <NavLink to="/" end className={linkClass}>
            Home
          </NavLink>
          <NavLink to="/providers" className={linkClass}>
            {t.providers}
          </NavLink>
          <NavLink to="/my-bookings" className={linkClass}>
            {t.myBookings}
          </NavLink>
        </nav>

        <div className="hidden md:flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={toggleLanguage}
            aria-label="Toggle English or Urdu language"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-slate-200 text-xs font-semibold text-[#0F2A44] hover:border-[#1E7A3E] transition-colors cursor-pointer whitespace-nowrap"
          >
            <Globe className="w-3.5 h-3.5 text-[#1D5FA8]" />
            <span>{lang === 'en' ? 'اردو' : 'EN'}</span>
          </button>

          {!currentUser ? (
            <>
              <Link
                to="/login"
                className="px-4 py-2 rounded-full border border-[#1E7A3E] text-[#1E7A3E] hover:bg-[#F5F9F4] text-xs font-semibold transition-colors whitespace-nowrap"
              >
                {t.signIn}
              </Link>
              <Link
                to="/signup"
                className="btn-sahulat px-4 py-2 rounded-full text-xs font-semibold whitespace-nowrap"
              >
                {t.signUp}
              </Link>
            </>
          ) : (
            <div className="flex items-center gap-2.5">
              <Link
                to={currentUser.role === 'admin' ? '/admin/chat' : '/chat'}
                aria-label="Open Chat"
                className="relative p-2 rounded-full bg-[#FAF9FF] border border-[#EDE9FE] text-[#4C1D95] hover:border-[#A78BFA]"
              >
                <MessageCircle className="w-4 h-4" />
                {unreadChatCount > 0 && (
                  <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-rose-500 text-white text-[10px] font-bold flex items-center justify-center tabular-nums">
                    {unreadChatCount}
                  </span>
                )}
              </Link>
              <Link
                to={dashboardPath}
                className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#F5F9F4] border border-[#1E7A3E]/25 text-[#0F2A44] hover:border-[#1E7A3E] text-xs font-semibold whitespace-nowrap"
              >
                <span className="w-6 h-6 rounded-full bg-[#1E7A3E] text-white flex items-center justify-center text-[11px] font-bold">
                  {currentUser.name?.charAt(0).toUpperCase()}
                </span>
                <span>{currentUser.role === 'admin' ? 'Admin' : t.dashboard}</span>
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex items-center gap-1 px-3 py-2 rounded-full border border-rose-200 text-rose-700 hover:bg-rose-50 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>{t.logout}</span>
              </button>
            </div>
          )}
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen((o) => !o)}
          aria-label="Toggle Menu"
          className="md:hidden p-2 rounded-xl text-[#0F2A44] hover:bg-[#F5F9F4]"
        >
          {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {mobileOpen && (
        <div className="md:hidden bg-white border-b border-slate-200 px-4 py-4 space-y-3">
          <div className="flex flex-col gap-2">
            <Link to="/" onClick={() => setMobileOpen(false)} className="py-1.5 text-sm font-medium text-[#0F2A44]">
              Home
            </Link>
            <Link to="/providers" onClick={() => setMobileOpen(false)} className="py-1.5 text-sm font-medium text-[#0F2A44]">
              {t.providers}
            </Link>
            <Link to="/my-bookings" onClick={() => setMobileOpen(false)} className="py-1.5 text-sm font-medium text-[#0F2A44]">
              {t.myBookings}
            </Link>
          </div>
          <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-100">
            <button
              type="button"
              onClick={toggleLanguage}
              className="px-3 py-1.5 rounded-full border border-slate-200 text-xs font-semibold"
            >
              {lang === 'en' ? 'اردو' : 'EN'}
            </button>
            {!currentUser ? (
              <>
                <Link to="/login" onClick={() => setMobileOpen(false)} className="px-4 py-2 rounded-full border border-[#1E7A3E] text-[#1E7A3E] text-xs font-semibold">
                  {t.signIn}
                </Link>
                <Link to="/signup" onClick={() => setMobileOpen(false)} className="btn-sahulat px-4 py-2 rounded-full text-xs font-semibold">
                  {t.signUp}
                </Link>
              </>
            ) : (
              <>
                <Link to={dashboardPath} onClick={() => setMobileOpen(false)} className="btn-sahulat px-4 py-2 rounded-full text-xs font-semibold">
                  {currentUser.role === 'admin' ? 'Admin' : t.dashboard}
                </Link>
                <button type="button" onClick={handleLogout} className="px-4 py-2 rounded-full border border-rose-200 text-rose-700 text-xs font-semibold">
                  {t.logout}
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
