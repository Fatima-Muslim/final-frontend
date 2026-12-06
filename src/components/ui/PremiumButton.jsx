import React, { useState } from 'react';
import { Link } from 'react-router-dom';

export function PremiumButton({ to, onClick, children, className = '', type = 'button', variant = 'primary' }) {
  const [ripple, setRipple] = useState(null);

  const handleClick = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    setRipple({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
      key: Date.now(),
    });
    if (onClick) onClick(e);
  };

  const baseClass =
    variant === 'gold'
      ? 'relative overflow-hidden rounded-full bg-gradient-to-r from-[#D6B878] to-amber-500 text-[#4C1D95] font-bold transition-all hover:scale-105 active:scale-95 shadow-sm'
      : 'btn-purple-gold font-semibold';

  const inner = (
    <>
      {ripple && (
        <span
          key={ripple.key}
          style={{ left: ripple.x, top: ripple.y }}
          className="absolute w-24 h-24 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white/30 animate-ping pointer-events-none"
        />
      )}
      <span className="relative z-10 inline-flex items-center justify-center gap-1.5">{children}</span>
    </>
  );

  if (to) {
    return (
      <Link to={to} onClick={handleClick} className={`${baseClass} ${className}`}>
        {inner}
      </Link>
    );
  }

  return (
    <button type={type} onClick={handleClick} className={`${baseClass} ${className} cursor-pointer`}>
      {inner}
    </button>
  );
}
