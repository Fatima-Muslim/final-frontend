import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { BadgeCheck, MapPin, Star, Wrench } from 'lucide-react';
import { motion } from 'motion/react';

export function ProviderCard({ provider }) {
  const [imgErr, setImgErr] = useState(false);

  return (
    <motion.article
      whileHover={{ y: -4 }}
      transition={{ duration: 0.2 }}
      className="bg-white border border-slate-200 hover:border-[#1E7A3E] rounded-2xl overflow-hidden shadow-sm hover:shadow-lg transition-all flex flex-col"
    >
      <Link to={`/provider/${provider.id}`} className="block aspect-[4/3] bg-[#F5F9F4] overflow-hidden">
        {provider.image && !imgErr ? (
          <img
            src={provider.image}
            alt={`${provider.name} - ${provider.service}`}
            onError={() => setImgErr(true)}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center text-[#1E7A3E]">
            <Wrench className="w-8 h-8 mb-2" />
            <span className="text-xs font-medium">{provider.category}</span>
          </div>
        )}
      </Link>

      <div className="p-5 flex-1 flex flex-col">
        <div className="flex items-center justify-between gap-2 text-xs text-[#263644]/75 mb-1.5">
          <span className="font-semibold text-[#1D5FA8]">{provider.category}</span>
          <span className="inline-flex items-center gap-1 font-semibold text-[#0F2A44] tabular-nums">
            <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
            <span>{provider.rating.toFixed(1)}</span>
            <span className="text-slate-400 font-normal">({provider.reviewsCount})</span>
          </span>
        </div>

        <Link
          to={`/provider/${provider.id}`}
          className="text-base font-bold text-[#0F2A44] hover:text-[#1E7A3E] transition-colors flex items-center gap-1.5"
        >
          <span className="truncate">{provider.name}</span>
          {provider.verified && (
            <BadgeCheck className="w-4 h-4 text-[#2E8B4F] shrink-0" aria-label="Verified Provider" />
          )}
        </Link>

        <p className="text-sm font-medium text-[#1E7A3E] mt-0.5">{provider.service}</p>

        <div className="flex items-start gap-1.5 text-xs text-[#263644] mt-3 mb-4 flex-1">
          <MapPin className="w-3.5 h-3.5 text-[#1D5FA8] shrink-0 mt-0.5" />
          <span className="line-clamp-2">{provider.areas.join(', ')}</span>
        </div>

        <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-3">
          <div>
            <div className="text-[11px] text-slate-500">Estimated Rate</div>
            <div className="text-xs font-bold text-[#0F2A44] tabular-nums">{provider.priceRangePKR}</div>
          </div>
          <Link
            to={`/booking/${provider.id}`}
            className="btn-sahulat px-4 py-2 rounded-full text-xs font-semibold whitespace-nowrap shrink-0"
          >
            Book Now
          </Link>
        </div>
      </div>
    </motion.article>
  );
}
