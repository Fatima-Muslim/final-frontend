import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import catalogServices from '../../data/catalogServices.json';
import { PremiumButton } from '../ui/PremiumButton';

export function ServiceShowcaseSection() {
  return (
    <section className="bg-[#FAF9FF] border-y border-[#EDE9FE] py-14">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-[#7C3AED]">
              Complete Home & Health Catalog
            </span>
            <h2 className="text-2xl sm:text-3xl font-bold text-[#4C1D95] mt-1">
              Popular Services with Instant Booking
            </h2>
            <p className="text-sm text-slate-600 mt-1">
              Every category features verified specialists and transparent PKR pricing.
            </p>
          </div>
          <PremiumButton to="/providers" className="px-5 py-2.5 text-xs whitespace-nowrap">
            <span>Browse All Providers</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </PremiumButton>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
          {catalogServices.map((svc) => (
            <div
              key={svc.id}
              className="bg-white border border-[#EDE9FE] hover:border-[#A78BFA] card-lift overflow-hidden flex flex-col justify-between shadow-xs"
            >
              <div>
                <div className="h-40 bg-[#EDE9FE] relative overflow-hidden">
                  <img
                    src={svc.image}
                    alt={svc.title}
                    loading="lazy"
                    referrerPolicy="no-referrer"
                    onError={(e) => {
                      e.currentTarget.onerror = null;
                      e.currentTarget.src = svc.fallbackImage;
                    }}
                    className="w-full h-full object-cover transition-transform duration-300 hover:scale-105"
                  />
                  <span className="absolute top-2.5 left-2.5 px-2.5 py-0.5 rounded-full bg-white/95 text-[#4C1D95] text-[10px] font-bold shadow-xs">
                    {svc.badge}
                  </span>
                </div>
                <div className="p-4">
                  <div className="text-[11px] font-semibold text-[#7C3AED]">{svc.category}</div>
                  <h3 className="text-base font-bold text-[#4C1D95] mt-0.5">{svc.title}</h3>
                  <div className="text-xs font-semibold text-slate-600 mt-1 tabular-nums">{svc.pricePKR}</div>
                </div>
              </div>

              <div className="px-4 pb-4">
                <Link
                  to={`/booking/${svc.providerId}`}
                  className="btn-purple-gold w-full py-2 text-center text-xs font-semibold block"
                >
                  Book Now
                </Link>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
