import React from 'react';
import { HomeClient } from '@/components/HomeClient';
import { fetchServerHome } from '@/lib/server-api';

export const dynamic = 'force-dynamic';

export default async function HomePage() {
  const data = await fetchServerHome();

  return (
    <HomeClient
      initialProducts={data.products}
      initialTestimonials={data.testimonials}
      serverLoaded={data.fromServer}
    />
  );
}
