import React, { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CreditCard,
  HeartPulse,
  Home as HomeIcon,
  Search,
  Star,
} from 'lucide-react';
import { MainLayout } from '../layouts/MainLayout';
import providersData from '../data/providers.json';
import servicesData from '../data/services.json';
import { ProviderCard } from '../components/ProviderCard';
import { ServiceShowcaseSection } from '../components/cards/ServiceShowcaseSection';
import { useLanguage } from '../context/LanguageContext';

gsap.registerPlugin(ScrollTrigger);

const HERO_SLIDES = [
  {
    title: 'Home Cleaning 20% Off',
    subtitle: 'Hospital-grade deep sanitization & sofa care across Lahore, Islamabad & Karachi.',
    image: '/images/cleaning.jpg',
    ctaLink: '/providers?category=Home+Services',
  },
  {
    title: 'Nurse & Rehab at Home',
    subtitle: 'PNC-registered nurses and licensed physiotherapists delivered to your doorstep.',
    image: '/images/nurse.jpg',
    ctaLink: '/providers?category=Health',
  },
  {
    title: 'Same-Day AC & Electrical',
    subtitle: 'Transparent PKR inspection rates with certified split & inverter technicians.',
    image: '/images/ac-electric.jpg',
    ctaLink: '/providers?category=Home+Services',
  },
];

const CATEGORY_ICONS = {
  'Home Services': HomeIcon,
  Health: HeartPulse,
  'Bills & Top-ups': CreditCard,
  Education: BookOpen,
};

export function Landing() {
  const navigate = useNavigate();
  const { lang, t } = useLanguage();
  const rootRef = useRef(null);

  const [query, setQuery] = useState('');
  const [heroIndex, setHeroIndex] = useState(0);
  const [testimonialIndex, setTestimonialIndex] = useState(0);

  // Auto-play hero slider & testimonials slider
  useEffect(() => {
    const heroTimer = window.setInterval(() => {
      setHeroIndex((i) => (i + 1) % HERO_SLIDES.length);
    }, 5000);
    const revTimer = window.setInterval(() => {
      setTestimonialIndex((i) => (i + 1) % servicesData.testimonials.length);
    }, 4500);
    return () => {
      window.clearInterval(heroTimer);
      window.clearInterval(revTimer);
    };
  }, []);

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced || !rootRef.current) return;

    const ctx = gsap.context(() => {
      gsap.from('.hero-item', {
        y: 20,
        opacity: 0,
        duration: 0.65,
        stagger: 0.08,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
      });

      gsap.utils.toArray('.scroll-reveal').forEach((el) => {
        gsap.from(el, {
          y: 24,
          opacity: 0,
          duration: 0.6,
          ease: 'power2.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: el,
            start: 'top 86%',
            once: true,
          },
        });
      });
    }, rootRef);

    return () => ctx.revert();
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    const q = query.trim();
    navigate(q ? `/providers?search=${encodeURIComponent(q)}` : '/providers');
  };

  const activeSlide = HERO_SLIDES[heroIndex];
  const activeTestimonial = servicesData.testimonials[testimonialIndex];

  return (
    <MainLayout>
      <div ref={rootRef}>
        {/* HERO SECTION WITH SEARCH + AUTO-SLIDING CAROUSEL */}
        <section className="bg-[#F5F9F4] border-b border-slate-200/70">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
              <div className="lg:col-span-6 flex flex-col justify-center">
                <p className="hero-item text-sm font-semibold text-[#1E7A3E] mb-3">
                  {t.tagline}
                </p>

                <h1 className="hero-item text-3xl sm:text-4xl lg:text-5xl font-bold text-[#0F2A44] tracking-tight leading-tight mb-4">
                  {t.heroTitle}
                </h1>

                <p className="hero-item text-base text-[#263644] leading-relaxed mb-7 max-w-xl">
                  {t.heroSubtitle}
                </p>

                <form
                  onSubmit={handleSearch}
                  className="hero-item flex flex-col sm:flex-row gap-2 bg-white p-2 rounded-2xl border border-slate-200 shadow-sm max-w-xl"
                >
                  <div className="flex items-center gap-2.5 px-3 flex-1">
                    <Search className="w-4 h-4 text-[#1E7A3E] shrink-0" />
                    <input
                      type="text"
                      value={query}
                      onChange={(e) => setQuery(e.target.value)}
                      placeholder={t.searchPlaceholder}
                      aria-label={t.searchPlaceholder}
                      className="w-full text-sm text-[#0F2A44] placeholder:text-slate-400 focus:outline-none py-2"
                    />
                  </div>
                  <button
                    type="submit"
                    className="btn-sahulat px-6 py-2.5 rounded-full text-sm font-semibold cursor-pointer whitespace-nowrap"
                  >
                    {t.searchBtn}
                  </button>
                </form>

                <div className="hero-item flex flex-wrap items-center gap-6 mt-8 pt-6 border-t border-slate-200/80 text-xs text-[#263644]">
                  <div>
                    <span className="block text-lg font-bold text-[#0F2A44] tabular-nums">100+</span>
                    <span>Verified Providers</span>
                  </div>
                  <div>
                    <span className="block text-lg font-bold text-[#1E7A3E] tabular-nums">4.9 / 5</span>
                    <span>Household Rating</span>
                  </div>
                  <div>
                    <span className="block text-lg font-bold text-[#1D5FA8] tabular-nums">4 Cities</span>
                    <span>Lahore · Islamabad · Karachi · Rawalpindi</span>
                  </div>
                </div>
              </div>

              {/* Hero Image Slider */}
              <div className="lg:col-span-6 hero-item">
                <div className="relative h-full min-h-[320px] lg:min-h-[420px] rounded-2xl overflow-hidden border border-slate-200 shadow-md bg-white">
                  <img
                    src={activeSlide.image}
                    alt={activeSlide.title}
                    className="w-full h-full object-cover transition-opacity duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0F2A44]/85 via-[#0F2A44]/25 to-transparent flex flex-col justify-end p-6 sm:p-8 text-white">
                    <h2 className="text-xl sm:text-2xl font-bold text-white">{activeSlide.title}</h2>
                    <p className="text-xs sm:text-sm text-white/90 mt-1 max-w-md">{activeSlide.subtitle}</p>
                    <div className="mt-4 flex items-center justify-between gap-4">
                      <Link
                        to={activeSlide.ctaLink}
                        className="btn-sahulat px-5 py-2 rounded-full text-xs font-semibold"
                      >
                        Explore Offers
                      </Link>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setHeroIndex((i) => (i - 1 + HERO_SLIDES.length) % HERO_SLIDES.length)}
                          aria-label="Previous slide"
                          className="p-1.5 rounded-full bg-white/20 hover:bg-white/35 text-white cursor-pointer"
                        >
                          <ArrowLeft className="w-4 h-4" />
                        </button>
                        <div className="flex items-center gap-1.5">
                          {HERO_SLIDES.map((s, idx) => (
                            <button
                              key={s.title}
                              type="button"
                              onClick={() => setHeroIndex(idx)}
                              aria-label={`Go to slide ${idx + 1}`}
                              className={`h-2 rounded-full transition-all cursor-pointer ${
                                idx === heroIndex ? 'w-6 bg-[#2E8B4F]' : 'w-2 bg-white/50'
                              }`}
                            />
                          ))}
                        </div>
                        <button
                          type="button"
                          onClick={() => setHeroIndex((i) => (i + 1) % HERO_SLIDES.length)}
                          aria-label="Next slide"
                          className="p-1.5 rounded-full bg-white/20 hover:bg-white/35 text-white cursor-pointer"
                        >
                          <ArrowRight className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 4 CATEGORY CARDS + HORIZONTAL CATEGORY SLIDER */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 scroll-reveal">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div>
              <h2 className="text-2xl sm:text-3xl font-bold text-[#0F2A44]">{t.categoriesTitle}</h2>
              <p className="text-sm text-[#263644] mt-1">
                Four essential everyday categories designed for Pakistani homes.
              </p>
            </div>
            <Link to="/providers" className="text-sm font-semibold text-[#1E7A3E] hover:underline whitespace-nowrap">
              {t.exploreProviders} →
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {servicesData.categories.map((cat) => {
              const Icon = CATEGORY_ICONS[cat.name] || HomeIcon;
              return (
                <Link
                  key={cat.id}
                  to={`/providers?category=${encodeURIComponent(cat.name)}`}
                  className="group bg-[#F5F9F4] hover:bg-white border border-slate-200 hover:border-[#1E7A3E] rounded-2xl p-5 shadow-sm hover:shadow-md transition-all flex flex-col justify-between"
                >
                  <div>
                    <div className="w-11 h-11 rounded-xl bg-white border border-slate-200 text-[#1E7A3E] flex items-center justify-center mb-4 group-hover:bg-[#1E7A3E] group-hover:text-white transition-colors">
                      <Icon className="w-5 h-5" />
                    </div>
                    <h3 className="text-base font-bold text-[#0F2A44]">
                      {lang === 'ur' ? cat.urduName : cat.name}
                    </h3>
                    <p className="text-xs text-[#263644] mt-1.5 leading-relaxed">{cat.description}</p>
                  </div>
                  <div className="mt-4 pt-3 border-t border-slate-200/70 flex items-center justify-between text-xs font-semibold text-[#1D5FA8]">
                    <span>{cat.countLabel}</span>
                    <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                  </div>
                </Link>
              );
            })}
          </div>
        </section>

        {/* 12 SIGNATURE SERVICES SHOWCASE */}
        <ServiceShowcaseSection />

        {/* TOP PROVIDERS HORIZONTAL SLIDER */}
        <section className="bg-[#F5F9F4] border-y border-slate-200/70 py-14 scroll-reveal">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-end justify-between gap-4 mb-8">
              <div>
                <h2 className="text-2xl sm:text-3xl font-bold text-[#0F2A44]">{t.topProvidersTitle}</h2>
                <p className="text-sm text-[#263644] mt-1">
                  Swipe or browse verified specialists ready for doorstep service.
                </p>
              </div>
              <Link to="/providers" className="btn-sahulat px-4 py-2 rounded-full text-xs font-semibold whitespace-nowrap">
                View All ({providersData.length})
              </Link>
            </div>

            <div className="flex gap-5 overflow-x-auto no-scrollbar pb-3 snap-x">
              {providersData.slice(0, 6).map((provider) => (
                <div key={provider.id} className="min-w-[290px] sm:min-w-[320px] snap-start">
                  <ProviderCard provider={provider} />
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* TESTIMONIALS AUTO-PLAY SLIDER */}
        <section className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-14 scroll-reveal">
          <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-10 shadow-sm text-center">
            <h2 className="text-xl sm:text-2xl font-bold text-[#0F2A44] mb-6">{t.testimonialsTitle}</h2>

            <div className="max-w-2xl mx-auto min-h-[120px] flex flex-col justify-center">
              <div className="inline-flex items-center justify-center gap-1 text-amber-400 mb-3">
                {[1, 2, 3, 4, 5].map((n) => (
                  <Star key={n} className="w-4 h-4 fill-amber-400" />
                ))}
              </div>
              <p className="text-base sm:text-lg font-medium text-[#0F2A44] leading-relaxed">
                “{activeTestimonial.quote}”
              </p>
              <p className="text-xs font-semibold text-[#1E7A3E] mt-4">
                {activeTestimonial.name} · {activeTestimonial.city} · {activeTestimonial.service}
              </p>
            </div>

            <div className="flex items-center justify-center gap-2 mt-6">
              {servicesData.testimonials.map((item, idx) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setTestimonialIndex(idx)}
                  aria-label={`View testimonial ${idx + 1}`}
                  className={`h-2 rounded-full transition-all cursor-pointer ${
                    idx === testimonialIndex ? 'w-7 bg-[#1E7A3E]' : 'w-2 bg-slate-300'
                  }`}
                />
              ))}
            </div>
          </div>
        </section>
      </div>
    </MainLayout>
  );
}
