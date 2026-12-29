import React from 'react';

export function LotusGlyph({ className = 'w-6 h-6', color = '#D9A52E' }: { className?: string; color?: string }) {
  return (
    <svg viewBox="0 0 64 42" fill="none" className={className} aria-hidden="true">
      <path d="M32 4C36 14 37 25 32 34C27 25 28 14 32 4Z" fill={color} />
      <path d="M26 10C19 14 14 24 21 34C26 30 29 20 26 10Z" fill={color} fillOpacity="0.9" />
      <path d="M38 10C45 14 50 24 43 34C38 30 35 20 38 10Z" fill={color} fillOpacity="0.9" />
      <path d="M18 18C9 20 4 28 12 36C18 35 21 28 18 18Z" fill={color} fillOpacity="0.78" />
      <path d="M46 18C55 20 60 28 52 36C46 35 43 28 46 18Z" fill={color} fillOpacity="0.78" />
      <path d="M14 39Q32 43 50 39" stroke={color} strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}

export function LotusDivider({
  title,
  subtitle,
  variant = 'light',
  className = '',
}: {
  title?: string;
  subtitle?: string;
  variant?: 'light' | 'dark';
  className?: string;
}) {
  const isDark = variant === 'dark';
  const lineColor = isDark ? 'from-transparent via-[#D9A52E]/70 to-[#D9A52E]' : 'from-transparent via-[#D9A52E]/70 to-[#570909]/60';
  const lineColorRight = isDark ? 'from-[#D9A52E] via-[#D9A52E]/70 to-transparent' : 'from-[#570909]/60 via-[#D9A52E]/70 to-transparent';

  return (
    <div className={`text-center ${className}`}>
      <div className="flex items-center justify-center gap-3 mb-1.5">
        <span className={`h-[1.5px] w-12 sm:w-20 bg-gradient-to-r ${lineColor}`} />
        <LotusGlyph className="w-8 h-5 shrink-0" color={isDark ? '#F2CF77' : '#570909'} />
        <span className={`h-[1.5px] w-12 sm:w-20 bg-gradient-to-r ${lineColorRight}`} />
      </div>
      {title && (
        <h2
          className={`font-display text-2xl sm:text-3xl md:text-4xl font-bold tracking-tight ${
            isDark ? 'text-[#F2CF77]' : 'text-[#3B0505]'
          }`}
        >
          {title}
        </h2>
      )}
      {subtitle && (
        <p className={`mt-1 text-sm sm:text-base ${isDark ? 'text-[#FFF0D2]/85' : 'text-[#570909]/85'}`}>
          {subtitle}
        </p>
      )}
    </div>
  );
}

export function CornerMandalaOverlay({ variant = 'light' }: { variant?: 'light' | 'dark' }) {
  const stroke = variant === 'dark' ? '#D9A52E' : '#B88416';
  const opacity = variant === 'dark' ? 'opacity-25' : 'opacity-20';
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
      {[
        'top-0 left-0',
        'top-0 right-0 -scale-x-100',
        'bottom-0 left-0 -scale-y-100',
        'bottom-0 right-0 -scale-100',
      ].map((pos, idx) => (
        <svg
          key={idx}
          viewBox="0 0 120 120"
          fill="none"
          className={`absolute ${pos} w-20 h-20 sm:w-28 sm:h-28 ${opacity}`}
        >
          <path
            d="M4 4 L80 4 C56 12 40 24 32 42 C24 24 14 14 4 4 Z M4 4 L4 80 C12 56 24 40 42 32"
            stroke={stroke}
            strokeWidth="1.5"
          />
          <circle cx="18" cy="18" r="7" stroke={stroke} strokeWidth="1.2" />
          <path d="M28 8 Q46 14 42 32 Q26 32 28 8 Z" stroke={stroke} strokeWidth="1.1" />
          <path d="M8 28 Q14 46 32 42 Q32 26 8 28 Z" stroke={stroke} strokeWidth="1.1" />
        </svg>
      ))}
    </div>
  );
}
