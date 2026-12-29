'use client';

import React from 'react';
import Link from 'next/link';
import { Eye, Sparkles } from 'lucide-react';
import type { Product } from '@/types';
import { useBrand } from '@/context/BrandContext';
import { WhatsAppButton } from './WhatsAppButton';

export function ProductCard({
  product,
  compact = false,
  ctaLocation = 'product_card',
}: {
  product: Product;
  compact?: boolean;
  ctaLocation?: string;
}) {
  const { bootstrap } = useBrand();
  const globalShowPrices = bootstrap.settings?.global_show_prices !== '0';
  const showPrice = Boolean(product.show_price) && globalShowPrices && product.display_price !== null;

  return (
    <article className="group card-luxury-cream rounded-2xl overflow-hidden flex flex-col transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_14px_34px_rgba(59,5,5,0.16)]">
      {/* Product Photography Frame */}
      <Link
        href={`/products/${product.slug}`}
        className="relative block aspect-square overflow-hidden bg-[#FFF0D2] border-b border-[#D9A52E]/30"
      >
        <img
          src={product.primary_image || '/images/products/sai-duwad-real.jpg'}
          alt={`${product.name} (${product.name_hindi})`}
          loading="lazy"
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        {product.is_featured && (
          <span className="absolute top-2.5 left-2.5 inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-semibold uppercase tracking-wider bg-[#250303]/90 text-[#F2CF77] border border-[#D9A52E]/60 shadow">
            <Sparkles className="w-2.5 h-2.5" />
            Featured
          </span>
        )}
        {product.category_name && (
          <span className="absolute bottom-2.5 left-2.5 px-2.5 py-0.5 rounded-full text-[10px] font-medium bg-[#FFF8E9]/90 text-[#3B0505] border border-[#D9A52E]/40 backdrop-blur-sm">
            {product.category_name}
          </span>
        )}
      </Link>

      {/* Card Body */}
      <div className="p-3.5 sm:p-4 flex-1 flex flex-col text-center">
        <Link href={`/products/${product.slug}`} className="group/title">
          <h3 className="font-hindi text-lg sm:text-xl font-bold text-[#3B0505] group-hover/title:text-[#570909] transition-colors leading-snug">
            {product.name_hindi || product.name}
          </h3>
          <p className="text-xs sm:text-sm font-semibold text-[#6F4314] mt-0.5">
            {product.name}
          </p>
        </Link>

        {!compact && (
          <p className="text-xs text-[#3B0505]/75 mt-2 line-clamp-2 leading-relaxed">
            {product.short_description}
          </p>
        )}

        {/* Optional Admin-Controlled Reference Price */}
        {showPrice ? (
          <div className="mt-2.5 flex items-baseline justify-center gap-2">
            <span className="text-base sm:text-lg font-bold text-[#3B0505]">
              ₹{Number(product.display_price).toFixed(0)}
            </span>
            {product.compare_price && Number(product.compare_price) > Number(product.display_price) && (
              <span className="text-xs text-[#3B0505]/50 line-through">
                ₹{Number(product.compare_price).toFixed(0)}
              </span>
            )}
          </div>
        ) : (
          <div className="mt-2.5 text-[11px] font-medium text-[#7A5117]">
            Direct WhatsApp Enquiry
          </div>
        )}

        {/* Showcase Actions — NO Add to Cart */}
        <div className="mt-auto pt-3 flex flex-col gap-2">
          <WhatsAppButton
            product={product}
            size="sm"
            variant="gold"
            label="Enquire on WhatsApp"
            ctaLocation={ctaLocation}
            className="w-full"
          />
          <Link
            href={`/products/${product.slug}`}
            className="inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold text-[#3B0505] border border-[#D9A52E]/50 hover:bg-[#3B0505] hover:text-[#F2CF77] transition-colors"
          >
            <Eye className="w-3.5 h-3.5" />
            <span>View Details</span>
          </Link>
        </div>
      </div>
    </article>
  );
}
