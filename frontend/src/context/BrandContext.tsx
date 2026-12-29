'use client';

import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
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
}: {
  children: React.ReactNode;
  initialBootstrap?: BootstrapData | null;
}) {
  const [bootstrap, setBootstrap] = useState<BootstrapData>(initialBootstrap || FALLBACK_BOOTSTRAP);
  const [isLoaded, setIsLoaded] = useState<boolean>(Boolean(initialBootstrap));

  const refreshBootstrap = useCallback(async () => {
    try {
      const data = await apiFetch<BootstrapData>('/public/bootstrap');
      if (data && data.settings) {
        setBootstrap(data);
        setIsLoaded(true);
      }
    } catch {
      // Keep fallback or existing data seamlessly
    }
  }, []);

  useEffect(() => {
    refreshBootstrap();
  }, [refreshBootstrap]);

  return (
    <BrandContext.Provider value={{ bootstrap, isLoaded, refreshBootstrap }}>
      {children}
    </BrandContext.Provider>
  );
}

export function useBrand() {
  return useContext(BrandContext);
}
