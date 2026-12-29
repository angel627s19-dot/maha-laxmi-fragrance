'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  Phone,
  Mail,
  MapPin,
  Instagram,
  Facebook,
  Youtube,
  MessageCircle,
  ChevronRight,
  Send,
  CheckCircle2,
  X,
} from 'lucide-react';
import { useBrand } from '@/context/BrandContext';
import { BrandLogo } from './ornaments/BrandLogo';
import { LotusGlyph, CornerMandalaOverlay } from './ornaments/LotusDivider';
import { buildWhatsappUrl, formatGeneralWhatsappMessage, trackAnalyticsEvent } from '@/lib/whatsapp';
import { apiFetch } from '@/lib/api';

function WhatsAppQrSvg({ url }: { url: string }) {
  // Deterministic crisp visual QR matrix framing + link fallback (enhanced dynamically if qrcode package is available)
  const [svgMarkup, setSvgMarkup] = React.useState<string | null>(null);

  React.useEffect(() => {
    let active = true;
    import('qrcode')
      .then((QRCode) =>
        QRCode.toString(url, {
          type: 'svg',
          margin: 1,
          width: 112,
          color: { dark: '#250303', light: '#FFF8E9' },
        })
      )
      .then((svg) => {
        if (active) setSvgMarkup(svg);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [url]);

  if (svgMarkup) {
    return (
      <div
        className="w-24 h-24 rounded-lg overflow-hidden bg-[#FFF8E9] p-1 border border-[#D9A52E]"
        dangerouslySetInnerHTML={{ __html: svgMarkup }}
      />
    );
  }

  return (
    <div className="w-24 h-24 rounded-lg bg-[#FFF8E9] p-2 border border-[#D9A52E] grid grid-cols-5 gap-0.5">
      {Array.from({ length: 25 }).map((_, i) => (
        <span
          key={i}
          className={`rounded-[1px] ${
            [0, 1, 2, 4, 5, 10, 12, 14, 16, 18, 20, 21, 22, 24].includes(i)
              ? 'bg-[#250303]'
              : 'bg-[#FFF0D2]'
          }`}
        />
      ))}
    </div>
  );
}

export function SiteFooter() {
  const { bootstrap } = useBrand();
  const settings = bootstrap.settings;
  const wa = bootstrap.whatsapp;
  const generalWaUrl = buildWhatsappUrl(wa?.business_number, formatGeneralWhatsappMessage(wa));

  const [email, setEmail] = useState('');
  const [subState, setSubState] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [subMessage, setSubMessage] = useState('');
  const [policyModal, setPolicyModal] = useState<'privacy' | 'terms' | null>(null);

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSubState('loading');
    try {
      await apiFetch('/public/newsletter', {
        method: 'POST',
        body: JSON.stringify({ email: email.trim(), source_page: 'footer' }),
      });
      setSubState('success');
      setSubMessage('Subscribed to divine fragrance updates!');
      setEmail('');
    } catch (err: unknown) {
      setSubState('error');
      setSubMessage(err instanceof Error ? err.message : 'Unable to subscribe right now.');
    }
  };

  return (
    <footer className="relative bg-[#250303] text-[#FFF0D2] border-t-2 border-[#D9A52E]/60 overflow-hidden">
      <CornerMandalaOverlay variant="dark" />

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 pt-12 pb-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-8 pb-10 border-b border-[#D9A52E]/25">
          {/* Brand Column */}
          <div className="lg:col-span-4 space-y-4">
            <BrandLogo
              variant="dark"
              logoUrl={settings.logo_url}
              hindiName="महा लक्ष्मी"
              subHindi="दिवाइन फ्रेग्रन्स"
            />
            <p className="text-xs sm:text-sm text-[#FFF0D2]/80 leading-relaxed max-w-sm">
              {settings.footer_description ||
                'Bringing the pure essence of devotion and divine freshness to every home, temple, and workplace.'}
            </p>

            {/* Newsletter Subscription */}
            <form onSubmit={handleSubscribe} className="pt-1 max-w-sm">
              <label htmlFor="footer-newsletter" className="block text-xs font-semibold text-[#F2CF77] mb-1.5">
                Get New Fragrance Launch Updates
              </label>
              <div className="flex gap-1.5">
                <input
                  id="footer-newsletter"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Your email address..."
                  className="flex-1 min-w-0 px-3.5 py-2 rounded-full text-xs bg-[#3B0505] border border-[#D9A52E]/45 text-[#FFF8E9] placeholder:text-[#FFF0D2]/50 focus:outline-none focus:border-[#F2CF77]"
                />
                <button
                  type="submit"
                  disabled={subState === 'loading'}
                  aria-label="Subscribe"
                  className="px-4 py-2 rounded-full text-xs font-bold btn-gold-luxury shrink-0 inline-flex items-center gap-1"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Join</span>
                </button>
              </div>
              {subState === 'success' && (
                <p className="mt-1.5 text-[11px] text-[#7CE495] flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  {subMessage}
                </p>
              )}
              {subState === 'error' && (
                <p className="mt-1.5 text-[11px] text-rose-300">{subMessage}</p>
              )}
            </form>
          </div>

          {/* Quick Links */}
          <div className="lg:col-span-2">
            <h3 className="font-display text-base font-bold text-[#F2CF77] mb-3.5">Quick Links</h3>
            <ul className="space-y-2 text-sm">
              {[
                { label: 'Home', href: '/' },
                { label: 'About Us', href: '/about' },
                { label: 'Our Products', href: '/products' },
                { label: 'Why Us', href: '/why-us' },
                { label: 'Testimonials', href: '/testimonials' },
                { label: 'Contact Us', href: '/contact' },
              ].map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="inline-flex items-center gap-1.5 text-[#FFF0D2]/85 hover:text-[#F2CF77] transition-colors"
                  >
                    <ChevronRight className="w-3.5 h-3.5 text-[#D9A52E]" />
                    <span>{link.label}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact Us */}
          <div className="lg:col-span-3">
            <h3 className="font-display text-base font-bold text-[#F2CF77] mb-3.5">Contact Us</h3>
            <ul className="space-y-3 text-sm">
              <li className="flex items-start gap-2.5">
                <Phone className="w-4 h-4 text-[#D9A52E] shrink-0 mt-0.5" />
                <a
                  href={`tel:${(settings.phone_number || '+919876543210').replace(/\s+/g, '')}`}
                  className="hover:text-[#F2CF77] transition-colors"
                >
                  {settings.phone_number || '+91 98765 43210'}
                </a>
              </li>
              <li className="flex items-start gap-2.5">
                <Mail className="w-4 h-4 text-[#D9A52E] shrink-0 mt-0.5" />
                <a
                  href={`mailto:${settings.email_address || 'support@mahalakshmi.in'}`}
                  className="hover:text-[#F2CF77] transition-colors break-all"
                >
                  {settings.email_address || 'support@mahalakshmi.in'}
                </a>
              </li>
              <li className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-[#D9A52E] shrink-0 mt-0.5" />
                <span className="text-[#FFF0D2]/85">
                  {settings.address_line || 'Sangli, Maharashtra, India'}
                </span>
              </li>
              <li className="pt-1">
                <a
                  href={generalWaUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() =>
                    trackAnalyticsEvent({
                      event_type: 'whatsapp_click',
                      page_path: typeof window !== 'undefined' ? window.location.pathname : '/',
                      cta_location: 'footer_contact',
                    })
                  }
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-bold btn-gold-luxury"
                >
                  <MessageCircle className="w-3.5 h-3.5" />
                  <span>Enquire on WhatsApp</span>
                </a>
              </li>
            </ul>
          </div>

          {/* Follow Us & WhatsApp QR */}
          <div className="lg:col-span-3 flex flex-col sm:flex-row lg:flex-col xl:flex-row items-start justify-between gap-4">
            <div>
              <h3 className="font-display text-base font-bold text-[#F2CF77] mb-3.5">Follow Us</h3>
              <div className="flex items-center gap-2.5">
                {settings.instagram_url && (
                  <a
                    href={settings.instagram_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Instagram"
                    className="w-9 h-9 rounded-full border border-[#D9A52E]/60 bg-[#3B0505] flex items-center justify-center text-[#F2CF77] hover:bg-[#D9A52E] hover:text-[#250303] transition-colors"
                  >
                    <Instagram className="w-4 h-4" />
                  </a>
                )}
                {settings.facebook_url && (
                  <a
                    href={settings.facebook_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Facebook"
                    className="w-9 h-9 rounded-full border border-[#D9A52E]/60 bg-[#3B0505] flex items-center justify-center text-[#F2CF77] hover:bg-[#D9A52E] hover:text-[#250303] transition-colors"
                  >
                    <Facebook className="w-4 h-4" />
                  </a>
                )}
                {settings.youtube_url && (
                  <a
                    href={settings.youtube_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="YouTube"
                    className="w-9 h-9 rounded-full border border-[#D9A52E]/60 bg-[#3B0505] flex items-center justify-center text-[#F2CF77] hover:bg-[#D9A52E] hover:text-[#250303] transition-colors"
                  >
                    <Youtube className="w-4 h-4" />
                  </a>
                )}
                <a
                  href={generalWaUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="WhatsApp"
                  onClick={() =>
                    trackAnalyticsEvent({
                      event_type: 'whatsapp_click',
                      page_path: typeof window !== 'undefined' ? window.location.pathname : '/',
                      cta_location: 'footer_social',
                    })
                  }
                  className="w-9 h-9 rounded-full border border-[#D9A52E]/60 bg-[#3B0505] flex items-center justify-center text-[#25D366] hover:bg-[#25D366] hover:text-white transition-colors"
                >
                  <MessageCircle className="w-4 h-4" />
                </a>
              </div>
            </div>

            {Number(wa?.show_qr_code ?? 1) === 1 && (
              <a
                href={generalWaUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() =>
                  trackAnalyticsEvent({
                    event_type: 'whatsapp_click',
                    page_path: typeof window !== 'undefined' ? window.location.pathname : '/',
                    cta_location: 'footer_qr',
                  })
                }
                className="flex flex-col items-center gap-1.5 group"
              >
                <WhatsAppQrSvg url={generalWaUrl} />
                <span className="text-[11px] text-[#F2CF77] group-hover:underline">Scan for WhatsApp</span>
              </a>
            )}
          </div>
        </div>

        {/* Bottom Centered Lotus & Copyright (No Refund Policy — Showcase Only) */}
        <div className="relative pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#FFF0D2]/75">
          <p>{settings.footer_copyright || '© 2026 Maha Lakshmi Divine Fragrances. All Rights Reserved.'}</p>

          <div className="hidden md:flex items-center justify-center">
            <LotusGlyph className="w-9 h-6" color="#D9A52E" />
          </div>

          <div className="flex items-center gap-3">
            <button type="button" onClick={() => setPolicyModal('privacy')} className="hover:text-[#F2CF77] transition-colors cursor-pointer">
              Privacy Policy
            </button>
            <span className="text-[#D9A52E]/40">|</span>
            <button type="button" onClick={() => setPolicyModal('terms')} className="hover:text-[#F2CF77] transition-colors cursor-pointer">
              Terms &amp; Conditions
            </button>
            <span className="text-[#D9A52E]/40">|</span>
            <Link href="/contact" className="hover:text-[#F2CF77] transition-colors">
              Contact Us
            </Link>
          </div>
        </div>

        <div className="mt-5 pt-4 border-t border-[#D9A52E]/20 text-center text-[11px] tracking-wide text-[#FFF0D2]/75">
          Powered by <span className="font-semibold text-[#F2CF77]">Versavinci</span>
        </div>
      </div>

      {/* Policy Information Modal */}
      {policyModal && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#FFF8E9] text-[#250303] max-w-lg w-full rounded-2xl border-2 border-[#D9A52E] p-6 shadow-2xl relative">
            <button
              type="button"
              onClick={() => setPolicyModal(null)}
              aria-label="Close"
              className="absolute top-4 right-4 p-1.5 rounded-full bg-[#FFF0D2] text-[#3B0505] hover:bg-[#3B0505] hover:text-[#F2CF77]"
            >
              <X className="w-4 h-4" />
            </button>
            <h4 className="font-display text-2xl font-bold text-[#3B0505] mb-3">
              {policyModal === 'privacy' ? 'Privacy Policy' : 'Terms & Conditions'}
            </h4>
            {policyModal === 'privacy' ? (
              <div className="text-sm space-y-2.5 text-[#3B0505]/85 leading-relaxed">
                <p>
                  Maha Lakshmi Divine Fragrances respects your privacy. This website serves purely as a brand
                  showcase and direct WhatsApp enquiry portal.
                </p>
                <p>
                  Details submitted through our Contact Enquiry or Testimonial forms are used solely to respond
                  to your product enquiry or display approved customer reviews. We record only anonymized
                  aggregate interaction counts without storing unnecessary personal tracking profiles.
                </p>
              </div>
            ) : (
              <div className="text-sm space-y-2.5 text-[#3B0505]/85 leading-relaxed">
                <p>
                  All fragrance product descriptions, display sizes, and optional indicative prices displayed on
                  this showcase website are for informational reference.
                </p>
                <p>
                  To confirm product availability, gifting assortments, bulk quantities, and direct consultation,
                  please connect with our official WhatsApp Business desk via any enquiry button.
                </p>
              </div>
            )}
          </div>
        </div>
      )}
    </footer>
  );
}
