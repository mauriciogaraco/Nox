import { describe, it, expect } from 'vitest';
import { makeSelectTotals } from '../totalSelector';


// Define un StoreConfig mínimo compatible con tu API
type StoreConfig = {
  taxEnabled: boolean;
  taxPercent: number; // p.ej. 8 => 8%
  taxFixed: number;   // p.ej. 1.5 => $1.5
};


// eslint-disable-next-line @typescript-eslint/no-explicit-any
const makeState = (overrides: Partial<any> = {}) =>
  ({
    orders: {
      products: [],
      tipPercent: 0,
      totals: { subTotal: 0, tax: 0, tip: 0, total: 0 }, // Add default totals
      ...overrides,
    },
    _persist: { version: 1, rehydrated: true }, // Mock _persist property
  } );

describe('makeSelectTotals', () => {
  it('calcula subTotal, tax, tip y total cuando taxEnabled=true', () => {
    // Productos: (10 * 2) + (5 * 1) = 25
    const state = makeState({
      products: [
        { id: 'p1', price: 10, quantity: 2 },
        { id: 'p2', price: 5, quantity: 1 },
      ],
      tipPercent: 0.1, // 10%
    });

    const cfg: StoreConfig = { taxEnabled: true, taxPercent: 8, taxFixed: 1.5 };
    const selectTotals = makeSelectTotals(cfg);

    const res = selectTotals(state);
    // subTotal = 25
    // tax = 25 * 0.08 + 1.5 = 3.5
    // tip = (25 + 3.5) * 0.1 = 2.85
    // total = 25 + 3.5 + 2.85 = 31.35
    expect(res).toEqual({ subTotal: 25, tax: 3.5, tip: 2.85, total: 31.35 });
  });

  it('si taxEnabled=false, tax=0 y tip se calcula solo sobre subTotal', () => {
    const state = makeState({
      products: [{ id: 'p1', price: 20, quantity: 1 }],
      tipPercent: 0.15,
    });

    const cfg: StoreConfig = { taxEnabled: false, taxPercent: 10, taxFixed: 99 };
    const selectTotals = makeSelectTotals(cfg);

    const res = selectTotals(state);
    // subTotal = 20
    // tax = 0
    // tip = 20 * 0.15 = 3
    // total = 23
    expect(res).toEqual({ subTotal: 20, tax: 0, tip: 3, total: 23 });
  });

  it('memoiza por referencia de inputs: mismo estado => mismo objeto', () => {
    const state = makeState({
      products: [{ id: 'p1', price: 5, quantity: 2 }],
      tipPercent: 0,
    });
    const cfg: StoreConfig = { taxEnabled: true, taxPercent: 0, taxFixed: 0 };
    const selectTotals = makeSelectTotals(cfg);

    const r1 = selectTotals(state);
    const r2 = selectTotals(state);
    expect(r1).toBe(r2); // misma referencia (memoized)

    // si cambian las referencias de input, recalcula (y produce un objeto nuevo)
    const newState = makeState({
      products: [...state.orders.products], // nueva referencia del array
      tipPercent: state.orders.tipPercent,
    });
    const r3 = selectTotals(newState);
    expect(r3).not.toBe(r2);
  });
});
