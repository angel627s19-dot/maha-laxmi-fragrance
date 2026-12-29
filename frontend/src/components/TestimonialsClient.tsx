'use client';

import React, { useEffect, useState } from 'react';
import {
  Star,
  Users,
  ShieldCheck,
  Heart,
  Gem,
  Infinity as InfinityIcon,
  Send,
  CheckCircle2,
  Upload,
} from 'lucide-react';
import { PublicShell } from '@/components/PublicShell';
import { useBrand } from '@/context/BrandContext';
import { apiFetch } from '@/lib/api';
import type { Product, Testimonial } from '@/types';
import { LotusDivider, CornerMandalaOverlay, LotusGlyph } from '@/components/ornaments/LotusDivider';
import { WhatsAppButton } from '@/components/WhatsAppButton';

interface TestimonialsApiData {
  items: Testimonial[];
  summary: {
    total_reviews: number;
    average_rating: number;
    breakdown: Record<number, number>;
  };
}

export interface TestimonialsClientProps {
  initialReviews: Testimonial[];
  initialSummary: {
    total_reviews: number;
    average_rating: number;
  };
  initialProducts: Product[];
  serverLoaded: boolean;
}

export function TestimonialsClient({
  initialReviews,
  initialSummary,
  initialProducts,
  serverLoaded,
}: TestimonialsClientProps) {
  const { bootstrap } = useBrand();
  const [reviews, setReviews] = useState<Testimonial[]>(initialReviews);
  const [summary, setSummary] = useState(initialSummary);
  const [products, setProducts] = useState<Product[]>(initialProducts);

  // Submission Form State
  const [name, setName] = useState('');
  const [city, setCity] = useState('');
  const [rating, setRating] = useState(5);
  const [productId, setProductId] = useState('');
  const [reviewText, setReviewText] = useState('');
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submitMessage, setSubmitMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  useEffect(() => {
    setReviews(initialReviews);
  }, [initialReviews]);

  useEffect(() => {
    setSummary(initialSummary);
  }, [initialSummary]);

  useEffect(() => {
    setProducts(initialProducts);
  }, [initialProducts]);

  const loadTestimonials = () => {
    apiFetch<TestimonialsApiData>('/public/testimonials')
      .then((res) => {
        if (res.items?.length) setReviews(res.items);
        if (res.summary) {
          setSummary({
            total_reviews: res.summary.total_reviews,
            average_rating: res.summary.average_rating,
          });
        }
      })
      .catch(() => {});
  };

  useEffect(() => {
    if (serverLoaded) return;
    loadTestimonials();
    apiFetch<{ items: Product[] }>('/public/products?limit=30')
      .then((res) => {
        if (res.items?.length) setProducts(res.items);
      })
      .catch(() => {});
  }, [serverLoaded]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setSubmitMessage(null);
    try {
      const formData = new FormData();
      formData.append('customer_name', name.trim());
      formData.append('customer_city', city.trim());
      formData.append('rating', String(rating));
      formData.append('review_text', reviewText.trim());
      if (productId) formData.append('product_id', productId);
      if (photoFile) formData.append('photo', photoFile);

      const res = await fetch('/api/public/testimonials', {
        method: 'POST',
        body: formData,
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.message || 'Unable to submit review.');
      }

      setSubmitMessage({ type: 'success', text: json.message });
      setName('');
      setCity('');
      setRating(5);
      setProductId('');
      setReviewText('');
      setPhotoFile(null);
      loadTestimonials();
    } catch (err: unknown) {
      setSubmitMessage({
        type: 'error',
        text: err instanceof Error ? err.message : 'Unable to submit review right now.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  const banner = bootstrap.banners?.testimonials;
  const displayRating = summary.average_rating ? summary.average_rating.toFixed(1) : '4.8';

  return (
    <PublicShell>
      {/* 1. TESTIMONIALS HERO (Matching Reference Layout) */}
      <section className="relative bg-[#250303] text-[#FFF8E9] overflow-hidden border-b-2 border-[#D9A52E]/50">
        <div className="absolute inset-0">
          <img
            src={banner?.image_url || '/images/hero-home-banner.jpg'}
            alt="Maha Lakshmi Divine Fragrances Testimonials"
            className="w-full h-full object-cover object-center sm:object-right"
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                'linear-gradient(90deg, rgba(37,3,3,0.95) 0%, rgba(59,5,5,0.84) 44%, rgba(37,3,3,0.22) 100%)',
            }}
          />
        </div>
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 py-14 sm:py-20">
          <div className="max-w-lg text-center sm:text-left space-y-3">
            <div className="inline-flex items-center gap-3 text-xs sm:text-sm font-semibold tracking-[0.22em] uppercase text-[#FFF0D2]">
              <span className="h-[1px] w-8 bg-[#D9A52E]" />
              <span>{banner?.title || 'TESTIMONIALS'}</span>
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
              {banner?.subtitle || 'Real Stories. Real Happiness.'}
            </p>
            <div className="pt-2 flex justify-center sm:justify-start">
              <LotusGlyph className="w-10 h-6" color="#F2CF77" />
            </div>
          </div>
        </div>
      </section>

      {/* 2. CREAM TRUST METRICS BAR (4.8/5 Laurel + Stats + Quote) */}
      <section className="relative bg-parchment-cream border-b border-[#D9A52E]/45">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
          <div className="card-luxury-cream rounded-2xl p-5 sm:p-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-6 items-center text-center divide-y sm:divide-y-0 lg:divide-x divide-[#D9A52E]/35">
            {/* Laurel Rating Badge */}
            <div className="flex flex-col items-center justify-center py-1">
              <div className="relative inline-flex items-center gap-2 px-3 py-1">
                <span className="text-[#D9A52E] text-2xl select-none" aria-hidden="true">🌿</span>
                <div>
                  <div className="font-display text-3xl font-extrabold text-[#3B0505]">
                    {displayRating}<span className="text-lg font-bold text-[#6F4314]">/5</span>
                  </div>
                  <div className="flex gap-0.5 justify-center text-[#D9A52E] my-1">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star key={i} className="w-3.5 h-3.5 fill-[#D9A52E]" />
                    ))}
                  </div>
                </div>
                <span className="text-[#D9A52E] text-2xl -scale-x-100 select-none" aria-hidden="true">🌿</span>
              </div>
              <span className="text-[11px] font-semibold text-[#6F4314]">
                Based on 10,000+ Reviews ({summary.total_reviews} Featured)
              </span>
            </div>

            <div className="flex flex-col items-center justify-center pt-3 sm:pt-0">
              <Users className="w-7 h-7 text-[#3B0505] mb-1" />
              <div className="font-display text-xl font-extrabold text-[#3B0505]">10,000+</div>
              <div className="text-xs font-medium text-[#6F4314]">Happy Customers</div>
            </div>

            <div className="flex flex-col items-center justify-center pt-3 sm:pt-0">
              <ShieldCheck className="w-7 h-7 text-[#3B0505] mb-1" />
              <div className="font-display text-xl font-extrabold text-[#3B0505]">100%</div>
              <div className="text-xs font-medium text-[#6F4314]">Trusted Brand</div>
            </div>

            <div className="flex flex-col items-center justify-center pt-3 sm:pt-0">
              <Heart className="w-7 h-7 text-[#3B0505] fill-[#3B0505] mb-1" />
              <div className="font-display text-xl font-extrabold text-[#3B0505]">98%</div>
              <div className="text-xs font-medium text-[#6F4314]">Customer Satisfaction</div>
            </div>

            <div className="flex flex-col items-center justify-center pt-3 sm:pt-0 lg:pl-4">
              <blockquote className="font-display italic text-base sm:text-lg font-bold text-[#3B0505] leading-snug">
                &ldquo;Your Trust<br />Our Biggest Reward&rdquo;
              </blockquote>
              <span className="mt-2 h-[1.5px] w-14 bg-gradient-to-r from-transparent via-[#D9A52E] to-transparent" />
            </div>
          </div>
        </div>
      </section>

      {/* 3. WHAT OUR CUSTOMERS SAY? — 3x2 CREAM TESTIMONIAL GRID */}
      <section className="relative bg-parchment-cream py-12 sm:py-16 border-b border-[#D9A52E]/40">
        <CornerMandalaOverlay variant="light" />
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6">
          <LotusDivider
            title="What Our Customers Say?"
            subtitle="Hear from our valued customers who love Maha Lakshmi"
            variant="light"
            className="mb-10"
          />

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
            {reviews.map((rev) => (
              <article
                key={rev.id}
                className="relative card-luxury-cream rounded-2xl p-5 sm:p-6 flex items-center gap-4 hover:-translate-y-0.5 transition-transform"
              >
                <div className="shrink-0">
                  <img
                    src={rev.customer_photo_url || '/images/testimonials/rahul-sharma.jpg'}
                    alt={rev.customer_name}
                    className="w-20 h-20 sm:w-22 sm:h-22 rounded-full object-cover border-2 border-[#D9A52E] shadow-md"
                  />
                </div>

                <div className="min-w-0 flex-1 relative">
                  <span
                    className="absolute -top-4 -left-2 font-display text-5xl text-[#D9A52E]/35 select-none pointer-events-none leading-none"
                    aria-hidden="true"
                  >
                    &ldquo;
                  </span>
                  <p className="relative z-10 text-xs sm:text-sm text-[#3B0505] italic leading-relaxed">
                    &ldquo;{rev.review_text}&rdquo;
                  </p>
                  <div className="mt-2.5 flex items-center gap-0.5 text-[#D9A52E]">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star
                        key={i}
                        className={`w-3.5 h-3.5 ${
                          i < rev.rating ? 'fill-[#D9A52E] text-[#D9A52E]' : 'text-[#3B0505]/25'
                        }`}
                      />
                    ))}
                  </div>
                  <div className="mt-1 text-xs font-bold text-[#3B0505]">
                    {rev.customer_name}{' '}
                    <span className="font-medium text-[#6F4314]">• {rev.customer_city}</span>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 4. MAROON CTA STRIP + DIYA (Non-Ecommerce Enquire on WhatsApp) */}
      <section className="relative bg-mandala-maroon text-[#FFF8E9] border-b border-[#D9A52E]/45 overflow-hidden">
        <CornerMandalaOverlay variant="dark" />
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 py-8 sm:py-10 flex flex-col lg:flex-row items-center justify-between gap-6">
          <div className="text-center lg:text-left">
            <h2 className="font-display italic text-2xl sm:text-3xl font-bold text-[#F2CF77] leading-snug">
              Join Thousands of Happy Customers<br />and Experience the Divine Fragrance!
            </h2>
          </div>

          <WhatsAppButton
            label="Enquire on WhatsApp"
            ctaLocation="testimonials_cta_banner"
            variant="gold"
            size="lg"
          />

          <div className="hidden md:block w-56 h-24 rounded-2xl overflow-hidden border border-[#D9A52E]/50 shadow-lg shrink-0">
            <img
              src="/images/showcase/testimonials-diya-cta.jpg"
              alt="Brass Diya and Plumeria"
              className="w-full h-full object-cover"
            />
          </div>
        </div>
      </section>

      {/* 5. 4-PILLAR TRUST BAR */}
      <section className="bg-parchment-cream py-8 border-b border-[#D9A52E]/40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="card-luxury-cream rounded-2xl p-5 grid grid-cols-2 lg:grid-cols-4 gap-5 text-center divide-y sm:divide-y-0 lg:divide-x divide-[#D9A52E]/35">
            <div className="flex flex-col items-center gap-1.5 py-1">
              <LotusGlyph className="w-8 h-5" color="#3B0505" />
              <span className="text-xs sm:text-sm font-bold text-[#3B0505]">Pure &amp; Natural Ingredients</span>
            </div>
            <div className="flex flex-col items-center gap-1.5 py-1">
              <Gem className="w-6 h-6 text-[#3B0505]" />
              <span className="text-xs sm:text-sm font-bold text-[#3B0505]">Premium Quality</span>
            </div>
            <div className="flex flex-col items-center gap-1.5 py-1">
              <InfinityIcon className="w-6 h-6 text-[#3B0505]" />
              <span className="text-xs sm:text-sm font-bold text-[#3B0505]">Long Lasting Fragrance</span>
            </div>
            <div className="flex flex-col items-center gap-1.5 py-1">
              <ShieldCheck className="w-6 h-6 text-[#3B0505]" />
              <span className="text-xs sm:text-sm font-bold text-[#3B0505]">Safe for All Family Members</span>
            </div>
          </div>
        </div>
      </section>

      {/* 6. SUBMIT YOUR REVIEW FORM */}
      <section id="submit-review" className="relative bg-parchment-cream py-12 sm:py-16">
        <CornerMandalaOverlay variant="light" />
        <div className="relative z-10 max-w-3xl mx-auto px-4 sm:px-6">
          <LotusDivider
            title="Share Your Divine Experience"
            subtitle="Tell us how Maha Lakshmi Divine Fragrances enhances your home, office, or pooja room."
            variant="light"
            className="mb-8"
          />

          <form onSubmit={handleSubmit} className="card-luxury-cream rounded-3xl p-6 sm:p-8 space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#570909] mb-1.5">
                  Your Full Name *
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g., Priya Deshmukh"
                  className="w-full px-4 py-2.5 rounded-xl bg-[#FFFDF7] border border-[#D9A52E]/55 text-sm text-[#250303] focus:outline-none focus:border-[#570909]"
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#570909] mb-1.5">
                  City *
                </label>
                <input
                  type="text"
                  required
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder="e.g., Sangli, Pune, Mumbai"
                  className="w-full px-4 py-2.5 rounded-xl bg-[#FFFDF7] border border-[#D9A52E]/55 text-sm text-[#250303] focus:outline-none focus:border-[#570909]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#570909] mb-1.5">
                  Your Rating *
                </label>
                <div className="flex items-center gap-2 py-2">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setRating(star)}
                      aria-label={`Rate ${star} stars`}
                      className="cursor-pointer transition-transform hover:scale-110"
                    >
                      <Star
                        className={`w-7 h-7 ${
                          star <= rating ? 'fill-[#D9A52E] text-[#D9A52E]' : 'text-[#3B0505]/25'
                        }`}
                      />
                    </button>
                  ))}
                  <span className="ml-2 text-xs font-semibold text-[#570909]">{rating}/5 Stars</span>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#570909] mb-1.5">
                  Fragrance Used (Optional)
                </label>
                <select
                  value={productId}
                  onChange={(e) => setProductId(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl bg-[#FFFDF7] border border-[#D9A52E]/55 text-sm text-[#250303] focus:outline-none focus:border-[#570909]"
                >
                  <option value="">General Brand Experience</option>
                  {products.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name} ({p.name_hindi})
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-[#570909] mb-1.5">
                Your Review *
              </label>
              <textarea
                required
                rows={4}
                minLength={10}
                value={reviewText}
                onChange={(e) => setReviewText(e.target.value)}
                placeholder="Share your experience with Maha Lakshmi Divine Fragrances..."
                className="w-full px-4 py-2.5 rounded-xl bg-[#FFFDF7] border border-[#D9A52E]/55 text-sm text-[#250303] focus:outline-none focus:border-[#570909]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-[#570909] mb-1.5">
                Your Photo (Optional — JPG/PNG/WEBP)
              </label>
              <label className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#FFF0D2] border border-[#D9A52E]/55 text-xs font-semibold text-[#3B0505] cursor-pointer hover:bg-[#F2CF77]/35">
                <Upload className="w-4 h-4" />
                <span>{photoFile ? photoFile.name : 'Choose Photo'}</span>
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={(e) => setPhotoFile(e.target.files?.[0] || null)}
                  className="hidden"
                />
              </label>
            </div>

            {submitMessage && (
              <div
                className={`p-3.5 rounded-xl text-sm flex items-center gap-2 ${
                  submitMessage.type === 'success'
                    ? 'bg-emerald-50 text-emerald-900 border border-emerald-300'
                    : 'bg-rose-50 text-rose-900 border border-rose-300'
                }`}
              >
                {submitMessage.type === 'success' && <CheckCircle2 className="w-4 h-4 shrink-0" />}
                <span>{submitMessage.text}</span>
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center gap-2 px-7 py-3 rounded-full text-sm font-bold btn-maroon-luxury cursor-pointer disabled:opacity-60"
              >
                <Send className="w-4 h-4 text-[#F2CF77]" />
                <span>{submitting ? 'Submitting...' : 'Submit Review'}</span>
              </button>

              <WhatsAppButton label="Enquire on WhatsApp" ctaLocation="testimonials_form" />
            </div>
          </form>
        </div>
      </section>
    </PublicShell>
  );
}
