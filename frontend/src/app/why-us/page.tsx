'use client';

import React, { useState } from 'react';
import {
  Gem,
  Clock,
  Leaf,
  Sparkles,
  SprayCan,
  ThumbsUp,
  Users,
  Star,
  ShieldCheck,
  Heart,
  CheckCircle2,
} from 'lucide-react';
import { PublicShell } from '@/components/PublicShell';
import { useBrand } from '@/context/BrandContext';
import { LotusDivider, CornerMandalaOverlay, LotusGlyph } from '@/components/ornaments/LotusDivider';
import { WhatsAppButton } from '@/components/WhatsAppButton';

const FEATURE_CARDS = [
  {
    key: 'quality',
    pill: 'Pure Essence',
    title: 'Premium Quality',
    description: 'Crafted with the finest aromatic extracts for a luxurious, temple-grade fragrance experience.',
    image: '/images/why-us/premium-quality.jpg',
    icon: Gem,
  },
  {
    key: 'lasting',
    pill: 'Long Lasting',
    title: 'Long Lasting Fragrance',
    description: 'Enjoy refreshing divine fragrance that lingers gracefully across fabrics and rooms all day long.',
    image: '/images/why-us/long-lasting.jpg',
    icon: Clock,
  },
  {
    key: 'natural',
    pill: 'Natural & Safe',
    title: 'Natural & Safe',
    description: 'Made with carefully balanced botanical extracts, gentle and safe for home fabrics and family spaces.',
    image: '/images/why-us/natural-safe.jpg',
    icon: Leaf,
  },
  {
    key: 'spiritual',
    pill: 'Spiritual Bliss',
    title: 'Spiritual Essence',
    description: 'Bring peace, auspicious positivity, and serene temple divinity to daily pooja and meditation.',
    image: '/images/why-us/spiritual-essence.jpg',
    icon: Sparkles,
  },
  {
    key: 'multipurpose',
    pill: 'Multi-Purpose',
    title: 'Multi-Purpose Use',
    description: 'Perfect for home curtains, ethnic wear, office cabins, car interiors, and sacred pooja rooms.',
    image: '/images/why-us/multi-purpose.jpg',
    icon: SprayCan,
  },
  {
    key: 'trusted',
    pill: 'Trusted Brand',
    title: 'Trusted by Thousands',
    description: 'Loved and recommended by happy households, temples, and gifting patrons across Maharashtra & India.',
    image: '/images/why-us/trusted-customers.jpg',
    icon: ThumbsUp,
  },
];

export default function WhyUsPage() {
  const { bootstrap } = useBrand();
  const [activePillar, setActivePillar] = useState('all');
  const banner = bootstrap.banners?.['why-us'];

  const visibleCards =
    activePillar === 'all' ? FEATURE_CARDS : FEATURE_CARDS.filter((c) => c.key === activePillar);

  return (
    <PublicShell>
      {/* 1. WHY US HERO */}
      <section className="relative bg-[#250303] text-[#FFF8E9] overflow-hidden border-b-2 border-[#D9A52E]/50">
        <div className="absolute inset-0">
          <img
            src={banner?.image_url || '/images/hero-lakshmi-temple.jpg'}
            alt="Why Choose Maha Lakshmi Divine Fragrances"
            className="w-full h-full object-cover object-center"
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                'linear-gradient(90deg, rgba(37,3,3,0.95) 0%, rgba(59,5,5,0.82) 45%, rgba(37,3,3,0.22) 100%)',
            }}
          />
        </div>

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 py-16 sm:py-22">
          <div className="max-w-lg text-center sm:text-left space-y-3">
            <div className="inline-flex items-center gap-3 text-xs sm:text-sm font-semibold tracking-[0.22em] uppercase text-[#FFF0D2]">
              <span className="h-[1px] w-8 bg-[#D9A52E]" />
              <span>{banner?.title || 'WHY US'}</span>
              <span className="h-[1px] w-8 bg-[#D9A52E]" />
            </div>
            <h1 className="font-hindi text-5xl sm:text-6xl font-extrabold text-gold-gradient leading-tight">
              महा लक्ष्मी
            </h1>
            <div className="flex items-center justify-center sm:justify-start gap-3">
              <span className="h-[1.5px] w-10 bg-[#D9A52E]" />
              <p className="font-hindi text-xl sm:text-2xl font-semibold text-[#F2CF77]">
                दिवाइन फ्रेग्रन्स
              </p>
              <span className="h-[1.5px] w-10 bg-[#D9A52E]" />
            </div>
            <p className="font-display italic text-lg sm:text-xl text-[#FFF0D2]/95">
              {banner?.subtitle || 'Because You Deserve the Best Fragrance'}
            </p>
            <div className="pt-2 flex justify-center sm:justify-start">
              <LotusGlyph className="w-10 h-6" color="#F2CF77" />
            </div>
          </div>
        </div>
      </section>

      {/* 2. PILLARS + 6 SPLIT FEATURE CARDS */}
      <section className="relative bg-parchment-cream py-12 sm:py-16 border-b border-[#D9A52E]/40">
        <CornerMandalaOverlay variant="light" />
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 space-y-8">
          <div className="flex flex-wrap items-center justify-center gap-2.5">
            <button
              type="button"
              onClick={() => setActivePillar('all')}
              className={`px-4 py-2 rounded-full text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                activePillar === 'all'
                  ? 'bg-[#3B0505] text-[#F2CF77] border border-[#D9A52E] shadow'
                  : 'bg-[#FFFDF7] text-[#3B0505] border border-[#D9A52E]/50 hover:bg-[#FFF0D2]'
              }`}
            >
              All 6 Pillars
            </button>
            {FEATURE_CARDS.map((card) => (
              <button
                key={card.key}
                type="button"
                onClick={() => setActivePillar(card.key)}
                className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                  activePillar === card.key
                    ? 'bg-[#3B0505] text-[#F2CF77] border border-[#D9A52E] shadow'
                    : 'bg-[#FFFDF7] text-[#3B0505] border border-[#D9A52E]/50 hover:bg-[#FFF0D2]'
                }`}
              >
                <card.icon className="w-3.5 h-3.5" />
                <span>{card.pill}</span>
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
            {visibleCards.map((card) => (
              <div
                key={card.key}
                className="card-luxury-cream rounded-2xl overflow-hidden grid grid-cols-12 min-h-[170px] hover:-translate-y-1 transition-transform"
              >
                <div className="col-span-5 relative overflow-hidden">
                  <img
                    src={card.image}
                    alt={card.title}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-y-0 right-0 w-6 bg-gradient-to-l from-[#FFFDF7] to-transparent" />
                </div>
                <div className="col-span-7 p-4 flex flex-col items-center justify-center text-center">
                  <div className="w-10 h-10 rounded-full bg-[#3B0505] border border-[#D9A52E] flex items-center justify-center text-[#F2CF77] mb-2 shadow">
                    <card.icon className="w-5 h-5" />
                  </div>
                  <h3 className="font-display text-base sm:text-lg font-bold text-[#3B0505]">
                    {card.title}
                  </h3>
                  <p className="text-xs text-[#3B0505]/80 mt-1 leading-relaxed">
                    {card.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 3. OUR PROMISE */}
      <section className="relative bg-mandala-maroon text-[#FFF8E9] py-14 sm:py-16 border-b border-[#D9A52E]/45 overflow-hidden">
        <CornerMandalaOverlay variant="dark" />
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-4 space-y-3 text-center lg:text-left">
              <h2 className="font-display italic text-3xl sm:text-4xl font-bold text-[#F2CF77]">
                Our Promise
              </h2>
              <p className="text-sm sm:text-base text-[#FFF0D2]/90 leading-relaxed">
                At Maha Lakshmi, we are committed to bringing you the purest, longest-lasting and
                most divine fragrances, because your peace and satisfaction are our highest priority.
              </p>
            </div>

            {/* Golden Satisfaction Seal */}
            <div className="lg:col-span-4 flex justify-center">
              <div className="w-48 h-48 rounded-full bg-gradient-to-br from-[#FCE49C] via-[#D9A52E] to-[#8C6112] p-1.5 shadow-[0_0_45px_rgba(217,165,46,0.45)]">
                <div className="w-full h-full rounded-full bg-[#250303] border-2 border-[#FCE49C] flex flex-col items-center justify-center text-center p-4">
                  <LotusGlyph className="w-8 h-5 mb-1" color="#F2CF77" />
                  <span className="font-display text-3xl font-extrabold text-[#F2CF77]">100%</span>
                  <span className="text-xs font-bold tracking-[0.15em] uppercase text-[#FFF8E9] mt-0.5">
                    Satisfaction
                  </span>
                  <span className="text-[11px] font-semibold uppercase tracking-widest text-[#D9A52E]">
                    Guarantee
                  </span>
                  <div className="flex gap-1 mt-1.5 text-[#F2CF77]">
                    <Star className="w-3 h-3 fill-[#F2CF77]" />
                    <Star className="w-3 h-3 fill-[#F2CF77]" />
                    <Star className="w-3 h-3 fill-[#F2CF77]" />
                  </div>
                </div>
              </div>
            </div>

            <div className="lg:col-span-4 space-y-3">
              {[
                'Premium Fragrance Collection',
                'Pure & Long-Lasting Formulations',
                'Personal WhatsApp Guidance & Support',
                'Trusted Gifting & Temple Assortments',
              ].map((pt, i) => (
                <div key={i} className="flex items-center gap-3">
                  <CheckCircle2 className="w-5 h-5 text-[#F2CF77] shrink-0" />
                  <span className="text-sm sm:text-base font-medium text-[#FFF8E9]">{pt}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 4. BRAND STATISTICS */}
      <section className="relative bg-parchment-cream py-14 sm:py-16 border-b border-[#D9A52E]/40">
        <CornerMandalaOverlay variant="light" />
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6">
          <LotusDivider title="A Brand That Thousands Trust" variant="light" className="mb-10" />

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-5 max-w-5xl mx-auto">
            {[
              { icon: Users, stat: '10,000+', label: 'Happy Customers' },
              { icon: Star, stat: '4.8/5', label: 'Customer Rating' },
              { icon: ShieldCheck, stat: '100%', label: 'Quality Assurance' },
              { icon: Heart, stat: '100%', label: 'Customer Satisfaction' },
            ].map((item, idx) => (
              <div
                key={idx}
                className="card-luxury-cream rounded-2xl p-6 text-center flex flex-col items-center"
              >
                <div className="w-12 h-12 rounded-full bg-[#3B0505] text-[#F2CF77] flex items-center justify-center mb-3 border border-[#D9A52E]">
                  <item.icon className="w-6 h-6" />
                </div>
                <div className="font-display text-2xl sm:text-3xl font-extrabold text-[#3B0505]">
                  {item.stat}
                </div>
                <div className="text-xs sm:text-sm font-medium text-[#6F4314] mt-1">
                  {item.label}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 5. FINAL WHATSAPP CTA */}
      <section className="relative bg-[#250303] text-[#FFF8E9] overflow-hidden">
        <div className="absolute inset-0">
          <img
            src="/images/banner-dhoop-plumeria.jpg"
            alt="Experience the Divine Fragrance Today"
            className="w-full h-full object-cover opacity-55"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#250303]/95 via-[#3B0505]/80 to-[#250303]/70" />
        </div>
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 py-14 flex flex-col md:flex-row items-center justify-between gap-6 text-center md:text-left">
          <div>
            <h2 className="font-display italic text-2xl sm:text-3xl font-bold text-[#F2CF77]">
              Experience the Divine Fragrance Today!
            </h2>
            <p className="text-sm text-[#FFF0D2]/85 mt-1">
              Message us directly on WhatsApp to explore our full range, sizes, and gifting options.
            </p>
          </div>
          <WhatsAppButton
            label="Enquire on WhatsApp"
            ctaLocation="why_us_final_cta"
            variant="gold"
            size="lg"
          />
        </div>
      </section>
    </PublicShell>
  );
}
