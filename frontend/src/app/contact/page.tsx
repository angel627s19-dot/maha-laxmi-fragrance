import React from 'react';
import { ContactClient } from '@/components/ContactClient';
import { fetchServerProducts } from '@/lib/server-api';

export const dynamic = 'force-dynamic';

export default async function ContactPage() {
  const data = await fetchServerProducts({ limit: 48 });

  return <ContactClient initialProducts={data.items} serverLoaded={data.fromServer} />;
}
