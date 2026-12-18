import React from 'react';
import emblemLogo from '../assets/images/gram-panchayat-logo.jpg';

interface LogoProps {
  variant?: 'light' | 'dark';
  compact?: boolean;
}

export const Logo: React.FC<LogoProps> = ({ variant = 'dark', compact = false }) => {
  const isLight = variant === 'light';

  return (
    <div className="flex items-center gap-3 select-none">
      <div className="relative flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-white p-0.5 shadow-md ring-2 ring-gov-green/40 overflow-hidden">
        <img
          src={emblemLogo}
          alt="Gram Panchayat Seva Logo"
          className="h-full w-full rounded-full object-cover"
        />
      </div>
      {!compact && (
        <div className="leading-tight">
          <div className={`font-display text-base sm:text-lg font-extrabold tracking-tight ${isLight ? 'text-white' : 'text-gov-navy'}`}>
            GRAM PANCHAYAT <span className={isLight ? 'text-emerald-300' : 'text-gov-green'}>SEVA</span>
          </div>
          <div className={`text-[11px] font-medium tracking-wide uppercase ${isLight ? 'text-slate-200/90' : 'text-slate-500'}`}>
            Your Village, Your Voice
          </div>
        </div>
      )}
    </div>
  );
};
