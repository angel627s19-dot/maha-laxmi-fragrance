'use client';

import React, { Suspense, useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import {
  Phone,
  Mail,
  MapPin,
  Clock,
  Send,
  CheckCircle2,
  Instagram,
  Facebook,
  Youtube,
  MessageCircle,
} from 'lucide-react';
import { PublicShell } from '@/components/PublicShell';
import { useBrand } from '@/context/BrandContext';
import { apiFetch } from '@/lib/api';
import type { Product } from '@/types';
import { LotusDivider, CornerMandalaOverlay } from '@/components/ornaments/LotusDivider';
import { WhatsAppButton } from '@/components/WhatsAppButton';
import { buildWhatsappUrl, formatContactWhatsappMessage, trackAnalyticsEvent } from '@/lib/whatsapp';

export interface ContactClientProps {
  initialProducts: Product[];
  serverLoaded: boolean;
}

function ContactContent({ initialProducts, serverLoaded }: ContactClientProps) {
  const searchParams = useSearchParams();
  const { bootstrap } = useBrand();
  const settings = bootstrap.settings;
  const wa = bootstrap.whatsapp;

  const initialProduct = searchParams.get('product') || '';

  const [products, setProducts] = useState<Product[]>(initialProducts);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [city, setCity] = useState('');
  const [productId, setProductId] = useState('');
  const [subject, setSubject] = useState(initialProduct ? `Enquiry about ${initialProduct}` : '');
  const [message, setMessage] = useState(
    initialProduct ? `Namaste! I would like more details and size options for ${initialProduct}.` : ''
  );
  const [submitting, setSubmitting] = useState(false);
  const [submittedResult, setSubmittedResult] = useState<{ code: string; waUrl: string } | null>(null);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    setProducts(initialProducts);
  }, [initialProducts]);

  useEffect(() => {
    if (serverLoaded) return;
    apiFetch<{ items: Product[] }>('/public/products?limit=48')
      .then((res) => {
        if (res.items?.length) setProducts(res.items);
      })
      .catch(() => {});
  }, [serverLoaded]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setErrorMsg('');
    try {
      const res = await apiFetch<{ id: number; enquiry_code: string }>('/public/enquiries', {
        method: 'POST',
        body: JSON.stringify({
          customer_name: name.trim(),
          phone: phone.trim(),
          email: email.trim(),
          city: city.trim(),
          product_id: productId ? Number(productId) : null,
          subject: subject.trim() || 'Website Product Enquiry',
          message: message.trim(),
          source_page: '/contact',
        }),
      });

      const waMsg = formatContactWhatsappMessage(
        {
          name: name.trim(),
          subject: subject.trim() || 'Website Enquiry',
          message: `${message.trim()}\n(Reference: ${res.enquiry_code})`,
          phone: phone.trim(),
        },
        wa
      );
      const waUrl = buildWhatsappUrl(wa?.business_number, waMsg);

      setSubmittedResult({ code: res.enquiry_code, waUrl });
      setName('');
      setPhone('');
      setEmail('');
      setCity('');
      setProductId('');
      setSubject('');
      setMessage('');
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : 'Could not send your enquiry right now.');
    } finally {
      setSubmitting(false);
    }
  };

  const banner = bootstrap.banners?.contact;

  return (
    <>
      {/* 1. CONTACT HERO */}
      <section className="relative bg-[#250303] text-[#FFF8E9] overflow-hidden border-b-2 border-[#D9A52E]/50">
        <div className="absolute inset-0">
          <img
            src={banner?.image_url || '/images/banner-dhoop-plumeria.jpg'}
            alt="Contact Maha Lakshmi Divine Fragrances"
            className="w-full h-full object-cover opacity-55"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#250303]/95 via-[#3B0505]/80 to-[#250303]/50" />
        </div>
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 py-14 sm:py-20">
          <div className="max-w-xl space-y-3">
            <div className="inline-flex items-center gap-3 text-xs sm:text-sm font-semibold tracking-[0.22em] uppercase text-[#FFF0D2]">
              <span className="h-[1px] w-8 bg-[#D9A52E]" />
              <span>{banner?.title || 'CONTACT US'}</span>
              <span className="h-[1px] w-8 bg-[#D9A52E]" />
            </div>
            <h1 className="font-display text-4xl sm:text-5xl font-bold text-[#F2CF77]">
              Connect With Our Fragrance Desk
            </h1>
            <p className="text-sm sm:text-base text-[#FFF0D2]/90">
              {banner?.subtitle ||
                'Have questions about our fabric sprays, air fresheners, festive gifting, or bulk temple requirements? We are just a WhatsApp message away.'}
            </p>
            <div className="pt-2">
              <WhatsAppButton
                label={banner?.cta_text || 'Chat Directly on WhatsApp'}
                ctaLocation="contact_hero"
                variant="gold"
                size="lg"
              />
            </div>
          </div>
        </div>
      </section>

      {/* 2. BUSINESS INFO + ENQUIRY FORM */}
      <section className="relative bg-parchment-cream py-12 sm:py-16 border-b border-[#D9A52E]/40">
        <CornerMandalaOverlay variant="light" />
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Business Contact Cards */}
          <div className="lg:col-span-5 space-y-5">
            <div className="card-luxury-cream rounded-3xl p-6 sm:p-7 space-y-5">
              <div>
                <h2 className="font-display text-2xl font-bold text-[#3B0505]">
                  {settings.brand_name || 'Maha Lakshmi Divine Fragrances'}
                </h2>
                <p className="font-hindi text-sm font-semibold text-[#7A5117]">
                  {settings.brand_name_hindi || 'महा लक्ष्मी डिवाइन फ्रेग्रन्स'}
                </p>
              </div>

              <div className="space-y-4 text-sm text-[#3B0505]">
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-full bg-[#3B0505] text-[#F2CF77] flex items-center justify-center shrink-0">
                    <Phone className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="text-xs font-bold uppercase text-[#7A5117] block">Phone</span>
                    <a href={`tel:${(settings.phone_number || '+919876543210').replace(/\s+/g, '')}`} className="font-semibold hover:text-[#570909]">
                      {settings.phone_number || '+91 98765 43210'}
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-full bg-[#1B8A4B] text-white flex items-center justify-center shrink-0">
                    <MessageCircle className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="text-xs font-bold uppercase text-[#7A5117] block">WhatsApp Business</span>
                    <span className="font-semibold block">{wa?.display_number || '+91 98765 43210'}</span>
                    <WhatsAppButton
                      label="Open WhatsApp Chat"
                      ctaLocation="contact_info_card"
                      variant="green"
                      size="sm"
                      className="mt-1.5"
                    />
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-full bg-[#3B0505] text-[#F2CF77] flex items-center justify-center shrink-0">
                    <Mail className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="text-xs font-bold uppercase text-[#7A5117] block">Email</span>
                    <a href={`mailto:${settings.email_address || 'support@mahalakshmi.in'}`} className="font-semibold break-all">
                      {settings.email_address || 'support@mahalakshmi.in'}
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-full bg-[#3B0505] text-[#F2CF77] flex items-center justify-center shrink-0">
                    <MapPin className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="text-xs font-bold uppercase text-[#7A5117] block">Business Address</span>
                    <p className="text-[#3B0505]/85 leading-relaxed">
                      {settings.full_address || 'Shop No. 4, Temple Heritage Complex, Ganpati Peth, Sangli, Maharashtra 416416, India'}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-full bg-[#3B0505] text-[#F2CF77] flex items-center justify-center shrink-0">
                    <Clock className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="text-xs font-bold uppercase text-[#7A5117] block">Business Hours</span>
                    <p className="text-[#3B0505]/85">
                      {settings.business_hours || 'Mon – Sat: 9:30 AM – 8:30 PM | Sun: 10:00 AM – 2:00 PM'}
                    </p>
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t border-[#D9A52E]/35 flex items-center gap-3">
                <span className="text-xs font-bold uppercase tracking-wider text-[#7A5117]">Follow Us:</span>
                {settings.instagram_url && (
                  <a href={settings.instagram_url} target="_blank" rel="noopener noreferrer" aria-label="Instagram" className="w-8 h-8 rounded-full bg-[#3B0505] text-[#F2CF77] flex items-center justify-center">
                    <Instagram className="w-4 h-4" />
                  </a>
                )}
                {settings.facebook_url && (
                  <a href={settings.facebook_url} target="_blank" rel="noopener noreferrer" aria-label="Facebook" className="w-8 h-8 rounded-full bg-[#3B0505] text-[#F2CF77] flex items-center justify-center">
                    <Facebook className="w-4 h-4" />
                  </a>
                )}
                {settings.youtube_url && (
                  <a href={settings.youtube_url} target="_blank" rel="noopener noreferrer" aria-label="YouTube" className="w-8 h-8 rounded-full bg-[#3B0505] text-[#F2CF77] flex items-center justify-center">
                    <Youtube className="w-4 h-4" />
                  </a>
                )}
              </div>
            </div>
          </div>

          {/* Contact Enquiry Form (Saves directly to MySQL contact_enquiries) */}
          <div className="lg:col-span-7">
            <div className="card-luxury-cream rounded-3xl p-6 sm:p-8">
              <LotusDivider
                title="Send a Product Enquiry"
                subtitle="Submit your enquiry below and our team will respond promptly."
                variant="light"
                className="mb-6"
              />

              {submittedResult ? (
                <div className="p-6 rounded-2xl bg-emerald-50 border border-emerald-300 text-emerald-950 text-center space-y-4">
                  <CheckCircle2 className="w-12 h-12 text-emerald-700 mx-auto" />
                  <div>
                    <h3 className="font-display text-2xl font-bold">Enquiry Received!</h3>
                    <p className="text-sm mt-1">
                      Reference Code: <strong className="font-mono">{submittedResult.code}</strong>
                    </p>
                    <p className="text-xs text-emerald-800 mt-1">
                      Your message has been logged in our desk. Want an instant reply right now?
                    </p>
                  </div>
                  <div className="flex flex-wrap justify-center gap-3">
                    <a
                      href={submittedResult.waUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() =>
                        trackAnalyticsEvent({
                          event_type: 'whatsapp_click',
                          page_path: '/contact',
                          cta_location: 'contact_post_submit',
                        })
                      }
                      className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full text-sm font-bold bg-[#1B8A4B] text-white shadow"
                    >
                      <MessageCircle className="w-4 h-4" />
                      <span>Send Directly on WhatsApp</span>
                    </a>
                    <button
                      type="button"
                      onClick={() => setSubmittedResult(null)}
                      className="px-5 py-2.5 rounded-full text-sm font-semibold border border-emerald-700 text-emerald-900 cursor-pointer"
                    >
                      Send Another Enquiry
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider text-[#570909] mb-1">
                        Full Name *
                      </label>
                      <input
                        type="text"
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Your full name"
                        className="w-full px-4 py-2.5 rounded-xl bg-[#FFFDF7] border border-[#D9A52E]/55 text-sm text-[#250303] focus:outline-none focus:border-[#570909]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider text-[#570909] mb-1">
                        Phone / WhatsApp Number *
                      </label>
                      <input
                        type="tel"
                        required
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="+91 98765 43210"
                        className="w-full px-4 py-2.5 rounded-xl bg-[#FFFDF7] border border-[#D9A52E]/55 text-sm text-[#250303] focus:outline-none focus:border-[#570909]"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider text-[#570909] mb-1">
                        Email Address
                      </label>
                      <input
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="you@example.com"
                        className="w-full px-4 py-2.5 rounded-xl bg-[#FFFDF7] border border-[#D9A52E]/55 text-sm text-[#250303] focus:outline-none focus:border-[#570909]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider text-[#570909] mb-1">
                        City / Location
                      </label>
                      <input
                        type="text"
                        value={city}
                        onChange={(e) => setCity(e.target.value)}
                        placeholder="e.g., Sangli, Pune, Mumbai"
                        className="w-full px-4 py-2.5 rounded-xl bg-[#FFFDF7] border border-[#D9A52E]/55 text-sm text-[#250303] focus:outline-none focus:border-[#570909]"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider text-[#570909] mb-1">
                        Product Interest (Optional)
                      </label>
                      <select
                        value={productId}
                        onChange={(e) => setProductId(e.target.value)}
                        className="w-full px-4 py-2.5 rounded-xl bg-[#FFFDF7] border border-[#D9A52E]/55 text-sm text-[#250303] focus:outline-none focus:border-[#570909]"
                      >
                        <option value="">General Enquiry / Multiple Products</option>
                        {products.map((p) => (
                          <option key={p.id} value={p.id}>
                            {p.name} ({p.name_hindi})
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider text-[#570909] mb-1">
                        Subject *
                      </label>
                      <input
                        type="text"
                        required
                        value={subject}
                        onChange={(e) => setSubject(e.target.value)}
                        placeholder="e.g., Gift Hampers / Product Details"
                        className="w-full px-4 py-2.5 rounded-xl bg-[#FFFDF7] border border-[#D9A52E]/55 text-sm text-[#250303] focus:outline-none focus:border-[#570909]"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-[#570909] mb-1">
                      Message *
                    </label>
                    <textarea
                      required
                      rows={4}
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="Tell us which fragrances, pack sizes, or quantities you would like to enquire about..."
                      className="w-full px-4 py-2.5 rounded-xl bg-[#FFFDF7] border border-[#D9A52E]/55 text-sm text-[#250303] focus:outline-none focus:border-[#570909]"
                    />
                  </div>

                  {errorMsg && (
                    <div className="p-3 rounded-xl bg-rose-50 border border-rose-300 text-xs text-rose-900">
                      {errorMsg}
                    </div>
                  )}

                  <div className="pt-2 flex flex-wrap items-center justify-between gap-3">
                    <button
                      type="submit"
                      disabled={submitting}
                      className="inline-flex items-center gap-2 px-7 py-3 rounded-full text-sm font-bold btn-maroon-luxury cursor-pointer disabled:opacity-60"
                    >
                      <Send className="w-4 h-4 text-[#F2CF77]" />
                      <span>{submitting ? 'Sending...' : 'Submit Enquiry'}</span>
                    </button>

                    <WhatsAppButton
                      label="Instant WhatsApp Chat"
                      ctaLocation="contact_form_alt"
                      variant="gold"
                    />
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* 3. GOOGLE MAPS SECTION */}
      <section className="bg-[#FFF0D2] py-10 sm:py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h2 className="font-display text-2xl font-bold text-[#3B0505]">Visit Our Heritage Desk</h2>
              <p className="text-xs sm:text-sm text-[#6F4314]">{settings.address_line || 'Sangli, Maharashtra, India'}</p>
            </div>
            {settings.google_maps_link && (
              <a
                href={settings.google_maps_link}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-bold btn-maroon-luxury self-start"
              >
                <MapPin className="w-3.5 h-3.5 text-[#F2CF77]" />
                <span>Open in Google Maps</span>
              </a>
            )}
          </div>
          <div className="rounded-3xl overflow-hidden border-2 border-[#D9A52E]/60 shadow-lg h-72 sm:h-88 bg-[#FFF8E9]">
            <iframe
              title="Maha Lakshmi Divine Fragrances Location"
              src={
                settings.google_maps_embed_url ||
                'https://www.google.com/maps?q=Sangli,Maharashtra,India&output=embed'
              }
              className="w-full h-full border-0"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
          </div>
        </div>
      </section>
    </>
  );
}

export function ContactClient(props: ContactClientProps) {
  return (
    <PublicShell>
      <Suspense fallback={<div className="p-16 text-center text-[#3B0505]">Loading Contact Desk...</div>}>
        <ContactContent {...props} />
      </Suspense>
    </PublicShell>
  );
}
