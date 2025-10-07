// totalsSelector.ts
import { createSelector } from '@reduxjs/toolkit';
import type { RootState } from '@/store/store';
import type { StoreConfig } from '@/store/features/api/storeConfigApi';
import { Product } from './orderSlice';

const toNum = (v: unknown) => {
  const n = Number(v);
  return Number.isFinite(n) ? n : 0;
};

const round2 = (n: number) => Number(n.toFixed(2));

const computeTotals = (products: Product[], tipPercent: number, cfg?: StoreConfig) => {
  // Siempre calcula el subTotal aunque no haya config
  const subTotal = products.reduce(
    (sum, p) => sum + toNum(p.price) * toNum(p.quantity),
    0
  );

  // Si no hay cfg (o viene vacía), impuestos = 0
  const taxEnabled = Boolean(cfg?.taxEnabled);
  const taxPercent = toNum(cfg?.taxPercent);
  const taxFixed   = toNum(cfg?.taxFixed);

  const tax = taxEnabled ? subTotal * (taxPercent / 100) + taxFixed : 0;

  // La prop tipPercent del store puede ser 0..1 (p.ej. 0.1 = 10%)
  const tip = (subTotal + tax) * toNum(tipPercent);

  const total = subTotal + tax + tip;

  return {
    subTotal: round2(subTotal),
    tax:      round2(tax),
    tip:      round2(tip),
    total:    round2(total),
  };
};

// Selector por instancia, inyectando storeConfig opcional
export const makeSelectTotals = (storeConfig?: StoreConfig) =>
  createSelector(
    [
      (state: RootState) => state.orders.products,
      (state: RootState) => state.orders.tipPercent,
    ],
    (products, tipPercent) => computeTotals(products, tipPercent, storeConfig)
  );
