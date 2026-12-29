'use client';

import React from 'react';
import { MessageCircle } from 'lucide-react';
import { useBrand } from '@/context/BrandContext';
import type { Product } from '@/types';
import {
  buildWhatsappUrl,
  formatGeneralWhatsappMessage,
  formatProductWhatsappMessage,
  trackAnalyticsEvent,
} from '@/lib/whatsapp';

interface WhatsAppButtonProps {
  product?: Pick<Product, 'id' | 'category_id' | 'name' | 'name_hindi' | 'slug' | 'category_name'>;
  selectedSize?: string;
  customMessage?: string;
  label?: string;
  ctaLocation?: string;
  variant?: 'gold' | 'maroon' | 'green' | 'outline';
  size?: 'sm' | 'md' | 'lg';
  className?: string;
  forceShow?: boolean;
}

export function WhatsAppButton({
  product,
  selectedSize,
  customMessage,
  label = 'Enquire on WhatsApp',
  ctaLocation = 'button',
  variant = 'gold',
  size = 'md',
  className = '',
  forceShow = false,
}: WhatsAppButtonProps) {
  const { bootstrap } = useBrand();
  const wa = bootstrap.whatsapp;

  if (!forceShow && !Number(wa?.cta_buttons_enabled ?? 1)) {
    return null;
  }

  const message = customMessage
    ? customMessage
    : product
      ? formatProductWhatsappMessage(product, wa, selectedSize)
      : formatGeneralWhatsappMessage(wa);

  const href = buildWhatsappUrl(wa?.business_number, message);

  const sizeClasses = {
    sm: 'px-3.5 py-2 text-xs gap-1.5',
    md: 'px-5 py-2.5 text-sm gap-2',
    lg: 'px-7 py-3.5 text-base gap-2.5',
  }[size];

  const variantClasses = {
    gold: 'btn-gold-luxury font-semibold',
    maroon: 'btn-maroon-luxury font-semibold',
    green:
      'bg-[#1B8A4B] hover:bg-[#15723D] text-white border border-[#F2CF77]/60 shadow-md hover:shadow-lg font-semibold transition-all',
    outline:
      'border border-[#D9A52E] text-[#F2CF77] hover:bg-[#D9A52E] hover:text-[#250303] font-semibold transition-all',
  }[variant];

  const handleClick = () => {
    trackAnalyticsEvent({
      event_type: 'whatsapp_click',
      page_path: typeof window !== 'undefined' ? window.location.pathname : '/',
      product_id: product?.id ?? null,
      category_id: product?.category_id ?? null,
      cta_location: ctaLocation,
    });
  };

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      onClick={handleClick}
      className={`inline-flex items-center justify-center rounded-full whitespace-nowrap cursor-pointer ${sizeClasses} ${variantClasses} ${className}`}
    >
      <MessageCircle className={size === 'sm' ? 'w-3.5 h-3.5 shrink-0' : 'w-4 h-4 shrink-0'} />
      <span>{label}</span>
    </a>
  );
}
