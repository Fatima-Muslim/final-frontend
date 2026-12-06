import React from 'react';

export function SahulatLogo({ size = 34, showText = true }) {
  return (
    <span className="inline-flex items-center gap-2.5 whitespace-nowrap shrink-0">
      <svg
        width={size}
        height={size}
        viewBox="0 0 64 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="sahulatNavGreen" x1="8" y1="8" x2="56" y2="56" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#2E8B4F" />
            <stop offset="100%" stopColor="#1E7A3E" />
          </linearGradient>
        </defs>
        <rect x="4" y="4" width="56" height="56" rx="14" fill="#F5F9F4" stroke="#1E7A3E" strokeOpacity="0.22" strokeWidth="2" />
        <path d="M15 29L32 15L49 29" stroke="#1D5FA8" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
        <path
          d="M39.5 24.5C39.5 21.8 36.2 20 32 20C27.2 20 23.5 22.6 23.5 26.2C23.5 30.2 28.2 31.4 32.5 32.5C36.8 33.6 41 35 41 39.2C41 43.2 36.9 46 31.8 46C27 46 23.2 43.7 22.8 40.2"
          stroke="url(#sahulatNavGreen)"
          strokeWidth="4"
          strokeLinecap="round"
        />
        <path
          d="M45.5 18.2C45.5 16.9 44.4 15.9 43.1 15.9C42.2 15.9 41.5 16.4 41.1 17C40.7 16.4 40 15.9 39.1 15.9C37.8 15.9 36.7 16.9 36.7 18.2C36.7 20.1 39.2 21.8 41.1 23.2C43 21.8 45.5 20.1 45.5 18.2Z"
          fill="#2E8B4F"
        />
      </svg>
      {showText && (
        <span className="text-xl font-bold tracking-tight text-[#0F2A44]">
          Sahulat
        </span>
      )}
    </span>
  );
}
