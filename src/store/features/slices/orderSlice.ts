// src/store/features/slices/orderSlice.ts
import {  createSlice, PayloadAction } from '@reduxjs/toolkit';
import { StoreConfig } from '../api/storeConfigApi'; 

export interface ProductOption {
  id: string;
  name: string;
  extraPrice?: number;
  groupName: string;
  quantity: number;
  urlImage: string;
  categoryId: string;
}
export type AddProductPayload = Omit<Product, 'lineKey'>;
export interface Product {
    lineKey: string; // clave única por línea en el pedido
  id: string;
  name: string;
   basePrice: number;   // precio base sin extras
  price: number; 
  quantity: number;
  options?: ProductOption[];
  specifications?: string;
  imageUrl: string;
  blurHashImage: string;
}

export interface Totals {
  subTotal: number;
  tax: number;
  tip: number;
  total: number;
    taxLabel?: string; 
}

export interface OrderState {
  products: Product[];
  tipPercent: number;
  totals: Totals;
}
const DEFAULT_CFG: StoreConfig = {
  taxEnabled: false,
  taxPercent: 0,
  taxFixed: 0,
  taxLabel: 'Cards fee',
};
// ✅ calculadora sin storeConfig en state
const calculateTotals = (
  products: Product[],
  tipPercent: number,
  storeConfig: StoreConfig
): Totals => {
    const cfg = storeConfig ?? DEFAULT_CFG; 
  const subTotal = products.reduce((sum, p) => sum + p.price * p.quantity, 0);

 const tax = cfg.taxEnabled
    ? subTotal * (Number(cfg.taxPercent) / 100) + Number(cfg.taxFixed)
    : 0;

 const tip = (subTotal + tax) * Number(tipPercent || 0);
  const total = subTotal + tax + tip;

  const totals: Totals = {
    subTotal: Number(subTotal.toFixed(2)),
    tax: Number(tax.toFixed(2)),
    tip: Number(tip.toFixed(2)),
    total: Number(total.toFixed(2)),
  };

  // 👇 Solo incluir taxLabel cuando realmente hay impuesto
  if (totals.tax > 0) {
    totals.taxLabel = cfg.taxLabel ?? 'Tax';
  }

  return totals;
};
// ADD: normaliza opciones para que el key sea estable (independiente de orden)
const normalizeOptionsForKey = (options?: ProductOption[]) => {
  if (!options?.length) return '';
  return options
    .map(o => `${o.groupName}:${o.id}x${o.quantity}`)
    .sort() // importante
    .join('|');
};

// ADD: genera la clave única de línea
const makeLineKey = (productId: string, options?: ProductOption[], specifications?: string) => {
  const spec = specifications?.trim() ?? '';
  const optKey = normalizeOptionsForKey(options);
  return `${productId}__${optKey}__${spec}`; 
};


const initialState: OrderState = {
  products: [],
  tipPercent: 0.20,
  totals: {
    subTotal: 0,
    tax: 0,
    tip: 0,
    total: 0,
  },
};

const orderSlice = createSlice({
  name: 'order',
  initialState,
  reducers: {
    addProduct: (state, action: PayloadAction<AddProductPayload>) => {
      const opts = action.payload.options ?? [];
      const optsExtra = action.payload.options
        ? opts.reduce((acc, o) => acc + (o.extraPrice || 0) * (o.quantity || 1), 0)
        : 0;
  const base = action.payload.basePrice ?? action.payload.price;
  const unitPrice = base + optsExtra;
          // ADD: construir lineKey
  const lineKey = makeLineKey(
    action.payload.id,
    opts,
    action.payload.specifications
  );

      const newProd: Product = {
        ...action.payload,
        lineKey,      
        basePrice: base, // compatibilidad
        price: unitPrice,
      };
          
      const existing = state.products.find(p => p.lineKey === lineKey);
      if (existing) {
        existing.quantity += newProd.quantity;
      } else {
        state.products.push(newProd);
      }
    },

    removeProduct: (state, action: PayloadAction<string>) => {
      state.products = state.products.filter(p => p.lineKey !== action.payload);
    },

    updateProduct: (state, action: PayloadAction<Product>) => {
      const idx = state.products.findIndex(p => p.lineKey === action.payload.lineKey);
      if (idx !== -1) {
        state.products[idx] = action.payload;
      }
    },
updateProductOptions: (
  state,
  action: PayloadAction<{ lineKey: string; options: ProductOption[]; specifications?: string }>
) => {
  const prod = state.products.find(p => p.lineKey === action.payload.lineKey);
  if (!prod) return;

  // 1) Calcula todo sin mutar
  const optsExtra = action.payload.options.reduce((acc, o) => acc + (o.extraPrice || 0)* (o.quantity || 1), 0);
  const newUnitPrice = prod.basePrice + optsExtra;
  const newSpecs = action.payload.specifications ?? prod.specifications;
  const oldLineKey = prod.lineKey; // guarda el viejo por si hay que borrar
  const newKey = makeLineKey(prod.id, action.payload.options, newSpecs);

  // 2) ¿Existe otra línea con la nueva combinación? → merge cantidades
  const other = state.products.find(p => p.lineKey === newKey);

  if (other && other !== prod) {
    other.quantity += prod.quantity;
    // elimina la línea antigua (por referencia/clave vieja)
    state.products = state.products.filter(p => p.lineKey !== oldLineKey);
    return;
  }

  // 3) No hay colisión → muta la línea actual
  prod.options = action.payload.options;
  prod.specifications = newSpecs;
  prod.price = newUnitPrice;   // unitario = base + extras
  prod.lineKey = newKey;       // IMPORTANTE
},
 

    incrementProductQuantity: (
      state,
      action: PayloadAction<{ lineKey: string; increment: number }>
    ) => {
      const prod = state.products.find(p => p.lineKey === action.payload.lineKey);
      if (prod) {
        prod.quantity = Math.max(1, prod.quantity + action.payload.increment);
      }
    },

    setTipPercent: (state, action: PayloadAction<number>) => {
      state.tipPercent = action.payload;
      
    },

    clearOrder: (state) => {
      state.products = [];
    },

    // ✅ NUEVO: recalculateTotals ahora recibe la storeConfig como payload
    recalculateTotals: (state, action: PayloadAction<StoreConfig>) => {
      state.totals = calculateTotals(
        state.products,
        state.tipPercent,
        action.payload
      );
    },
  },
});

export const {
  addProduct,
  removeProduct,
  updateProduct,
  updateProductOptions,
  incrementProductQuantity,
  setTipPercent,
  clearOrder,
  recalculateTotals,
} = orderSlice.actions;

export default orderSlice.reducer;
