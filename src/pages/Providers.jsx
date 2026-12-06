import React, { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { RotateCcw, Search } from 'lucide-react';
import { MainLayout } from '../layouts/MainLayout';
import providersData from '../data/providers.json';
import { ProviderCard } from '../components/ProviderCard';

const CATEGORIES = ['All', 'Home Services', 'Health', 'Bills & Top-ups', 'Education'];

export function Providers() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [category, setCategory] = useState(searchParams.get('category') || 'All');
  const [area, setArea] = useState('All');
  const [search, setSearch] = useState(searchParams.get('search') || '');

  const allAreas = useMemo(() => {
    const set = new Set(['All']);
    providersData.forEach((p) => p.areas.forEach((a) => set.add(a)));
    return Array.from(set);
  }, []);

  const filtered = useMemo(() => {
    return providersData.filter((p) => {
      if (category !== 'All' && p.category !== category) return false;
      if (area !== 'All' && !p.areas.includes(area)) return false;
      if (search.trim()) {
        const q = search.trim().toLowerCase();
        const hay = `${p.name} ${p.service} ${p.category} ${p.areas.join(' ')}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [category, area, search]);

  const resetFilters = () => {
    setCategory('All');
    setArea('All');
    setSearch('');
    setSearchParams({});
  };

  return (
    <MainLayout>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-[#0F2A44]">Verified Sahulat Providers</h1>
          <p className="text-sm text-[#263644] mt-1">
            Filter specialists by category, service area, or keyword.
          </p>
        </div>

        <div className="bg-[#F5F9F4] border border-slate-200 rounded-2xl p-4 sm:p-5 mb-8 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div className="relative">
              <Search className="w-4 h-4 text-[#1E7A3E] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search provider or service..."
                aria-label="Search providers"
                className="w-full pl-10 pr-3 py-2.5 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:border-[#1E7A3E]"
              />
            </div>

            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              aria-label="Filter by category"
              className="px-3.5 py-2.5 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:border-[#1E7A3E]"
            >
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c === 'All' ? 'All Categories' : c}
                </option>
              ))}
            </select>

            <select
              value={area}
              onChange={(e) => setArea(e.target.value)}
              aria-label="Filter by area"
              className="px-3.5 py-2.5 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:border-[#1E7A3E]"
            >
              {allAreas.map((a) => (
                <option key={a} value={a}>
                  {a === 'All' ? 'All Service Areas' : a}
                </option>
              ))}
            </select>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-[#263644]">
            <span className="font-semibold tabular-nums">{filtered.length} providers found</span>
            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex items-center gap-1 text-[#1E7A3E] font-semibold hover:underline cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset Filters</span>
            </button>
          </div>
        </div>

        {filtered.length === 0 ? (
          <div className="bg-[#F5F9F4] border border-slate-200 rounded-2xl p-12 text-center">
            <h2 className="text-lg font-bold text-[#0F2A44]">No matching providers</h2>
            <p className="text-sm text-[#263644] mt-1 mb-5">Try selecting a different area or clearing your search.</p>
            <button
              type="button"
              onClick={resetFilters}
              className="btn-sahulat px-5 py-2.5 rounded-full text-xs font-semibold cursor-pointer"
            >
              Show All Providers
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filtered.map((p) => (
              <ProviderCard key={p.id} provider={p} />
            ))}
          </div>
        )}
      </div>
    </MainLayout>
  );
}
