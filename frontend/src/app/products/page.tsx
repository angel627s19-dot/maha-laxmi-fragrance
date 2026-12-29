import React from 'react';
import { ProductsClient } from '@/components/ProductsClient';
import { fetchServerProducts } from '@/lib/server-api';

export const dynamic = 'force-dynamic';

export default async function ProductsPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string; search?: string; sort?: string; page?: string }>;
}) {
  const sp = await searchParams;
  const category = sp.category || 'all';
  const search = sp.search || '';
  const sort = sp.sort || 'featured';
  const page = Math.max(1, Number(sp.page || 1) || 1);

  const data = await fetchServerProducts({ category, search, sort, page, limit: 12 });

  return (
    <ProductsClient
      initialProducts={data.items}
      initialCategories={data.categories}
      initialTotal={data.total}
      initialTotalPages={data.totalPages}
      initialCategory={category}
      initialSearch={search}
      initialSort={sort}
      initialPage={page}
      serverLoaded={data.fromServer}
    />
  );
}
