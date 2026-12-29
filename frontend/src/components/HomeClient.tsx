'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Gem,
  Leaf,
  Infinity as InfinityIcon,
  ShieldCheck,
  Sparkles,
  Sun,
  Star,
} from 'lucide-react';
import { PublicShell } from '@/components/PublicShell';
import { useBrand } from '@/context/BrandContext';
import { apiFetch } from '@/lib/api';
import type { Product, Testimonial } from '@/types';
import { LotusDivider, CornerMandalaOverlay, LotusGlyph } from '@/components/ornaments/LotusDivider';
import { ProductCard } from '@/components/ProductCard';
import { WhatsAppButton } from '@/components/WhatsAppButton';

interface HomeApiData {
  products: Product[];
  testimonials: Testimonial[];
}

export interface HomeClientProps {
  initialProducts: Product[];
  initialTestimonials: Testimonial[];
  serverLoaded: boolean;
}

export function HomeClient({
  initialProducts,
  initialTestimonials,
  serverLoaded,
}: HomeClientProps) {
  const { bootstrap } = useBrand();
  const [products, setProducts] = useState<Product[]>(initialProducts);
  const [testimonials, setTestimonials] = useState<Testimonial[]>(initialTestimonials);
  const [reviewSlide, setReviewSlide] = useState(0);
  const collectionRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setProducts(initialProducts);
  }, [initialProducts]);

  useEffect(() => {
    setTestimonials(initialTestimonials);
  }, [initialTestimonials]);

  useEffect(() => {
    if (serverLoaded) return;
    let active = true;
    apiFetch<HomeApiData>('/public/home')
      .then((res) => {
        if (!active) return;
        if (res.products?.length) setProducts(res.products);
        if (res.testimonials?.length) setTestimonials(res.testimonials);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [serverLoaded]);

  const heroSection = bootstrap.homepage_sections?.hero;
  const collectionSection = bootstrap.homepage_sections?.collection;
  const aboutSection = bootstrap.homepage_sections?.about;
  const whySection = bootstrap.homepage_sections?.why_us;
  const testimonialsSection = bootstrap.homepage_sections?.testimonials;
  const heroContent = (heroSection?.content as { secondary_cta_text?: string; highlights?: string[] } | null) || {};
  const whyContent = (whySection?.content as { quote?: string } | null) || {};
  const heroHighlights =
    Array.isArray(heroContent.highlights) && heroContent.highlights.length >= 3
      ? heroContent.highlights
      : ['Long Lasting Fragrance', 'Premium Quality', 'Natural Freshness'];

  const scrollCollection = (dir: 'left' | 'right') => {
    if (!collectionRef.current) return;
    const step = 320;
    collectionRef.current.scrollBy({
      left: dir === 'left' ? -step : step,
      behavior: 'smooth',
    });
  };

  const visibleTestimonials = (() => {
    if (testimonials.length <= 3) return testimonials;
    const out: Testimonial[] = [];
    for (let i = 0; i < 3; i++) {
      out.push(testimonials[(reviewSlide + i) % testimonials.length]);
    }
    return out;
  })();

  return (
    <PublicShell>
      {/* 1. PREMIUM HERO BANNER */}
      {Number(heroSection?.is_active ?? 1) === 1 && (
      <section className="relative bg-[#250303] text-[#FFF8E9] overflow-hidden border-b-2 border-[#D9A52E]/50">
        <div className="absolute inset-0">
          <img
            src={heroSection?.image_url || '/images/hero-home-banner.jpg'}
            alt={bootstrap.settings?.brand_name || 'Maha Lakshmi Divine Fragrances Collection'}
            className="w-full h-full object-cover object-center sm:object-right"
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                'linear-gradient(90deg, rgba(37,3,3,0.95) 0%, rgba(59,5,5,0.85) 42%, rgba(37,3,3,0.35) 75%, rgba(37,3,3,0.18) 100%)',
            }}
          />
        </div>

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 py-14 sm:py-20 lg:py-24">
          <div className="max-w-xl space-y-5">
            <div className="inline-flex items-center gap-3 text-xs sm:text-sm font-medium tracking-[0.16em] uppercase text-[#FFF0D2]">
              <span className="h-[1px] w-7 bg-[#D9A52E]" />
              <span>{heroSection?.title || 'Experience the Divine Fragrance'}</span>
              <span className="h-[1px] w-7 bg-[#D9A52E]" />
            </div>

            <div className="space-y-1.5">
              <h1 className="font-hindi text-5xl sm:text-6xl lg:text-7xl font-extrabold text-gold-gradient drop-shadow-[0_4px_14px_rgba(0,0,0,0.65)] leading-tight">
                महा लक्ष्मी
              </h1>
              <div className="flex items-center gap-3">
                <span className="h-[1.5px] w-10 bg-[#D9A52E]" />
                <p className="font-hindi text-xl sm:text-2xl font-semibold text-[#F2CF77]">
                  {bootstrap.settings?.brand_name_hindi || heroSection?.hindi_title || 'दिवाइन फ्रेग्रन्स'}
                </p>
                <span className="h-[1.5px] w-10 bg-[#D9A52E]" />
              </div>
            </div>

            <p className="font-hindi text-base sm:text-xl text-[#FFF0D2] font-medium">
              {heroSection?.subtitle || 'शुद्धता और सुगंध का अनोखा संगम'}
            </p>

            <p className="text-sm text-[#FFF0D2]/80 leading-relaxed max-w-md">
              {heroSection?.description ||
                'Crafted with pure spiritual essence, our luxury fabric sprays and air fresheners bring peace, positivity, and lasting temple freshness to your home and sacred spaces.'}
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <Link
                href={heroSection?.cta_link && heroSection.cta_link.startsWith('/') ? heroSection.cta_link : '/products'}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-full text-sm font-bold btn-maroon-luxury border border-[#D9A52E]"
              >
                <span>{heroContent.secondary_cta_text || 'Explore Products'}</span>
                <ArrowRight className="w-4 h-4 text-[#F2CF77]" />
              </Link>

              <WhatsAppButton
                label={heroSection?.cta_text || 'Enquire on WhatsApp'}
                ctaLocation="home_hero"
                variant="gold"
                size="md"
              />
            </div>

            {/* 3 Hero Highlights */}
            <div className="pt-4 grid grid-cols-3 gap-3 max-w-md border-t border-[#D9A52E]/25">
              <div className="flex items-center gap-2 text-xs text-[#FFF0D2]/90">
                <LotusGlyph className="w-5 h-4 shrink-0" color="#F2CF77" />
                <span className="leading-tight font-medium">{heroHighlights[0]}</span>
              </div>
              <div className="flex items-center gap-2 text-xs text-[#FFF0D2]/90">
                <ShieldCheck className="w-5 h-5 text-[#F2CF77] shrink-0" />
                <span className="leading-tight font-medium">{heroHighlights[1]}</span>
              </div>
              <div className="flex items-center gap-2 text-xs text-[#FFF0D2]/90">
                <Leaf className="w-5 h-5 text-[#F2CF77] shrink-0" />
                <span className="leading-tight font-medium">{heroHighlights[2]}</span>
              </div>
            </div>
          </div>
        </div>
      </section>
      )}

      {/* 2. OUR FRAGRANCE COLLECTION */}
      {Number(collectionSection?.is_active ?? 1) === 1 && (
      <section className="relative bg-parchment-cream py-12 sm:py-16 border-b border-[#D9A52E]/40">
        <CornerMandalaOverlay variant="light" />
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6">
          <LotusDivider
            title={collectionSection?.title || 'Our Fragrance Collection'}
            subtitle={collectionSection?.subtitle || 'Find your favourite fragrance'}
            variant="light"
            className="mb-8 sm:mb-10"
          />

          <div className="relative">
            <button
              type="button"
              onClick={() => scrollCollection('left')}
              aria-label="Previous products"
              className="hidden md:flex absolute -left-4 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-[#250303] text-[#F2CF77] border border-[#D9A52E] items-center justify-center shadow-lg hover:scale-105 transition-transform cursor-pointer"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>

            <div
              ref={collectionRef}
              className="flex gap-4 sm:gap-5 overflow-x-auto pb-3 snap-x snap-mandatory scroll-smooth [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
            >
              {products.map((product) => (
                <div
                  key={product.id}
                  className="snap-start shrink-0 w-[220px] sm:w-[235px] md:w-[245px]"
                >
                  <ProductCard product={product} compact ctaLocation="home_collection" />
                </div>
              ))}
            </div>

            <button
              type="button"
              onClick={() => scrollCollection('right')}
              aria-label="Next products"
              className="hidden md:flex absolute -right-4 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-[#250303] text-[#F2CF77] border border-[#D9A52E] items-center justify-center shadow-lg hover:scale-105 transition-transform cursor-pointer"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>

          <div className="mt-8 text-center">
            <Link
              href="/products"
              className="inline-flex items-center gap-2 px-7 py-2.5 rounded-full text-sm font-bold btn-maroon-luxury"
            >
              <span>View Full Showcase Catalog</span>
              <ArrowRight className="w-4 h-4 text-[#F2CF77]" />
            </Link>
          </div>
        </div>
      </section>
      )}

      {/* 3. ABOUT MAHA LAKSHMI SECTION */}
      {Number(aboutSection?.is_active ?? 1) === 1 && (
      <section className="relative bg-mandala-maroon text-[#FFF8E9] py-14 sm:py-18 border-b border-[#D9A52E]/45 overflow-hidden">
        <CornerMandalaOverlay variant="dark" />
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
            {/* Left Goddess Lakshmi Artwork */}
            <div className="lg:col-span-4 flex justify-center">
              <div className="relative rounded-3xl overflow-hidden border-2 border-[#D9A52E]/60 shadow-[0_12px_40px_rgba(0,0,0,0.55)] max-w-sm w-full">
                <img
                  src={aboutSection?.image_url || '/images/about-lakshmi-lotus.jpg'}
                  alt="Goddess Maha Lakshmi Divine Lotus Artwork"
                  className="w-full aspect-[4/3] object-cover"
                />
              </div>
            </div>

            {/* Center Story */}
            <div className="lg:col-span-5 space-y-4">
              <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#F2CF77]">
                {aboutSection?.title || 'About Maha Lakshmi'}
              </h2>
              <p className="text-sm sm:text-base text-[#FFF0D2]/90 leading-relaxed">
                {aboutSection?.description ||
                  'Maha Lakshmi Divine Fragrances brings you the pure essence of divinity with our premium fabric sprays and air fresheners. Infused with tradition, crafted with care – for a fresher, more positive and spiritual environment.'}
              </p>
              <div className="pt-2 flex flex-wrap items-center gap-3">
                <Link
                  href={aboutSection?.cta_link && aboutSection.cta_link.startsWith('/') ? aboutSection.cta_link : '/about'}
                  className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full text-sm font-semibold border border-[#D9A52E] text-[#F2CF77] bg-[#250303]/70 hover:bg-[#D9A52E] hover:text-[#250303] transition-colors"
                >
                  <span>{aboutSection?.cta_text || 'Know More'}</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <WhatsAppButton
                  label="Connect on WhatsApp"
                  ctaLocation="home_about"
                  variant="gold"
                  size="md"
                />
              </div>
            </div>

            {/* Right 3 Golden Pillars */}
            <div className="lg:col-span-3 lg:border-l lg:border-[#D9A52E]/35 lg:pl-8 space-y-5">
              <div className="flex items-center gap-3.5">
                <div className="w-11 h-11 rounded-full bg-[#250303] border border-[#D9A52E]/60 flex items-center justify-center shrink-0">
                  <Leaf className="w-5 h-5 text-[#F2CF77]" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-[#F2CF77]">Premium Quality Products</h3>
                  <p className="text-xs text-[#FFF0D2]/75">Crafted with fine aromatic extracts</p>
                </div>
              </div>
              <div className="flex items-center gap-3.5">
                <div className="w-11 h-11 rounded-full bg-[#250303] border border-[#D9A52E]/60 flex items-center justify-center shrink-0">
                  <Sun className="w-5 h-5 text-[#F2CF77]" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-[#F2CF77]">Long Lasting Fragrance</h3>
                  <p className="text-xs text-[#FFF0D2]/75">Enduring freshness across spaces</p>
                </div>
              </div>
              <div className="flex items-center gap-3.5">
                <div className="w-11 h-11 rounded-full bg-[#250303] border border-[#D9A52E]/60 flex items-center justify-center shrink-0">
                  <Sparkles className="w-5 h-5 text-[#F2CF77]" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-[#F2CF77]">Spiritual Essence</h3>
                  <p className="text-xs text-[#FFF0D2]/75">Inspired by sacred temple traditions</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
      )}

      {/* 4. WHY CHOOSE US */}
      {Number(whySection?.is_active ?? 1) === 1 && (
      <section className="relative bg-parchment-cream py-12 sm:py-16 border-b border-[#D9A52E]/40">
        <CornerMandalaOverlay variant="light" />
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6">
          <LotusDivider title={whySection?.title || 'Why Choose Us'} variant="light" className="mb-10" />

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-8 grid grid-cols-2 sm:grid-cols-4 gap-5">
              {[
                { icon: Gem, label: 'Premium Quality' },
                { icon: Leaf, label: 'Natural Fragrances' },
                { icon: InfinityIcon, label: 'Long Lasting Effect' },
                { icon: ShieldCheck, label: 'Trusted by Thousands' },
              ].map((item, idx) => (
                <div
                  key={idx}
                  className="flex flex-col items-center text-center p-4 rounded-2xl bg-[#FFFDF7]/80 border border-[#D9A52E]/35 shadow-sm hover:shadow-md transition-shadow"
                >
                  <div className="w-16 h-16 rounded-full bg-[#3B0505] border-2 border-[#D9A52E] flex items-center justify-center text-[#F2CF77] shadow-md mb-3">
                    <item.icon className="w-7 h-7" />
                  </div>
                  <h3 className="text-sm font-bold text-[#3B0505] leading-snug">{item.label}</h3>
                </div>
              ))}
            </div>

            <div className="lg:col-span-4">
              <div className="relative rounded-2xl p-6 bg-gradient-to-br from-[#FFFDF7] to-[#F7E3BA] border-2 border-[#D9A52E]/60 shadow-lg text-center">
                <LotusGlyph className="w-8 h-5 mx-auto mb-2" color="#570909" />
                <blockquote className="font-display italic text-lg sm:text-xl font-bold text-[#3B0505] leading-snug">
                  &ldquo;{whyContent.quote || whySection?.subtitle || 'Fragrance that brings peace, positivity and prosperity.'}&rdquo;
                </blockquote>
                <div className="mt-4">
                  <Link
                    href={whySection?.cta_link && whySection.cta_link.startsWith('/') ? whySection.cta_link : '/why-us'}
                    className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#570909] hover:text-[#D9A52E] transition-colors"
                  >
                    <span>{whySection?.cta_text || 'Discover Our Promise'}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
      )}

      {/* 5. WHAT OUR CUSTOMERS SAY (TESTIMONIALS CAROUSEL) */}
      {Number(testimonialsSection?.is_active ?? 1) === 1 && (
      <section className="relative bg-mandala-maroon text-[#FFF8E9] py-14 sm:py-16 overflow-hidden">
        <CornerMandalaOverlay variant="dark" />
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6">
          <LotusDivider
            title={testimonialsSection?.title || 'What Our Customers Say'}
            subtitle={testimonialsSection?.subtitle || 'Voices of satisfaction from homes and temples across India'}
            variant="dark"
            className="mb-10"
          />

          <div className="relative">
            {testimonials.length > 3 && (
              <button
                type="button"
                onClick={() =>
                  setReviewSlide((prev) => (prev - 1 + testimonials.length) % testimonials.length)
                }
                aria-label="Previous testimonial"
                className="hidden md:flex absolute -left-4 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-[#3B0505] text-[#F2CF77] border border-[#D9A52E] items-center justify-center shadow-lg hover:bg-[#D9A52E] hover:text-[#250303] transition-colors cursor-pointer"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
            )}

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {visibleTestimonials.map((rev) => (
                <div
                  key={rev.id}
                  className="rounded-2xl p-5 sm:p-6 bg-[#4A0808]/80 border border-[#D9A52E]/40 shadow-lg flex items-center gap-4"
                >
                  <img
                    src={rev.customer_photo_url || '/images/testimonials/rahul-sharma.jpg'}
                    alt={rev.customer_name}
                    className="w-16 h-16 rounded-full object-cover border-2 border-[#D9A52E] shrink-0"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="text-xs sm:text-sm text-[#FFF0D2]/90 italic leading-relaxed">
                      &ldquo;{rev.review_text}&rdquo;
                    </p>
                    <p className="mt-2 text-xs font-bold text-[#F2CF77]">
                      &ndash; {rev.customer_name}{' '}
                      <span className="font-normal text-[#FFF0D2]/70">• {rev.customer_city}</span>
                    </p>
                    <div className="mt-1.5 flex items-center gap-0.5 text-[#F2CF77]">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star
                          key={i}
                          className={`w-3.5 h-3.5 ${
                            i < rev.rating ? 'fill-[#F2CF77] text-[#F2CF77]' : 'text-[#FFF0D2]/30'
                          }`}
                        />
                      ))}
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {testimonials.length > 3 && (
              <button
                type="button"
                onClick={() => setReviewSlide((prev) => (prev + 1) % testimonials.length)}
                aria-label="Next testimonial"
                className="hidden md:flex absolute -right-4 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-[#3B0505] text-[#F2CF77] border border-[#D9A52E] items-center justify-center shadow-lg hover:bg-[#D9A52E] hover:text-[#250303] transition-colors cursor-pointer"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            )}
          </div>

          <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              href={testimonialsSection?.cta_link && testimonialsSection.cta_link.startsWith('/') ? testimonialsSection.cta_link : '/testimonials'}
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full text-xs sm:text-sm font-semibold border border-[#D9A52E] text-[#F2CF77] hover:bg-[#D9A52E] hover:text-[#250303] transition-colors"
            >
              <span>{testimonialsSection?.cta_text || 'Read All Reviews & Share Yours'}</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>
      )}
    </PublicShell>
  );
}
