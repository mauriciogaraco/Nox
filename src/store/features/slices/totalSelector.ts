// totalsSelector.ts
import { createSelector } from '@reduxjs/toolkit';
import type { RootState } from '@/store/store';
import type { StoreConfig } from '@/store/features/api/storeConfigApi';
import { Product } from './orderSlice';

const computeTotals = (products: Product[], tipPercent: number, cfg?: StoreConfig) => {
  if (!cfg) return { subTotal: 0, tax: 0, tip: 0, total: 0 };
  const subTotal = products.reduce((sum, p) => sum + p.price * p.quantity, 0);
  const tax = cfg.taxEnabled ? subTotal * (cfg.taxPercent / 100) + cfg.taxFixed : 0;
  const tip = (subTotal + tax) * tipPercent;
  const total = subTotal + tax + tip;
  return {
    subTotal: Number(subTotal.toFixed(2)),
    tax: Number(tax.toFixed(2)),
    tip: Number(tip.toFixed(2)),
    total: Number(total.toFixed(2)),
  };
};

// Crea un selector *por instancia de componente*, inyectando storeConfig:
export const makeSelectTotals = (storeConfig?: StoreConfig) =>
  createSelector(
    [
      (state: RootState) => state.orders.products,
      (state: RootState) => state.orders.tipPercent,
    ],
    (products, tipPercent) => computeTotals(products, tipPercent, storeConfig)
  );
