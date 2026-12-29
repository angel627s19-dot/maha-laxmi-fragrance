import { cache } from 'react';
import type { BootstrapData, Category, Product, Testimonial } from '@/types';
import {
  FALLBACK_BOOTSTRAP,
  FALLBACK_PRODUCTS,
  FALLBACK_TESTIMONIALS,
} from '@/lib/fallback-data';

function getBackendOrigin(): string {
  return (process.env.BACKEND_INTERNAL_URL || 'http://127.0.0.1:8000').replace(/\/+$/, '');
}

interface ApiEnvelope<T> {
  success: boolean;
  message?: string;
  data?: T;
}

async function fetchServerJson<T>(path: string, timeoutMs = 9000): Promise<T | null> {
  const url = `${getBackendOrigin()}/api${path.startsWith('/') ? path : `/${path}`}`;
  try {
    const res = await fetch(url, {
      cache: 'no-store',
      headers: {
        Accept: 'application/json',
      },
      signal: AbortSignal.timeout(timeoutMs),
    });
    if (!res.ok) return null;
    const json = (await res.json()) as ApiEnvelope<T>;
    if (!json?.success || json.data === undefined) return null;
    return json.data;
  } catch {
    return null;
  }
}

export const fetchServerBootstrap = cache(async (): Promise<{
  data: BootstrapData;
  fromServer: boolean;
}> => {
  const data = await fetchServerJson<BootstrapData>('/public/bootstrap');
  if (data && data.settings && data.whatsapp) {
    return { data, fromServer: true };
  }
  return { data: FALLBACK_BOOTSTRAP, fromServer: false };
});

interface HomePayload {
  products?: Product[];
  testimonials?: Testimonial[];
}

export async function fetchServerHome(): Promise<{
  products: Product[];
  testimonials: Testimonial[];
  fromServer: boolean;
}> {
  const data = await fetchServerJson<HomePayload>('/public/home');
  if (data && (Array.isArray(data.products) || Array.isArray(data.testimonials))) {
    return {
      products: data.products?.length ? data.products : FALLBACK_PRODUCTS,
      testimonials: data.testimonials?.length ? data.testimonials : FALLBACK_TESTIMONIALS,
      fromServer: true,
    };
  }
  return {
    products: FALLBACK_PRODUCTS,
    testimonials: FALLBACK_TESTIMONIALS,
    fromServer: false,
  };
}

interface ProductsPayload {
  items: Product[];
  categories: Category[];
  pagination: {
    total: number;
    page: number;
    limit: number;
    total_pages: number;
  };
}

export async function fetchServerProducts(opts?: {
  category?: string;
  search?: string;
  sort?: string;
  page?: number;
  limit?: number;
}): Promise<{
  items: Product[];
  categories: Category[];
  total: number;
  totalPages: number;
  fromServer: boolean;
}> {
  const params = new URLSearchParams();
  if (opts?.category && opts.category !== 'all') params.set('category', opts.category);
  if (opts?.search?.trim()) params.set('search', opts.search.trim());
  params.set('sort', opts?.sort || 'featured');
  params.set('page', String(opts?.page || 1));
  params.set('limit', String(opts?.limit || 12));

  const data = await fetchServerJson<ProductsPayload>(`/public/products?${params.toString()}`);
  if (data && Array.isArray(data.items)) {
    return {
      items: data.items,
      categories: data.categories || FALLBACK_BOOTSTRAP.categories,
      total: data.pagination?.total ?? data.items.length,
      totalPages: data.pagination?.total_pages ?? 1,
      fromServer: true,
    };
  }

  let filtered = [...FALLBACK_PRODUCTS];
  if (opts?.category && opts.category !== 'all') {
    filtered = filtered.filter((p) => p.category_slug === opts.category);
  }
  if (opts?.search?.trim()) {
    const q = opts.search.trim().toLowerCase();
    filtered = filtered.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.name_hindi.toLowerCase().includes(q) ||
        p.short_description.toLowerCase().includes(q)
    );
  }
  return {
    items: filtered,
    categories: FALLBACK_BOOTSTRAP.categories,
    total: filtered.length,
    totalPages: 1,
    fromServer: false,
  };
}

interface TestimonialsPayload {
  items: Testimonial[];
  summary?: {
    total_reviews: number;
    average_rating: number;
  };
}

export async function fetchServerTestimonials(): Promise<{
  items: Testimonial[];
  summary: { total_reviews: number; average_rating: number };
  fromServer: boolean;
}> {
  const data = await fetchServerJson<TestimonialsPayload>('/public/testimonials');
  if (data && Array.isArray(data.items)) {
    return {
      items: data.items,
      summary: {
        total_reviews: data.summary?.total_reviews ?? data.items.length,
        average_rating: data.summary?.average_rating ?? 4.8,
      },
      fromServer: true,
    };
  }
  return {
    items: FALLBACK_TESTIMONIALS,
    summary: {
      total_reviews: FALLBACK_TESTIMONIALS.length,
      average_rating: 4.8,
    },
    fromServer: false,
  };
}
