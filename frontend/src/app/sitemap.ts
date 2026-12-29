import type { MetadataRoute } from 'next';
import { FALLBACK_PRODUCTS } from '@/lib/fallback-data';

export const dynamic = 'force-dynamic';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = (process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000').replace(/\/$/, '');
  const backendOrigin = (process.env.BACKEND_INTERNAL_URL || 'http://127.0.0.1:8000').replace(/\/$/, '');

  let slugs: Array<{ slug: string; updated_at?: string }> = FALLBACK_PRODUCTS.map((p) => ({
    slug: p.slug,
  }));

  try {
    const res = await fetch(`${backendOrigin}/api/public/products?limit=48`, { cache: 'no-store' });
    if (res.ok) {
      const json = await res.json();
      if (json?.data?.items?.length) {
        slugs = json.data.items;
      }
    }
  } catch {
    // Fallback list during offline build
  }

  const staticRoutes = ['', '/about', '/products', '/why-us', '/testimonials', '/contact'].map(
    (route) => ({
      url: `${baseUrl}${route || '/'}`,
      lastModified: new Date(),
      changeFrequency: 'weekly' as const,
      priority: route === '' ? 1 : 0.85,
    })
  );

  const productRoutes = slugs.map((item) => ({
    url: `${baseUrl}/products/${item.slug}`,
    lastModified: item.updated_at ? new Date(item.updated_at) : new Date(),
    changeFrequency: 'weekly' as const,
    priority: 0.9,
  }));

  return [...staticRoutes, ...productRoutes];
}
