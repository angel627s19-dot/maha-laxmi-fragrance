'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  ChevronRight,
  Share2,
  Check,
  Sparkles,
  Droplets,
  Clock,
  ShieldCheck,
  MessageCircle,
} from 'lucide-react';
import type { Product } from '@/types';
import { useBrand } from '@/context/BrandContext';
import { WhatsAppButton } from './WhatsAppButton';
import { ProductCard } from './ProductCard';
import { trackAnalyticsEvent } from '@/lib/whatsapp';
import { LotusDivider } from './ornaments/LotusDivider';

export function ProductDetailView({
  product,
  relatedProducts,
}: {
  product: Product;
  relatedProducts: Product[];
}) {
  const { bootstrap } = useBrand();
  const gallery =
    product.images && product.images.length > 0
      ? product.images
      : [{ id: 0, image_url: product.primary_image || '/images/products/sai-duwad.jpg', is_primary: 1, display_order: 1 }];

  const [selectedImage, setSelectedImage] = useState(gallery[0]?.image_url);
  const [selectedSize, setSelectedSize] = useState(
    product.available_sizes?.[1] || product.available_sizes?.[0] || '100 ml Classic Bottle'
  );
  const [copied, setCopied] = useState(false);

  const globalShowPrices = bootstrap.settings?.global_show_prices !== '0';
  const showPrice = Boolean(product.show_price) && globalShowPrices && product.display_price !== null;

  useEffect(() => {
    trackAnalyticsEvent({
      event_type: 'product_view',
      page_path: `/products/${product.slug}`,
      product_id: product.id,
      category_id: product.category_id,
      cta_location: 'product_detail_load',
    });
  }, [product.id, product.category_id, product.slug]);

  const handleShare = async () => {
    const shareUrl = typeof window !== 'undefined' ? window.location.href : '';
    trackAnalyticsEvent({
      event_type: 'share',
      page_path: `/products/${product.slug}`,
      product_id: product.id,
      cta_location: 'product_share',
    });
    if (navigator.share) {
      try {
        await navigator.share({
          title: `${product.name} (${product.name_hindi}) | Maha Lakshmi Divine Fragrances`,
          text: product.short_description,
          url: shareUrl,
        });
        return;
      } catch {
        // Fallback to copy
      }
    }
    if (navigator.clipboard && shareUrl) {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    }
  };

  return (
    <div className="bg-parchment-cream min-h-screen">
      {/* Breadcrumb Strip */}
      <div className="bg-[#FFF0D2] border-b border-[#D9A52E]/35">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 flex flex-wrap items-center gap-1.5 text-xs text-[#6F4314]">
          <Link href="/" className="hover:text-[#3B0505]">Home</Link>
          <ChevronRight className="w-3.5 h-3.5" />
          <Link href="/products" className="hover:text-[#3B0505]">Our Products</Link>
          {product.category_name && (
            <>
              <ChevronRight className="w-3.5 h-3.5" />
              <Link href={`/products?category=${product.category_slug}`} className="hover:text-[#3B0505]">
                {product.category_name}
              </Link>
            </>
          )}
          <ChevronRight className="w-3.5 h-3.5" />
          <span className="font-semibold text-[#3B0505]">{product.name}</span>
        </div>
      </div>

      {/* Main Showcase Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-10 sm:py-14">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          {/* Multi-Image Gallery */}
          <div className="lg:col-span-5 space-y-3">
            <div className="aspect-square rounded-3xl overflow-hidden border-2 border-[#D9A52E]/60 bg-[#FFFDF7] shadow-xl">
              <img
                src={selectedImage}
                alt={`${product.name} (${product.name_hindi})`}
                className="w-full h-full object-cover"
              />
            </div>

            {gallery.length > 1 && (
              <div className="flex gap-3 overflow-x-auto pb-1">
                {gallery.map((img) => (
                  <button
                    key={img.id}
                    type="button"
                    onClick={() => setSelectedImage(img.image_url)}
                    className={`w-20 h-20 rounded-xl overflow-hidden border-2 shrink-0 transition-all cursor-pointer ${
                      selectedImage === img.image_url
                        ? 'border-[#3B0505] ring-2 ring-[#D9A52E]'
                        : 'border-[#D9A52E]/40 opacity-75 hover:opacity-100'
                    }`}
                  >
                    <img src={img.image_url} alt={img.alt_text || product.name} className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Product Details & WhatsApp Conversion */}
          <div className="lg:col-span-7 space-y-6">
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                {product.category_name && (
                  <span className="px-3 py-1 rounded-full text-xs font-bold bg-[#3B0505] text-[#F2CF77] border border-[#D9A52E]/60">
                    {product.category_name}
                  </span>
                )}
                {product.is_featured && (
                  <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold bg-[#F2CF77]/35 text-[#3B0505] border border-[#D9A52E]">
                    <Sparkles className="w-3.5 h-3.5 text-[#9B6B11]" />
                    Bestseller Showcase
                  </span>
                )}
              </div>

              <h1 className="font-hindi text-3xl sm:text-4xl lg:text-5xl font-extrabold text-[#3B0505] pt-1">
                {product.name_hindi}
              </h1>
              <p className="font-display text-xl sm:text-2xl font-bold text-[#570909]">
                {product.name}
                {product.tagline && (
                  <span className="block sm:inline sm:ml-2 text-sm font-sans font-medium text-[#7A5117]">
                    — {product.tagline}
                  </span>
                )}
              </p>
            </div>

            {/* Optional Display Price (Admin Controlled) */}
            {showPrice ? (
              <div className="p-4 rounded-2xl bg-[#FFF0D2]/80 border border-[#D9A52E]/50 inline-flex items-baseline gap-3">
                <div>
                  <span className="block text-[11px] uppercase tracking-wider font-semibold text-[#7A5117]">
                    Indicative Reference Price
                  </span>
                  <div className="flex items-baseline gap-2.5">
                    <span className="text-2xl sm:text-3xl font-bold text-[#3B0505]">
                      ₹{Number(product.display_price).toFixed(0)}
                    </span>
                    {product.compare_price && Number(product.compare_price) > Number(product.display_price) && (
                      <span className="text-sm text-[#3B0505]/50 line-through">
                        ₹{Number(product.compare_price).toFixed(0)}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            ) : (
              <div className="p-3.5 rounded-2xl bg-[#FFF0D2]/80 border border-[#D9A52E]/50 text-xs sm:text-sm font-medium text-[#570909]">
                Enquire directly via WhatsApp for pack options, festive gifting, and pricing details.
              </div>
            )}

            <p className="text-sm sm:text-base text-[#3B0505]/90 leading-relaxed">
              {product.full_description}
            </p>

            {/* Available Sizes Selector */}
            {product.available_sizes && product.available_sizes.length > 0 && (
              <div className="space-y-2">
                <span className="block text-xs font-bold uppercase tracking-wider text-[#570909]">
                  Available Pack Sizes (Select for WhatsApp Enquiry)
                </span>
                <div className="flex flex-wrap gap-2">
                  {product.available_sizes.map((size) => (
                    <button
                      key={size}
                      type="button"
                      onClick={() => setSelectedSize(size)}
                      className={`px-4 py-2 rounded-full text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                        selectedSize === size
                          ? 'bg-[#3B0505] text-[#F2CF77] border border-[#D9A52E] shadow'
                          : 'bg-[#FFFDF7] text-[#3B0505] border border-[#D9A52E]/50 hover:bg-[#FFF0D2]'
                      }`}
                    >
                      {size}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Primary WhatsApp CTA + Share (NO ADD TO CART) */}
            <div className="pt-2 flex flex-wrap items-center gap-3">
              <WhatsAppButton
                product={product}
                selectedSize={selectedSize}
                label="Enquire on WhatsApp"
                ctaLocation="product_detail_primary"
                variant="green"
                size="lg"
                className="flex-1 sm:flex-none min-w-[240px]"
              />

              <button
                type="button"
                onClick={handleShare}
                className="inline-flex items-center gap-2 px-5 py-3.5 rounded-full text-sm font-semibold bg-[#FFFDF7] border border-[#D9A52E]/60 text-[#3B0505] hover:bg-[#FFF0D2] transition-colors cursor-pointer"
              >
                {copied ? <Check className="w-4 h-4 text-emerald-700" /> : <Share2 className="w-4 h-4" />}
                <span>{copied ? 'Link Copied!' : 'Share'}</span>
              </button>

              <Link
                href={`/contact?product=${encodeURIComponent(product.name)}`}
                className="inline-flex items-center gap-2 px-5 py-3.5 rounded-full text-sm font-semibold border border-[#3B0505]/30 text-[#3B0505] hover:bg-[#3B0505] hover:text-[#F2CF77] transition-colors"
              >
                <MessageCircle className="w-4 h-4" />
                <span>Send Form Enquiry</span>
              </Link>
            </div>

            {/* Fragrance Notes Pyramid */}
            {product.fragrance_notes && (
              <div className="card-luxury-cream rounded-2xl p-5 space-y-4">
                <h2 className="font-display text-lg font-bold text-[#3B0505] flex items-center gap-2">
                  <Droplets className="w-5 h-5 text-[#D9A52E]" />
                  <span>Fragrance Profile &amp; Notes</span>
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-sm">
                  {product.fragrance_notes.top && (
                    <div className="p-3 rounded-xl bg-[#FFFDF7] border border-[#D9A52E]/30">
                      <span className="text-[11px] font-bold uppercase text-[#7A5117] block">Top Notes</span>
                      <span className="font-medium text-[#3B0505]">{product.fragrance_notes.top}</span>
                    </div>
                  )}
                  {product.fragrance_notes.heart && (
                    <div className="p-3 rounded-xl bg-[#FFFDF7] border border-[#D9A52E]/30">
                      <span className="text-[11px] font-bold uppercase text-[#7A5117] block">Heart Notes</span>
                      <span className="font-medium text-[#3B0505]">{product.fragrance_notes.heart}</span>
                    </div>
                  )}
                  {product.fragrance_notes.base && (
                    <div className="p-3 rounded-xl bg-[#FFFDF7] border border-[#D9A52E]/30">
                      <span className="text-[11px] font-bold uppercase text-[#7A5117] block">Base Notes</span>
                      <span className="font-medium text-[#3B0505]">{product.fragrance_notes.base}</span>
                    </div>
                  )}
                </div>
                {product.fragrance_notes.longevity && (
                  <div className="flex items-center gap-2 text-xs font-semibold text-[#570909]">
                    <Clock className="w-4 h-4 text-[#D9A52E]" />
                    <span>Typical Longevity: {product.fragrance_notes.longevity}</span>
                  </div>
                )}
              </div>
            )}

            {/* Usage Instructions & Specifications */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {product.usage_instructions && (
                <div className="card-luxury-cream rounded-2xl p-5 space-y-2">
                  <h2 className="font-display text-base font-bold text-[#3B0505] flex items-center gap-2">
                    <ShieldCheck className="w-4 h-4 text-[#D9A52E]" />
                    <span>How to Use</span>
                  </h2>
                  <p className="text-xs sm:text-sm text-[#3B0505]/85 leading-relaxed">
                    {product.usage_instructions}
                  </p>
                </div>
              )}

              {product.specifications && product.specifications.length > 0 && (
                <div className="card-luxury-cream rounded-2xl p-5 space-y-2">
                  <h2 className="font-display text-base font-bold text-[#3B0505]">
                    Product Specifications
                  </h2>
                  <dl className="divide-y divide-[#D9A52E]/25 text-xs sm:text-sm">
                    {product.specifications.map((spec, idx) => (
                      <div key={idx} className="py-1.5 flex justify-between gap-3">
                        <dt className="text-[#7A5117] font-medium">{spec.label}</dt>
                        <dd className="text-[#3B0505] font-semibold text-right">{spec.value}</dd>
                      </div>
                    ))}
                  </dl>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Related Products */}
      {relatedProducts.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 pb-16 pt-6 border-t border-[#D9A52E]/35">
          <LotusDivider
            title="Related Divine Fragrances"
            subtitle="Explore complementary aromas crafted with tradition"
            variant="light"
            className="mb-8"
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {relatedProducts.map((rel) => (
              <ProductCard key={rel.id} product={rel} ctaLocation="product_detail_related" />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
