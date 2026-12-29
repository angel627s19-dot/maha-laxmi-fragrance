'use client';

import React from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  Target,
  Eye,
  ShieldCheck,
  Leaf,
  Handshake,
  Infinity as InfinityIcon,
  Star,
  Settings,
  Award,
  Crown,
} from 'lucide-react';
import { PublicShell } from '@/components/PublicShell';
import { useBrand } from '@/context/BrandContext';
import { LotusDivider, CornerMandalaOverlay, LotusGlyph } from '@/components/ornaments/LotusDivider';
import { WhatsAppButton } from '@/components/WhatsAppButton';

export default function AboutPage() {
  const { bootstrap } = useBrand();
  const banner = bootstrap.banners?.about;

  return (
    <PublicShell>
      {/* 1. ABOUT HERO */}
      <section className="relative bg-[#250303] text-[#FFF8E9] overflow-hidden border-b-2 border-[#D9A52E]/50">
        <div className="absolute inset-0">
          <img
            src={banner?.image_url || '/images/hero-lakshmi-temple.jpg'}
            alt="Goddess Maha Lakshmi Temple"
            className="w-full h-full object-cover object-center"
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                'linear-gradient(90deg, rgba(37,3,3,0.95) 0%, rgba(59,5,5,0.82) 45%, rgba(37,3,3,0.25) 100%)',
            }}
          />
        </div>

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 py-16 sm:py-22">
          <div className="max-w-lg text-center sm:text-left space-y-3">
            <div className="inline-flex items-center gap-3 text-xs sm:text-sm font-semibold tracking-[0.22em] uppercase text-[#FFF0D2]">
              <span className="h-[1px] w-8 bg-[#D9A52E]" />
              <span>{banner?.title || 'ABOUT US'}</span>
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
            <p className="font-display italic text-lg sm:text-xl text-[#FFF0D2]/95 pt-1">
              {banner?.subtitle || 'A Fragrance of Devotion, A Touch of Divinity'}
            </p>
            <div className="pt-2 flex justify-center sm:justify-start">
              <LotusGlyph className="w-10 h-6" color="#F2CF77" />
            </div>
          </div>
        </div>
      </section>

      {/* 2. OUR STORY */}
      <section className="relative bg-parchment-cream py-14 sm:py-16 border-b border-[#D9A52E]/40">
        <CornerMandalaOverlay variant="light" />
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            {/* Arched Product Showcase Photo */}
            <div className="lg:col-span-5">
              <div className="rounded-tl-[80px] rounded-tr-3xl rounded-bl-3xl rounded-br-[80px] overflow-hidden border-2 border-[#D9A52E] shadow-xl bg-[#250303]">
                <img
                  src="/images/showcase/wooden-tray-collection.jpg"
                  alt="Maha Lakshmi Swamitva Sugandh Collection"
                  className="w-full h-72 sm:h-80 object-cover object-center"
                />
              </div>
            </div>

            {/* Center Story Text */}
            <div className="lg:col-span-4 space-y-4">
              <div className="flex items-center gap-2.5">
                <LotusGlyph className="w-8 h-5 shrink-0" color="#570909" />
                <h2 className="font-display text-3xl font-bold text-[#3B0505]">Our Story</h2>
              </div>
              <p className="text-sm text-[#3B0505]/85 leading-relaxed">
                Maha Lakshmi Divine Fragrances was born from a simple belief &ndash; that fragrance is not
                just a scent, but a feeling of positivity, peace and prosperity. Inspired by the divine
                blessings of Goddess Lakshmi, we created a range of premium fabric sprays and air
                fresheners that fill your surroundings with freshness and spiritual energy.
              </p>
              <p className="text-sm text-[#3B0505]/85 leading-relaxed">
                Our journey started in Sangli, Maharashtra with a vision to bring together tradition
                and modern living, offering products that enhance your home, office and sacred spaces
                with divine fragrance.
              </p>
              <div className="pt-1 flex flex-wrap gap-3">
                <Link
                  href="/products"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-semibold border border-[#570909] text-[#3B0505] hover:bg-[#3B0505] hover:text-[#F2CF77] transition-colors"
                >
                  <span>Our Products</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>

            {/* Right Quote + Golden Lotus */}
            <div className="lg:col-span-3 lg:border-l lg:border-[#D9A52E]/50 lg:pl-7 text-center space-y-4">
              <blockquote className="font-display italic text-lg sm:text-xl font-bold text-[#570909] leading-snug">
                &ldquo;Fragrance that brings peace, positivity and prosperity.&rdquo;
              </blockquote>
              <div className="flex justify-center">
                <LotusGlyph className="w-24 h-16" color="#D9A52E" />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. OUR MISSION & OUR VISION */}
      <section className="relative bg-mandala-maroon text-[#FFF8E9] py-14 sm:py-16 border-b border-[#D9A52E]/45">
        <CornerMandalaOverlay variant="dark" />
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-1 md:grid-cols-11 gap-8 items-center">
            {/* Mission */}
            <div className="md:col-span-4 space-y-3 text-center md:text-left">
              <div className="inline-flex items-center gap-2.5">
                <LotusGlyph className="w-7 h-4" color="#F2CF77" />
                <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#F2CF77]">Our Mission</h2>
              </div>
              <div className="flex items-start gap-4 text-left">
                <div className="w-12 h-12 rounded-full bg-[#250303] border border-[#D9A52E] flex items-center justify-center shrink-0">
                  <Target className="w-6 h-6 text-[#F2CF77]" />
                </div>
                <p className="text-sm text-[#FFF0D2]/90 leading-relaxed">
                  To spread positivity and divine freshness in every home, workplace and heart, through
                  our carefully crafted fabric sprays and aromatic air fresheners.
                </p>
              </div>
            </div>

            {/* Center Luminous Lotus */}
            <div className="md:col-span-3 flex justify-center">
              <div className="w-36 h-36 rounded-full bg-gradient-to-br from-[#D9A52E]/25 to-[#250303] border border-[#D9A52E]/60 flex items-center justify-center shadow-[0_0_50px_rgba(217,165,46,0.3)]">
                <LotusGlyph className="w-24 h-16" color="#F2CF77" />
              </div>
            </div>

            {/* Vision */}
            <div className="md:col-span-4 space-y-3 text-center md:text-left">
              <div className="inline-flex items-center gap-2.5">
                <LotusGlyph className="w-7 h-4" color="#F2CF77" />
                <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#F2CF77]">Our Vision</h2>
              </div>
              <div className="flex items-start gap-4 text-left">
                <div className="w-12 h-12 rounded-full bg-[#250303] border border-[#D9A52E] flex items-center justify-center shrink-0">
                  <Eye className="w-6 h-6 text-[#F2CF77]" />
                </div>
                <p className="text-sm text-[#FFF0D2]/90 leading-relaxed">
                  To become India&apos;s most trusted and beloved brand in premium spiritual fragrances,
                  bringing divinity to everyday life.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4. OUR VALUES */}
      <section className="relative bg-parchment-cream py-14 sm:py-16 border-b border-[#D9A52E]/40">
        <CornerMandalaOverlay variant="light" />
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6">
          <LotusDivider title="Our Values" variant="light" className="mb-10" />

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-8 grid grid-cols-2 sm:grid-cols-4 gap-5">
              {[
                { icon: ShieldCheck, title: 'Quality First' },
                { icon: Leaf, title: 'Natural & Safe' },
                { icon: Handshake, title: 'Customer Trust' },
                { icon: InfinityIcon, title: 'Timeless Fragrance' },
              ].map((val, i) => (
                <div key={i} className="flex flex-col items-center text-center p-4 rounded-2xl bg-[#FFFDF7] border border-[#D9A52E]/40 shadow-sm">
                  <div className="w-16 h-16 rounded-full bg-[#3B0505] border-2 border-[#D9A52E] flex items-center justify-center text-[#F2CF77] mb-3 shadow">
                    <val.icon className="w-7 h-7" />
                  </div>
                  <h3 className="text-sm font-bold text-[#3B0505]">{val.title}</h3>
                </div>
              ))}
            </div>

            <div className="lg:col-span-4 flex items-center justify-between gap-4 lg:border-l lg:border-[#D9A52E]/50 lg:pl-6">
              <div>
                <p className="font-display italic text-lg sm:text-xl font-bold text-[#3B0505] leading-snug">
                  Tradition in Our Heart,<br />Innovation in Our Products.
                </p>
              </div>
              <img
                src="/images/temple-silhouette.svg"
                alt="Temple Heritage"
                className="w-28 h-24 object-contain shrink-0 opacity-85"
              />
            </div>
          </div>
        </div>
      </section>

      {/* 5. OUR JOURNEY */}
      <section className="relative bg-mandala-maroon text-[#FFF8E9] py-14 sm:py-16 border-b border-[#D9A52E]/45">
        <CornerMandalaOverlay variant="dark" />
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6">
          <LotusDivider title="Our Journey" variant="dark" className="mb-12" />

          <div className="relative grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-6">
            <div className="hidden lg:block absolute top-7 left-10 right-10 h-[1.5px] bg-gradient-to-r from-[#D9A52E]/30 via-[#F2CF77] to-[#D9A52E]/30" />
            {[
              { icon: Star, title: 'Our Beginning With a Divine Vision' },
              { icon: Settings, title: 'Premium Products for a Better Tomorrow' },
              { icon: LotusGlyph, title: 'Growing Trust Across India', isLotus: true },
              { icon: Award, title: 'Touching Lives with Positivity' },
              { icon: Crown, title: 'A Brand for Generations' },
            ].map((step, idx) => (
              <div key={idx} className="relative z-10 flex flex-col items-center text-center">
                <div className="w-14 h-14 rounded-full bg-[#250303] border-2 border-[#F2CF77] flex items-center justify-center text-[#F2CF77] shadow-[0_0_20px_rgba(217,165,46,0.3)] mb-3">
                  {step.isLotus ? (
                    <LotusGlyph className="w-7 h-5" color="#F2CF77" />
                  ) : (
                    <step.icon className="w-6 h-6" />
                  )}
                </div>
                <p className="text-xs sm:text-sm font-medium text-[#FFF0D2] max-w-[170px] leading-snug">
                  {step.title}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 6. WHY CHOOSE MAHA LAKSHMI CTA BANNER */}
      <section className="relative bg-parchment-cream overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 sm:py-16 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-6 space-y-4">
            <div className="flex items-center gap-2.5">
              <LotusGlyph className="w-8 h-5 shrink-0" color="#570909" />
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#3B0505]">
                Why Choose Maha Lakshmi?
              </h2>
            </div>
            <p className="text-sm sm:text-base text-[#3B0505]/85 leading-relaxed">
              Because we believe in the power of fragrance to transform your mood, your space and
              your life. Our products are crafted with care, inspired by tradition and made for
              your well-being.
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link
                href="/products"
                className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full text-sm font-bold btn-gold-luxury"
              >
                <span>Explore Products</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <WhatsAppButton
                label="Enquire on WhatsApp"
                ctaLocation="about_bottom_cta"
                variant="maroon"
                size="md"
              />
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="rounded-3xl overflow-hidden border-2 border-[#D9A52E]/60 shadow-xl">
              <img
                src={bootstrap.banners?.promo?.image_url || '/images/banner-dhoop-plumeria.jpg'}
                alt="Traditional Brass Incense Burner and Plumeria"
                className="w-full h-56 sm:h-64 object-cover object-right"
              />
            </div>
          </div>
        </div>
      </section>
    </PublicShell>
  );
}
