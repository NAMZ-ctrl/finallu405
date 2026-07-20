"use client";

import { createContext, useContext, useEffect, useState, useCallback } from "react";
import {
  CurrencyCode,
  STATIC_RATES_FROM_NGN,
  formatMoney as formatMoneyBase,
} from "@/libs/currency";

const STORAGE_KEY = "admin-currency";

interface CurrencyContextValue {
  currency: CurrencyCode;
  setCurrency: (c: CurrencyCode) => void;
  money: (amountInNgn: number) => string;
}

const CurrencyContext = createContext<CurrencyContextValue | null>(null);

export function CurrencyProvider({ children }: { children: React.ReactNode }) {
  const [currency, setCurrencyState] = useState<CurrencyCode>("NGN");
  const [rates, setRates] = useState(STATIC_RATES_FROM_NGN);

  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY) as CurrencyCode | null;
    if (stored) setCurrencyState(stored);
  }, []);

  // optional: fetch live rates once per session, fall back to static on failure
  useEffect(() => {
    fetch("https://api.exchangerate-api.com/v4/latest/NGN")
      .then((res) => res.json())
      .then((data) => {
        if (data?.rates?.USD && data?.rates?.GBP) {
          setRates({ NGN: 1, USD: data.rates.USD, GBP: data.rates.GBP });
        }
      })
      .catch(() => {
        // silently keep static fallback rates
      });
  }, []);

  const setCurrency = useCallback((c: CurrencyCode) => {
    setCurrencyState(c);
    localStorage.setItem(STORAGE_KEY, c);
  }, []);

  const money = useCallback(
    (amountInNgn: number) => formatMoneyBase(amountInNgn, currency, rates),
    [currency, rates],
  );

  return (
    <CurrencyContext.Provider value={{ currency, setCurrency, money }}>
      {children}
    </CurrencyContext.Provider>
  );
}

export function useCurrency() {
  const ctx = useContext(CurrencyContext);
  if (!ctx) throw new Error("useCurrency must be used within CurrencyProvider");
  return ctx;
}