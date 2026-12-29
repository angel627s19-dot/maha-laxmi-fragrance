import React from 'react';
import Link from 'next/link';

export function BrandLogo({
  variant = 'light',
  href = '/',
  compact = false,
  logoUrl = '/images/brand-logo-official.png',
}: {
  variant?: 'light' | 'dark';
  href?: string;
  compact?: boolean;
  hindiName?: string;
  subHindi?: string;
  logoUrl?: string;
}) {
  const isDark = variant === 'dark';
  const resolvedLogo =
    !logoUrl || logoUrl === '/images/brand-crest.svg' ? '/images/brand-logo-official.png' : logoUrl;

  const content = isDark ? (
    <div className="inline-flex items-center gap-3 group">
      <div
        className={`relative shrink-0 rounded-2xl bg-gradient-to-b from-[#FFFDF7] to-[#FFF0D2] border border-[#D9A52E]/80 shadow-md transition-transform duration-300 group-hover:scale-105 flex items-center justify-center ${
          compact ? 'px-2.5 py-1.5 h-13' : 'px-3.5 py-2 h-20'
        }`}
      >
        <img
          src={resolvedLogo}
          alt="Maha Lakshmi Divine Fragrances Logo"
          className="h-full w-auto object-contain"
        />
      </div>
    </div>
  ) : (
    <div className="inline-flex items-center gap-2 group">
      <div className={`relative shrink-0 transition-transform duration-300 group-hover:scale-105 ${compact ? 'h-12 sm:h-13' : 'h-16'}`}>
        <img
          src={resolvedLogo}
          alt="Maha Lakshmi Divine Fragrances Logo"
          className="h-full w-auto object-contain"
        />
      </div>
    </div>
  );

  if (!href) return content;
  return (
    <Link href={href} className="focus:outline-none inline-flex items-center">
      {content}
    </Link>
  );
}
