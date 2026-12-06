import React from 'react';
import { Link } from 'react-router-dom';
import { SahulatLogo } from './SahulatLogo';

export function Footer() {
  return (
    <footer className="bg-[#F5F9F4] border-t border-slate-200/80 mt-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="space-y-3">
            <SahulatLogo size={32} />
            <p className="text-sm font-semibold text-[#1E7A3E]">Ghar Ki Har Sahulat, Ab Ek Click Par</p>
            <p className="text-xs text-[#263644] leading-relaxed">
              Verified home maintenance, health care, utility bills, and education specialists across Pakistan.
            </p>
          </div>

          <div>
            <h3 className="text-sm font-bold text-[#0F2A44] mb-3">Categories</h3>
            <ul className="space-y-2 text-xs text-[#263644]">
              <li><Link to="/providers?category=Home+Services" className="hover:text-[#1E7A3E]">Home Services</Link></li>
              <li><Link to="/providers?category=Health" className="hover:text-[#1E7A3E]">Health</Link></li>
              <li><Link to="/providers?category=Bills+%26+Top-ups" className="hover:text-[#1E7A3E]">Bills & Top-ups</Link></li>
              <li><Link to="/providers?category=Education" className="hover:text-[#1E7A3E]">Education</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-bold text-[#0F2A44] mb-3">Quick Links</h3>
            <ul className="space-y-2 text-xs text-[#263644]">
              <li><Link to="/providers" className="hover:text-[#1E7A3E]">Browse Providers</Link></li>
              <li><Link to="/my-bookings" className="hover:text-[#1E7A3E]">My Bookings</Link></li>
              <li><Link to="/dashboard" className="hover:text-[#1E7A3E]">User Dashboard</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-bold text-[#0F2A44] mb-3">Account</h3>
            <ul className="space-y-2 text-xs text-[#263644]">
              <li><Link to="/login" className="hover:text-[#1E7A3E]">Sign In</Link></li>
              <li><Link to="/signup" className="hover:text-[#1E7A3E]">Create Account</Link></li>
              <li><span className="text-slate-500">Lahore · Islamabad · Karachi · Rawalpindi</span></li>
            </ul>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-slate-200/80 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500">
          <p>© {new Date().getFullYear()} Sahulat Home & Services Marketplace.</p>
          <p>Pixel-tidy · Verified Providers · Transparent PKR Rates</p>
        </div>
      </div>
    </footer>
  );
}
