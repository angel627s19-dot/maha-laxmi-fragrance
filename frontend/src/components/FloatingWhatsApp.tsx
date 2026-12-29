'use client';

import React from 'react';
import { MessageCircle } from 'lucide-react';
import { usePathname } from 'next/navigation';
import { useBrand } from '@/context/BrandContext';
import {
  buildWhatsappUrl,
  formatGeneralWhatsappMessage,
  trackAnalyticsEvent,
} from '@/lib/whatsapp';

export function FloatingWhatsApp() {
  const pathname = usePathname();
  const { bootstrap } = useBrand();
  const wa = bootstrap.whatsapp;

  // Hide on admin pages or if disabled by Admin CMS
  if (pathname?.startsWith('/admin') || !Number(wa?.floating_button_enabled ?? 1)) {
    return null;
  }

  const href = buildWhatsappUrl(wa?.business_number, formatGeneralWhatsappMessage(wa));

  return (
    <div className="fixed bottom-5 right-5 z-50 flex items-center gap-2.5 group">
      <div className="hidden sm:block opacity-0 translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-200 pointer-events-none bg-[#250303] text-[#FFF0D2] border border-[#D9A52E]/60 px-3.5 py-2 rounded-full text-xs font-medium shadow-xl">
        Enquire on WhatsApp
      </div>
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Enquire on WhatsApp"
        onClick={() =>
          trackAnalyticsEvent({
            event_type: 'whatsapp_click',
            page_path: pathname || '/',
            cta_location: 'floating_button',
          })
        }
        className="relative flex items-center justify-center w-14 h-14 rounded-full bg-gradient-to-br from-[#25D366] to-[#128C7E] text-white border-2 border-[#F2CF77] shadow-[0_8px_28px_rgba(37,3,3,0.38)] hover:scale-110 transition-transform duration-200"
      >
        <span className="absolute inset-0 rounded-full animate-ping bg-[#25D366]/35 pointer-events-none" />
        <MessageCircle className="w-7 h-7 relative z-10 fill-white/15" />
      </a>
    </div>
  );
}
