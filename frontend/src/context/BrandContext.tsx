'use client';

import React, { createContext, useContext, useEffect, useRef, useState, useCallback } from 'react';
import { usePathname } from 'next/navigation';
import type { BootstrapData } from '@/types';
import { FALLBACK_BOOTSTRAP } from '@/lib/fallback-data';
import { apiFetch } from '@/lib/api';

interface BrandContextValue {
  bootstrap: BootstrapData;
  isLoaded: boolean;
  refreshBootstrap: () => Promise<void>;
}

const BrandContext = createContext<BrandContextValue>({
  bootstrap: FALLBACK_BOOTSTRAP,
  isLoaded: false,
  refreshBootstrap: async () => {},
});

export function BrandProvider({
  children,
  initialBootstrap,
  initialFromServer = false,
}: {
  children: React.ReactNode;
  initialBootstrap?: BootstrapData | null;
  initialFromServer?: boolean;
}) {
  const pathname = usePathname();
  const [bootstrap, setBootstrap] = useState<BootstrapData>(initialBootstrap || FALLBACK_BOOTSTRAP);
  const [isLoaded, setIsLoaded] = useState<boolean>(Boolean(initialBootstrap && initialFromServer));
  const initialMountRef = useRef(true);

  useEffect(() => {
    if (initialBootstrap) {
      setBootstrap(initialBootstrap);
      if (initialFromServer) {
        setIsLoaded(true);
      }
    }
  }, [initialBootstrap, initialFromServer]);

  const refreshBootstrap = useCallback(async () => {
    try {
      const data = await apiFetch<BootstrapData>('/public/bootstrap');
      if (data && data.settings) {
        setBootstrap(data);
        setIsLoaded(true);
      }
    } catch {
      // Keep server-rendered or existing data seamlessly
    }
  }, []);

  useEffect(() => {
    if (initialMountRef.current) {
      initialMountRef.current = false;
      if (!initialFromServer) {
        refreshBootstrap();
      }
      return;
    }
    if (!pathname?.startsWith('/admin')) {
      refreshBootstrap();
    }
  }, [pathname, initialFromServer, refreshBootstrap]);

  useEffect(() => {
    const onPageShow = (event: PageTransitionEvent) => {
      if (event.persisted && !pathname?.startsWith('/admin')) {
        refreshBootstrap();
      }
    };
    window.addEventListener('pageshow', onPageShow);
    return () => window.removeEventListener('pageshow', onPageShow);
  }, [pathname, refreshBootstrap]);

  return (
    <BrandContext.Provider value={{ bootstrap, isLoaded, refreshBootstrap }}>
      {children}
    </BrandContext.Provider>
  );
}

export function useBrand() {
  return useContext(BrandContext);
}
