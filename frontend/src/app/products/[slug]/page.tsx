import React from 'react';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { PublicShell } from '@/components/PublicShell';
import { ProductDetailView } from '@/components/ProductDetailView';
import { FALLBACK_PRODUCTS } from '@/lib/fallback-data';
import { fetchServerBootstrap } from '@/lib/server-api';
import type { Product } from '@/types';

export const dynamic = 'force-dynamic';

interface DetailApiPayload {
  success: boolean;
  data?: {
    product: Product;
    related_products: Product[];
  };
}

async function fetchProductBySlug(slug: string): Promise<{ product: Product; related: Product[] } | null> {
  const backendOrigin = (process.env.BACKEND_INTERNAL_URL || 'http://127.0.0.1:8000').replace(/\/$/, '');
  try {
    const res = await fetch(`${backendOrigin}/api/public/products/${encodeURIComponent(slug)}`, {
      cache: 'no-store',
    });
    if (res.ok) {
      const json = (await res.json()) as DetailApiPayload;
      if (json.success && json.data?.product) {
        return {
          product: json.data.product,
          related: json.data.related_products || [],
        };
      }
    }
    if (res.status === 404) {
      return null;
    }
  } catch {
    // Fallback if backend is unreachable during static checks
  }

  const fb = FALLBACK_PRODUCTS.find((p) => p.slug === slug);
  if (!fb) return null;
  return {
    product: fb,
    related: FALLBACK_PRODUCTS.filter((p) => p.slug !== slug).slice(0, 4),
  };
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const result = await fetchProductBySlug(slug);
  if (!result) {
    return { title: 'Product Not Found' };
  }
  const { product } = result;
  const title = product.meta_title || `${product.name} (${product.name_hindi})`;
  const description = product.meta_description || product.short_description;
  const ogImg = product.primary_image || '/images/hero-home-banner.jpg';

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      images: [{ url: ogImg }],
    },
  };
}

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [result, { data: bootstrap }] = await Promise.all([
    fetchProductBySlug(slug),
    fetchServerBootstrap(),
  ]);

  if (!result) {
    notFound();
  }

  const { product, related } = result;
  const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000').replace(/\/$/, '');
  const brandName = bootstrap.settings?.brand_name || 'Maha Lakshmi Divine Fragrances';

  // Clean Brand/Showcase Product Schema Markup (no checkout offer claims)
  const productJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: `${product.name} (${product.name_hindi})`,
    description: product.short_description,
    image: `${siteUrl}${product.primary_image || '/images/products/sai-duwad.jpg'}`,
    brand: {
      '@type': 'Brand',
      name: brandName,
    },
    category: product.category_name || 'Divine Fragrances',
    url: `${siteUrl}/products/${product.slug}`,
  };

  return (
    <PublicShell>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(productJsonLd) }}
      />
      <ProductDetailView product={product} relatedProducts={related} />
    </PublicShell>
  );
}
