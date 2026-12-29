'use client';

import React, { Suspense, useEffect, useRef, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import {
  Search,
  Sparkles,
  Shirt,
  Wind,
  Flame,
  Crown,
  Home,
  Building2,
  Car,
  SlidersHorizontal,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { PublicShell } from '@/components/PublicShell';
import { useBrand } from '@/context/BrandContext';
import { apiFetch } from '@/lib/api';
import { FALLBACK_PRODUCTS } from '@/lib/fallback-data';
import type { Category, Product } from '@/types';
import { ProductCard } from '@/components/ProductCard';
import { LotusDivider, CornerMandalaOverlay, LotusGlyph } from '@/components/ornaments/LotusDivider';
import { WhatsAppButton } from '@/components/WhatsAppButton';

interface ProductsResponse {
  items: Product[];
  categories: Category[];
  pagination: {
    total: number;
    page: number;
    limit: number;
    total_pages: number;
  };
}

function CategoryIcon({ slug }: { slug: string }) {
  switch (slug) {
    case 'fabric-spray':
      return <Shirt className="w-4 h-4" />;
    case 'air-freshener':
      return <Wind className="w-4 h-4" />;
    case 'spiritual-series':
      return <Flame className="w-4 h-4" />;
    case 'premium-range':
      return <Crown className="w-4 h-4" />;
    default:
      return <Sparkles className="w-4 h-4" />;
  }
}

export interface ProductsClientProps {
  initialProducts: Product[];
  initialCategories: Category[];
  initialTotal: number;
  initialTotalPages: number;
  initialCategory: string;
  initialSearch: string;
  initialSort: string;
  initialPage: number;
  serverLoaded: boolean;
}

function ProductsCatalogContent({
  initialProducts,
  initialCategories,
  initialTotal,
  initialTotalPages,
  initialCategory,
  initialSearch,
  initialSort,
  initialPage,
  serverLoaded,
}: ProductsClientProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { bootstrap } = useBrand();

  const [selectedCategory, setSelectedCategory] = useState(initialCategory);
  const [searchTerm, setSearchTerm] = useState(initialSearch);
  const [debouncedSearch, setDebouncedSearch] = useState(initialSearch);
  const [sortBy, setSortBy] = useState(initialSort);
  const [page, setPage] = useState(initialPage);
  const [loading, setLoading] = useState(false);

  const [products, setProducts] = useState<Product[]>(initialProducts);
  const [categories, setCategories] = useState<Category[]>(
    initialCategories.length ? initialCategories : bootstrap.categories || []
  );
  const [totalPages, setTotalPages] = useState(initialTotalPages);
  const [totalItems, setTotalItems] = useState(initialTotal);
  const skipInitialFetchRef = useRef(serverLoaded);

  // Sync URL query params into state when navigating via dropdown or search bar
  useEffect(() => {
    const nextCat = searchParams.get('category') || 'all';
    const nextQ = searchParams.get('search') || '';
    const nextSort = searchParams.get('sort') || initialSort;
    const nextPage = Math.max(1, Number(searchParams.get('page') || initialPage) || 1);
    setSelectedCategory(nextCat);
    setSearchTerm(nextQ);
    setDebouncedSearch(nextQ);
    setSortBy(nextSort);
    setPage(nextPage);
  }, [searchParams, initialSort, initialPage]);

  useEffect(() => {
    if (searchTerm === debouncedSearch) return;
    const timer = setTimeout(() => {
      setDebouncedSearch(searchTerm);
      setPage(1);
    }, 300);
    return () => clearTimeout(timer);
  }, [searchTerm, debouncedSearch]);

  useEffect(() => {
    if (
      skipInitialFetchRef.current &&
      selectedCategory === initialCategory &&
      debouncedSearch === initialSearch &&
      sortBy === initialSort &&
      page === initialPage
    ) {
      skipInitialFetchRef.current = false;
      return;
    }
    skipInitialFetchRef.current = false;

    let active = true;
    setLoading(true);
    const params = new URLSearchParams();
    if (selectedCategory && selectedCategory !== 'all') params.set('category', selectedCategory);
    if (debouncedSearch.trim()) params.set('search', debouncedSearch.trim());
    params.set('sort', sortBy);
    params.set('page', String(page));
    params.set('limit', '12');

    apiFetch<ProductsResponse>(`/public/products?${params.toString()}`)
      .then((res) => {
        if (!active) return;
        setProducts(res.items);
        if (res.categories?.length) setCategories(res.categories);
        setTotalPages(res.pagination.total_pages);
        setTotalItems(res.pagination.total);
      })
      .catch(() => {
        if (!active) return;
        // Client-side filter fallback if API unavailable
        let filtered = [...FALLBACK_PRODUCTS];
        if (selectedCategory !== 'all') {
          filtered = filtered.filter((p) => p.category_slug === selectedCategory);
        }
        if (debouncedSearch.trim()) {
          const q = debouncedSearch.toLowerCase();
          filtered = filtered.filter(
            (p) =>
              p.name.toLowerCase().includes(q) ||
              p.name_hindi.toLowerCase().includes(q) ||
              p.short_description.toLowerCase().includes(q)
          );
        }
        setProducts(filtered);
        setTotalItems(filtered.length);
        setTotalPages(1);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [selectedCategory, debouncedSearch, sortBy, page]);

  const handleCategoryChange = (slug: string) => {
    setSelectedCategory(slug);
    setPage(1);
    const params = new URLSearchParams();
    if (slug !== 'all') params.set('category', slug);
    if (searchTerm.trim()) params.set('search', searchTerm.trim());
    const qs = params.toString();
    router.replace(qs ? `/products?${qs}` : '/products', { scroll: false });
  };

  const banner = bootstrap.banners?.products;

  return (
    <>
      {/* 1. OUR PRODUCTS HERO */}
      <section className="relative bg-[#250303] text-[#FFF8E9] overflow-hidden border-b-2 border-[#D9A52E]/50">
        <div className="absolute inset-0">
          <img
            src={banner?.image_url || '/images/hero-home-banner.jpg'}
            alt="Our Products Maha Lakshmi"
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
              <span>{banner?.title || 'OUR PRODUCTS'}</span>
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
            <p className="font-display italic text-base sm:text-lg text-[#FFF0D2]/95">
              {banner?.subtitle || 'Premium Fragrances for a Fresher & Happier Life'}
            </p>
            <div className="pt-2 flex justify-center sm:justify-start">
              <LotusGlyph className="w-10 h-6" color="#F2CF77" />
            </div>
          </div>
        </div>
      </section>

      {/* 2. CATEGORY TABS + SEARCH + SORT + SHOWCASE GRID */}
      <section className="relative bg-parchment-cream py-10 sm:py-14 border-b border-[#D9A52E]/40">
        <CornerMandalaOverlay variant="light" />
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 space-y-8">
          {/* Category Filter Pills (matching Reference Image 6) */}
          <div className="flex flex-wrap items-center justify-center gap-2.5 sm:gap-3">
            <button
              type="button"
              onClick={() => handleCategoryChange('all')}
              className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                selectedCategory === 'all'
                  ? 'bg-[#3B0505] text-[#F2CF77] border border-[#D9A52E] shadow-md'
                  : 'bg-[#FFFDF7] text-[#3B0505] border border-[#D9A52E]/50 hover:bg-[#FFF0D2]'
              }`}
            >
              <LotusGlyph className="w-5 h-3.5" color={selectedCategory === 'all' ? '#F2CF77' : '#570909'} />
              <span>All Products</span>
            </button>

            {categories.map((cat) => {
              const active = selectedCategory === cat.slug;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => handleCategoryChange(cat.slug)}
                  className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                    active
                      ? 'bg-[#3B0505] text-[#F2CF77] border border-[#D9A52E] shadow-md'
                      : 'bg-[#FFFDF7] text-[#3B0505] border border-[#D9A52E]/50 hover:bg-[#FFF0D2]'
                  }`}
                >
                  <CategoryIcon slug={cat.slug} />
                  <span>{cat.name}</span>
                </button>
              );
            })}
          </div>

          {/* Search & Sort Toolbar */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-[#FFFDF7]/85 border border-[#D9A52E]/40 rounded-2xl p-3 sm:p-4 shadow-sm">
            <div className="relative flex-1 max-w-md">
              <Search className="w-4 h-4 text-[#7A5117] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search by Hindi or English fragrance name..."
                className="w-full pl-10 pr-4 py-2 rounded-full text-sm bg-[#FFF0D2]/70 border border-[#D9A52E]/45 text-[#250303] placeholder:text-[#7A5117]/70 focus:outline-none focus:border-[#570909] focus:bg-white"
              />
            </div>

            <div className="flex items-center justify-between sm:justify-end gap-3">
              <span className="text-xs font-medium text-[#6F4314]">
                Showing {products.length} of {totalItems} fragrances
              </span>
              <div className="inline-flex items-center gap-2">
                <SlidersHorizontal className="w-4 h-4 text-[#570909]" />
                <select
                  value={sortBy}
                  onChange={(e) => {
                    setSortBy(e.target.value);
                    setPage(1);
                  }}
                  aria-label="Sort products"
                  className="px-3.5 py-2 rounded-full text-xs sm:text-sm font-semibold bg-[#FFF0D2] border border-[#D9A52E]/55 text-[#3B0505] focus:outline-none cursor-pointer"
                >
                  <option value="featured">Featured First</option>
                  <option value="popular">Most Enquired</option>
                  <option value="newest">Latest Arrivals</option>
                  <option value="name">Name (A–Z)</option>
                  <option value="price_asc">Reference Price: Low–High</option>
                  <option value="price_desc">Reference Price: High–Low</option>
                </select>
              </div>
            </div>
          </div>

          {/* Product Grid */}
          {loading ? (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-4 sm:gap-5">
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="h-80 rounded-2xl bg-[#FFF0D2]/70 animate-pulse border border-[#D9A52E]/30" />
              ))}
            </div>
          ) : products.length === 0 ? (
            <div className="text-center py-14 px-4 card-luxury-cream rounded-3xl">
              <LotusGlyph className="w-12 h-8 mx-auto mb-3" color="#570909" />
              <h3 className="font-display text-2xl font-bold text-[#3B0505]">No matching fragrances found</h3>
              <p className="text-sm text-[#3B0505]/75 mt-1 mb-4">
                Try clearing your search filter or ask our team directly on WhatsApp for custom recommendations.
              </p>
              <div className="flex flex-wrap justify-center gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setSearchTerm('');
                    handleCategoryChange('all');
                  }}
                  className="px-5 py-2 rounded-full text-sm font-semibold btn-maroon-luxury cursor-pointer"
                >
                  Reset Filters
                </button>
                <WhatsAppButton label="Ask on WhatsApp" ctaLocation="products_empty" />
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-4 sm:gap-5">
              {products.map((product) => (
                <ProductCard key={product.id} product={product} ctaLocation="products_catalog" />
              ))}
            </div>
          )}

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-center gap-2 pt-4">
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="p-2 rounded-full border border-[#D9A52E]/60 bg-[#FFFDF7] text-[#3B0505] disabled:opacity-40 cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              {Array.from({ length: totalPages }).map((_, idx) => {
                const pNum = idx + 1;
                return (
                  <button
                    key={pNum}
                    type="button"
                    onClick={() => setPage(pNum)}
                    className={`w-9 h-9 rounded-full text-xs font-bold cursor-pointer ${
                      page === pNum
                        ? 'bg-[#3B0505] text-[#F2CF77] border border-[#D9A52E]'
                        : 'bg-[#FFFDF7] text-[#3B0505] border border-[#D9A52E]/45 hover:bg-[#FFF0D2]'
                    }`}
                  >
                    {pNum}
                  </button>
                );
              })}
              <button
                type="button"
                disabled={page >= totalPages}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                className="p-2 rounded-full border border-[#D9A52E]/60 bg-[#FFFDF7] text-[#3B0505] disabled:opacity-40 cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      </section>

      {/* 3. WHY OUR PRODUCTS BANNER */}
      <section className="relative bg-mandala-maroon text-[#FFF8E9] border-b border-[#D9A52E]/45 overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 sm:py-14 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-4 space-y-4">
            <div className="flex items-center gap-2.5">
              <LotusGlyph className="w-7 h-5" color="#F2CF77" />
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#F2CF77]">
                Why Our Products?
              </h2>
            </div>
            <ul className="space-y-3 text-sm">
              {[
                'Long Lasting Fragrance',
                'Premium Quality',
                'Natural & Safe',
                'Spiritual Essence',
              ].map((pt, i) => (
                <li key={i} className="flex items-center gap-3">
                  <span className="w-7 h-7 rounded-full bg-[#250303] border border-[#D9A52E] flex items-center justify-center text-[#F2CF77]">
                    <Sparkles className="w-3.5 h-3.5" />
                  </span>
                  <span className="text-[#FFF0D2] font-medium">{pt}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-4 text-center">
            <blockquote className="font-display italic text-xl sm:text-2xl font-bold text-[#F2CF77] leading-snug">
              &ldquo;Transform your space with the divine fragrance of Maha Lakshmi.&rdquo;
            </blockquote>
            <div className="mt-5 flex justify-center">
              <WhatsAppButton
                label="Get Personalized Suggestions"
                ctaLocation="products_why_banner"
                variant="gold"
              />
            </div>
          </div>

          <div className="lg:col-span-4">
            <div className="rounded-3xl overflow-hidden border border-[#D9A52E]/60 shadow-xl">
              <img
                src="/images/banner-dhoop-plumeria.jpg"
                alt="Divine Brass Censer and Plumeria"
                className="w-full h-52 object-cover object-right"
              />
            </div>
          </div>
        </div>
      </section>

      {/* 4. OUR PREMIUM RANGE (USE-CASE SHOWCASE) */}
      <section className="relative bg-parchment-cream py-12 sm:py-16">
        <CornerMandalaOverlay variant="light" />
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 text-center">
          <LotusDivider
            title="Our Premium Range"
            subtitle="A perfect blend of tradition and freshness"
            variant="light"
            className="mb-8"
          />

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 max-w-4xl mx-auto">
            {[
              { icon: Home, label: 'Home Freshness', slug: 'fabric-spray' },
              { icon: Building2, label: 'Office Productivity', slug: 'air-freshener' },
              { icon: Flame, label: 'Pooja Room Divinity', slug: 'spiritual-series' },
              { icon: Car, label: 'Car Freshness', slug: 'car-office-freshness' },
            ].map((item, i) => (
              <button
                key={i}
                type="button"
                onClick={() => handleCategoryChange(item.slug)}
                className="card-luxury-cream rounded-2xl p-5 flex flex-col items-center gap-3 hover:-translate-y-1 transition-transform cursor-pointer"
              >
                <div className="w-12 h-12 rounded-2xl bg-[#3B0505] text-[#F2CF77] flex items-center justify-center border border-[#D9A52E]">
                  <item.icon className="w-6 h-6" />
                </div>
                <span className="font-display font-bold text-sm sm:text-base text-[#3B0505]">
                  {item.label}
                </span>
              </button>
            ))}
          </div>

          <div className="mt-8 flex justify-center">
            <WhatsAppButton
              label="Enquire All Collections on WhatsApp"
              ctaLocation="products_bottom_cta"
              variant="maroon"
              size="lg"
            />
          </div>

          {/* Authentic Swamitva Sugandh Product Showcase Gallery */}
          <div className="mt-14 pt-10 border-t border-[#D9A52E]/40 text-left space-y-6">
            <LotusDivider
              title="Swamitva Sugandh — Official Showcase Gallery"
              subtitle="Crafted for Homes, Offices, Cars & Sacred Pooja Rooms"
              variant="light"
            />
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {[
                {
                  src: '/images/showcase/garden-6-bottles.jpg',
                  caption: 'Complete 6-Fragrance Collection',
                },
                {
                  src: '/images/showcase/duo-black-blue.jpg',
                  caption: 'Chandandivya & Sai Duwad Duo',
                },
                {
                  src: '/images/showcase/duo-green-orange.jpg',
                  caption: 'Shankarchandan & Avachand Duo',
                },
                {
                  src: '/images/showcase/duo-saffron-maroon.jpg',
                  caption: 'Swami Kasturi & Shri Datta Kasturi',
                },
              ].map((item, idx) => (
                <div
                  key={idx}
                  className="card-luxury-cream rounded-2xl overflow-hidden group"
                >
                  <div className="aspect-[4/3] overflow-hidden bg-[#250303]">
                    <img
                      src={item.src}
                      alt={item.caption}
                      loading="lazy"
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  </div>
                  <div className="p-3 text-center text-xs font-bold text-[#3B0505]">
                    {item.caption}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

export function ProductsClient(props: ProductsClientProps) {
  return (
    <PublicShell>
      <Suspense fallback={<div className="p-16 text-center text-[#3B0505]">Loading Maha Lakshmi Fragrances...</div>}>
        <ProductsCatalogContent {...props} />
      </Suspense>
    </PublicShell>
  );
}
