'use client';

import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { trackMetaEvent } from '@/lib/tracking';
import { BagItem, CURRENCY_ORDER, CurrencyCode, formatCurrency } from '@/lib/whatsapp';

const BAG_KEY = 'tba_atelier_bag_v3';
const CUR_KEY = 'tba_currency_v1';

interface AtelierContextValue {
  currency: CurrencyCode;
  setCurrency: (c: CurrencyCode) => void;
  cycleCurrency: () => void;
  formatPrice: (amountGhs: number) => string;
  bag: BagItem[];
  bagCount: number;
  bagTotalGhs: number;
  addToBag: (item: BagItem) => void;
  updateBagQty: (index: number, delta: number) => void;
  removeBagItem: (index: number) => void;
  bagOpen: boolean;
  setBagOpen: (open: boolean) => void;
  toastMsg: string | null;
  showToast: (msg: string) => void;
  hydrated: boolean;
}

const AtelierContext = createContext<AtelierContextValue | null>(null);

export function AtelierProvider({ children }: { children: React.ReactNode }) {
  const [currency, setCurrencyState] = useState<CurrencyCode>('GHS');
  const [bag, setBag] = useState<BagItem[]>([]);
  const [bagOpen, setBagOpen] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const [hydrated, setHydrated] = useState(false);
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const showToast = useCallback((msg: string) => {
    setToastMsg(msg);
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setToastMsg(null), 2400);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
  }, []);

  useEffect(() => {
    try {
      const savedCur = localStorage.getItem(CUR_KEY) as CurrencyCode | null;
      if (savedCur && CURRENCY_ORDER.includes(savedCur)) {
        setCurrencyState(savedCur);
      }
      const savedBag = localStorage.getItem(BAG_KEY);
      if (savedBag) {
        const parsed = JSON.parse(savedBag);
        if (Array.isArray(parsed)) {
          const normalized = parsed.map((item) => ({
            ...item,
            image: typeof item?.image === 'string' ? item.image.replace(/^\.\.\//, '/') : item?.image
          }));
          setBag(normalized);
        }
      }
    } catch {
      // Ignore storage errors in private browsing
    }
    setHydrated(true);
  }, []);

  const persistBag = useCallback((next: BagItem[]) => {
    setBag(next);
    try {
      localStorage.setItem(BAG_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage errors
    }
  }, []);

  const setCurrency = useCallback((c: CurrencyCode) => {
    setCurrencyState(c);
    try {
      localStorage.setItem(CUR_KEY, c);
    } catch {
      // Ignore storage errors
    }
  }, []);

  const cycleCurrency = useCallback(() => {
    setCurrencyState((prev) => {
      const next = CURRENCY_ORDER[(CURRENCY_ORDER.indexOf(prev) + 1) % CURRENCY_ORDER.length];
      try {
        localStorage.setItem(CUR_KEY, next);
      } catch {
        // Ignore storage errors
      }
      return next;
    });
  }, []);

  const addToBag = useCallback(
    (incoming: BagItem) => {
      const units = incoming.category === 'fabric' ? incoming.yards ?? incoming.qty ?? 2 : incoming.qty;
      trackMetaEvent('AddToCart', {
        content_name: incoming.name,
        content_category: incoming.category,
        value: Number(incoming.priceGhs || 0) * units,
        currency: 'GHS'
      });

      setBag((prev) => {
        const next = prev.map((it) => ({ ...it }));
        if (incoming.category === 'fabric') {
          const existing = next.find((b) => b.id === incoming.id && b.category === 'fabric');
          const addYards = incoming.yards ?? incoming.qty ?? 2;
          if (existing) {
            existing.yards = (existing.yards ?? existing.qty) + addYards;
            existing.qty = existing.yards;
          } else {
            next.push({ ...incoming, yards: addYards, qty: addYards });
          }
        } else {
          const existing = next.find((b) => b.id === incoming.id && b.meta === incoming.meta && b.category !== 'fabric');
          if (existing) {
            existing.qty = Math.min(9, existing.qty + incoming.qty);
          } else {
            next.push(incoming);
          }
        }
        try {
          localStorage.setItem(BAG_KEY, JSON.stringify(next));
        } catch {
          // Ignore storage errors
        }
        return next;
      });
    },
    []
  );

  const updateBagQty = useCallback(
    (index: number, delta: number) => {
      setBag((prev) => {
        const next = prev.map((it) => ({ ...it }));
        const target = next[index];
        if (!target) return prev;
        if (target.category === 'fabric') {
          const updated = Math.max(1, Math.min(20, (target.yards ?? target.qty) + delta));
          target.yards = updated;
          target.qty = updated;
        } else {
          target.qty = Math.max(1, Math.min(9, target.qty + delta));
        }
        try {
          localStorage.setItem(BAG_KEY, JSON.stringify(next));
        } catch {
          // Ignore storage errors
        }
        return next;
      });
    },
    []
  );

  const removeBagItem = useCallback(
    (index: number) => {
      setBag((prev) => {
        const next = prev.filter((_, i) => i !== index);
        persistBag(next);
        return next;
      });
    },
    [persistBag]
  );

  const formatPrice = useCallback((amountGhs: number) => formatCurrency(amountGhs, currency), [currency]);

  const bagCount = useMemo(
    () => bag.reduce((sum, it) => sum + (it.category === 'fabric' ? 1 : it.qty), 0),
    [bag]
  );

  const bagTotalGhs = useMemo(
    () =>
      bag.reduce((sum, it) => {
        const units = it.category === 'fabric' ? it.yards ?? it.qty : it.qty;
        return sum + units * it.priceGhs;
      }, 0),
    [bag]
  );

  const value = useMemo<AtelierContextValue>(
    () => ({
      currency,
      setCurrency,
      cycleCurrency,
      formatPrice,
      bag,
      bagCount,
      bagTotalGhs,
      addToBag,
      updateBagQty,
      removeBagItem,
      bagOpen,
      setBagOpen,
      toastMsg,
      showToast,
      hydrated
    }),
    [
      currency,
      setCurrency,
      cycleCurrency,
      formatPrice,
      bag,
      bagCount,
      bagTotalGhs,
      addToBag,
      updateBagQty,
      removeBagItem,
      bagOpen,
      toastMsg,
      showToast,
      hydrated
    ]
  );

  return <AtelierContext.Provider value={value}>{children}</AtelierContext.Provider>;
}

export function useAtelier(): AtelierContextValue {
  const ctx = useContext(AtelierContext);
  if (!ctx) throw new Error('useAtelier must be used inside <AtelierProvider>');
  return ctx;
}
