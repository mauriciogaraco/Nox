import { describe, it, expect } from 'vitest';
import orderReducer, {
  addProduct,
  removeProduct,
  updateProduct,
  updateProductOptions,
  incrementProductQuantity,
  setTipPercent,
  clearOrder,
  recalculateTotals,
  type Product,
  type ProductOption,
} from '@/store/features/slices/orderSlice';

// StoreConfig mínimo para los tests (ajústalo si tu type real cambia)
type StoreConfig = {
  taxEnabled: boolean;
  taxPercent: number; // 8 => 8%
  taxFixed: number;   // 1.5 => $1.5
};

// Estado inicial mínimo compatible con el slice
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const makeState = (overrides: Partial<any> = {}) =>
  ({
    products: [] as Product[],
    tipPercent: 0.2,
    totals: { subTotal: 0, tax: 0, tip: 0, total: 0 },
    ...overrides,
  } );

const makeOpt = (overrides: Partial<ProductOption> = {}): ProductOption => ({
  id: 'o1',
  name: 'Chips',
  extraPrice: 0.5,
  groupName: 'topping',
  quantity: 1,
  urlImage: '/opt.png',
  categoryId: 'cg',
  ...overrides,
});

// Payload para addProduct (Omit<Product,'lineKey'>)
const makeProdPayload = (overrides: Partial<Omit<Product, 'lineKey'>> = {}): Omit<Product, 'lineKey'> => ({
  id: 'p1',
  name: 'Cookie',
  basePrice: 10,
  price: 10,          // será recalculado en addProduct
  quantity: 1,
  options: [],
  specifications: undefined,
  imageUrl: '/cookie.png',
  blurHashImage: 'xxxx',
  ...overrides,
});

describe('orderSlice', () => {
  it('addProduct crea una línea con lineKey estable y suma cantidades si se repite la misma combinación', () => {
    const s0 = makeState();

    // misma combinación (sin opciones) -> suma cantidad
    const p1 = makeProdPayload({ quantity: 1 });
    const s1 = orderReducer(s0, addProduct(p1));
    const s2 = orderReducer(s1, addProduct(p1));

    expect(s2.products).toHaveLength(1);
    expect(s2.products[0].quantity).toBe(2);
    // price unitario = base (10) + extras(0)
    expect(s2.products[0].price).toBe(10);
    expect(s2.products[0].basePrice).toBe(10);
    // lineKey debe existir
    expect(s2.products[0].lineKey).toMatch(/^p1__/);
  });

  it('addProduct NO mergea si las opciones cambian (lineKey diferente)', () => {
    const s0 = makeState();

    const pBase = makeProdPayload({ quantity: 1 }); // sin opciones
    const pConOpts = makeProdPayload({
      quantity: 2,
      options: [makeOpt({ id: 'o1', extraPrice: 0.5, groupName: 'topping', quantity: 2 })], // 2 * 0.5 = 1 extra
    });

    const s1 = orderReducer(s0, addProduct(pBase));
    const s2 = orderReducer(s1, addProduct(pConOpts));

    expect(s2.products).toHaveLength(2);

    const baseLine = s2.products.find(p => p.options?.length === 0)!;
    const optLine = s2.products.find(p => (p.options?.length ?? 0) > 0)!;

    expect(baseLine.quantity).toBe(1);
    // price = base 10 + 0
    expect(baseLine.price).toBe(10);

    expect(optLine.quantity).toBe(2);
    // extras = 2 * 0.5 = 1 -> unit price = 10 + 1 = 11
    expect(optLine.price).toBe(11);
  });

  it('updateProductOptions recalcula unit price y MERGEA si la nueva combinación coincide con otra línea', () => {
    // Estado con 2 líneas diferentes (por opciones)
    const s0 = makeState();
    const a = makeProdPayload({
      id: 'p1',
      quantity: 1,
      options: [makeOpt({ id: 'oA', extraPrice: 0.5, groupName: 'topping', quantity: 1 })], // +0.5
    });
    const b = makeProdPayload({
      id: 'p1',
      quantity: 2,
      options: [makeOpt({ id: 'oB', extraPrice: 1.0, groupName: 'topping', quantity: 1 })], // +1.0
    });
    const s1 = orderReducer(s0, addProduct(a));
    const s2 = orderReducer(s1, addProduct(b));

    // Obtén lineKeys actuales
    const lineA = s2.products.find(p => p.options?.[0]?.id === 'oA')!;


    // Cambiamos las opciones de A para que coincidan con B (oB), debe MERGEAR con B
    const s3 = orderReducer(
      s2,
      updateProductOptions({
        lineKey: lineA.lineKey,
        options: [makeOpt({ id: 'oB', extraPrice: 1.0, groupName: 'topping', quantity: 1 })],
      })
    );

    // Debe quedar 1 sola línea (la de B) con quantity = 1 + 2 = 3
    expect(s3.products).toHaveLength(1);
    expect(s3.products[0].options?.[0].id).toBe('oB');
    expect(s3.products[0].quantity).toBe(3);
    // unit price = base 10 + 1.0 = 11
    expect(s3.products[0].price).toBe(11);
  });

  it('removeProduct elimina por lineKey', () => {
    const s0 = makeState();
    const s1 = orderReducer(s0, addProduct(makeProdPayload({ id: 'pX' })));
    const line = s1.products[0].lineKey;
    const s2 = orderReducer(s1, removeProduct(line));
    expect(s2.products).toHaveLength(0);
  });

  it('updateProduct reemplaza la línea completa por lineKey', () => {
    const s0 = makeState();
    const s1 = orderReducer(s0, addProduct(makeProdPayload({ id: 'p1', quantity: 1 })));
    const line = s1.products[0].lineKey;

    const updated: Product = {
      ...s1.products[0],
      quantity: 10,
      price: 12,
      basePrice: 12,
      name: 'Cookie XL',
    };

    const s2 = orderReducer(s1, updateProduct(updated));
    const found = s2.products.find(p => p.lineKey === line)!;
    expect(found.quantity).toBe(10);
    expect(found.name).toBe('Cookie XL');
    expect(found.price).toBe(12);
  });

  it('incrementProductQuantity ajusta cantidad mínimo a 1', () => {
    const s0 = makeState();
    const s1 = orderReducer(s0, addProduct(makeProdPayload({ id: 'p1', quantity: 1 })));
    const line = s1.products[0].lineKey;

    const s2 = orderReducer(s1, incrementProductQuantity({ lineKey: line, increment: -5 }));
    expect(s2.products[0].quantity).toBe(1); // no baja de 1

    const s3 = orderReducer(s2, incrementProductQuantity({ lineKey: line, increment: +2 }));
    expect(s3.products[0].quantity).toBe(3);
  });

  it('setTipPercent cambia el tipPercent', () => {
    const s0 = makeState({ tipPercent: 0.1 });
    const s1 = orderReducer(s0, setTipPercent(0.25));
    expect(s1.tipPercent).toBe(0.25);
  });

  it('clearOrder vacía los productos', () => {
    const s0 = makeState();
    const s1 = orderReducer(s0, addProduct(makeProdPayload({ id: 'pZ' })));
    const s2 = orderReducer(s1, clearOrder());
    expect(s2.products).toHaveLength(0);
  });

  it('recalculateTotals calcula con storeConfig (taxEnabled ON/OFF)', () => {
  const s0 = makeState();
  // línea 1: p1 x2 a 10
  const s1 = orderReducer(
    s0,
    addProduct(makeProdPayload({ id: 'p1', price: 10, basePrice: 10, quantity: 2 }))
  );
  // línea 2: p2 x1 a 5  ← CAMBIO CLAVE: id distinto para no mergear
  const s2 = orderReducer(
    s1,
    addProduct(makeProdPayload({ id: 'p2', price: 5, basePrice: 5, quantity: 1 }))
  );

  const cfgOn: StoreConfig = { taxEnabled: true, taxPercent: 8, taxFixed: 1.5 };
  const s3 = orderReducer(s2, recalculateTotals(cfgOn));
  expect(s3.totals).toEqual({ subTotal: 25, tax: 3.5, tip: 5.7, total: 34.2 });

  const cfgOff: StoreConfig = { taxEnabled: false, taxPercent: 99, taxFixed: 123 };
  const s4 = orderReducer(s3, recalculateTotals(cfgOff));
  expect(s4.totals).toEqual({ subTotal: 25, tax: 0, tip: 5, total: 30 });
});
});
