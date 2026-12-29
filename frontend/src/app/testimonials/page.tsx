import React from 'react';
import { TestimonialsClient } from '@/components/TestimonialsClient';
import { fetchServerProducts, fetchServerTestimonials } from '@/lib/server-api';

export const dynamic = 'force-dynamic';

export default async function TestimonialsPage() {
  const [testimonialsData, productsData] = await Promise.all([
    fetchServerTestimonials(),
    fetchServerProducts({ limit: 30 }),
  ]);

  return (
    <TestimonialsClient
      initialReviews={testimonialsData.items}
      initialSummary={testimonialsData.summary}
      initialProducts={productsData.items}
      serverLoaded={testimonialsData.fromServer && productsData.fromServer}
    />
  );
}
