import React, { createContext, useContext, useState } from 'react';

const DICTIONARY = {
  en: {
    brand: 'Sahulat',
    tagline: 'Ghar Ki Har Sahulat, Ab Ek Click Par',
    heroTitle: 'Trusted Home, Health & Daily Services at Your Doorstep',
    heroSubtitle: 'Book background-verified technicians, nurses, tutors, and utility helpers across Pakistan with transparent PKR rates.',
    searchPlaceholder: 'Search AC repair, nurse, plumbing, tutor...',
    searchBtn: 'Search',
    signIn: 'Sign In',
    signUp: 'Sign Up',
    dashboard: 'Dashboard',
    logout: 'Logout',
    providers: 'Providers',
    myBookings: 'My Bookings',
    profile: 'Profile',
    bookNow: 'Book Now',
    exploreProviders: 'Explore All Providers',
    categoriesTitle: 'Explore Sahulat Categories',
    topProvidersTitle: 'Top Verified Providers',
    testimonialsTitle: 'Trusted by Pakistani Households',
  },
  ur: {
    brand: 'سہولت',
    tagline: 'گھر کی ہر سہولت، اب ایک کلک پر',
    heroTitle: 'گھر، صحت اور روزمرہ خدمات اب آپ کی دہلیز پر',
    heroSubtitle: 'پورے پاکستان میں تصدیق شدہ ٹیکنیشن، نرسز، ٹیوٹرز اور بلز کی خدمات شفاف نرخوں پر بک کریں۔',
    searchPlaceholder: 'اے سی مرمت، نرس، پلمبر، ٹیوٹر تلاش کریں...',
    searchBtn: 'تلاش کریں',
    signIn: 'سائن ان',
    signUp: 'سائن اپ',
    dashboard: 'ڈیش بورڈ',
    logout: 'لاگ آؤٹ',
    providers: 'ماہرین',
    myBookings: 'میری بکنگز',
    profile: 'پروفائل',
    bookNow: 'ابھی بک کریں',
    exploreProviders: 'تمام ماہرین دیکھیں',
    categoriesTitle: 'سہولت کی اقسام',
    topProvidersTitle: 'بہترین تصدیق شدہ ماہرین',
    testimonialsTitle: 'پاکستانی خاندانوں کا اعتماد',
  },
};

const LanguageContext = createContext({
  lang: 'en',
  toggleLanguage: () => {},
  t: DICTIONARY.en,
});

export function LanguageProvider({ children }) {
  const [lang, setLang] = useState(() => localStorage.getItem('sahulat_lang') || 'en');

  const toggleLanguage = () => {
    setLang((prev) => {
      const next = prev === 'en' ? 'ur' : 'en';
      localStorage.setItem('sahulat_lang', next);
      return next;
    });
  };

  return (
    <LanguageContext.Provider value={{ lang, toggleLanguage, t: DICTIONARY[lang] }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  return useContext(LanguageContext);
}
