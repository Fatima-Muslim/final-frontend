import React from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, BadgeCheck, Briefcase, Clock, MapPin, Phone, Star } from 'lucide-react';
import { MainLayout } from '../layouts/MainLayout';
import providersData from '../data/providers.json';

export function ProviderProfile() {
  const { id } = useParams();
  const provider = providersData.find((p) => p.id === id);

  if (!provider) {
    return (
      <MainLayout>
        <div className="max-w-3xl mx-auto px-4 py-16 text-center">
          <h1 className="text-2xl font-bold text-[#0F2A44]">Provider Not Found</h1>
          <Link to="/providers" className="btn-sahulat inline-flex mt-5 px-5 py-2.5 rounded-full text-xs font-semibold">
            Back to Providers
          </Link>
        </div>
      </MainLayout>
    );
  }

  return (
    <MainLayout>
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <Link to="/providers" className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#1E7A3E] hover:underline mb-6">
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Providers</span>
        </Link>

        <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm grid grid-cols-1 md:grid-cols-12">
          <div className="md:col-span-5 bg-[#F5F9F4]">
            <img
              src={provider.image}
              alt={`${provider.name} - ${provider.service}`}
              className="w-full h-full min-h-[280px] object-cover"
            />
          </div>

          <div className="md:col-span-7 p-6 sm:p-8 flex flex-col justify-between">
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                <span className="text-xs font-semibold text-[#1D5FA8]">{provider.category}</span>
                <span className="inline-flex items-center gap-1 text-sm font-bold text-[#0F2A44] tabular-nums">
                  <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
                  <span>{provider.rating.toFixed(1)}</span>
                  <span className="text-slate-400 font-normal">({provider.reviewsCount} reviews)</span>
                </span>
              </div>

              <h1 className="text-2xl sm:text-3xl font-bold text-[#0F2A44] flex items-center gap-2">
                <span>{provider.name}</span>
                {provider.verified && <BadgeCheck className="w-6 h-6 text-[#2E8B4F]" />}
              </h1>
              <p className="text-base font-semibold text-[#1E7A3E] mt-1">{provider.service}</p>

              <p className="text-sm text-[#263644] leading-relaxed mt-4">{provider.description}</p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-6 pt-5 border-t border-slate-100 text-xs text-[#263644]">
                <div className="flex items-center gap-2">
                  <Briefcase className="w-4 h-4 text-[#1E7A3E]" />
                  <span><strong>{provider.experienceYears} years</strong> experience</span>
                </div>
                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4 text-[#1D5FA8]" />
                  <span>{provider.availability}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Phone className="w-4 h-4 text-[#1E7A3E]" />
                  <span className="tabular-nums">{provider.phone}</span>
                </div>
                <div className="flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-[#1D5FA8]" />
                  <span>{provider.areas.join(', ')}</span>
                </div>
              </div>
            </div>

            <div className="mt-8 pt-5 border-t border-slate-100 flex flex-wrap items-center justify-between gap-4">
              <div>
                <div className="text-xs text-slate-500">Price Range</div>
                <div className="text-xl font-bold text-[#0F2A44] tabular-nums">{provider.priceRangePKR}</div>
              </div>
              <Link
                to={`/booking/${provider.id}`}
                className="btn-sahulat px-6 py-3 rounded-full text-sm font-semibold"
              >
                Book Now
              </Link>
            </div>
          </div>
        </div>
      </div>
    </MainLayout>
  );
}
