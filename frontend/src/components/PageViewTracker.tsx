'use client';

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';
import { trackAnalyticsEvent } from '@/lib/whatsapp';

export function PageViewTracker() {
  const pathname = usePathname();

  useEffect(() => {
    if (!pathname || pathname.startsWith('/admin')) return;
    trackAnalyticsEvent({
      event_type: 'page_view',
      page_path: pathname,
      cta_location: 'navigation',
    });
  }, [pathname]);

  return null;
}
