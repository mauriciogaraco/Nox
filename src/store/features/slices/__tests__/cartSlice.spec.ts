import cartReducer, {
  addProduct,
  increaseQuantity,
  decreaseQuantity,
  setQuantity,
  removeItem,
} from '@/store/features/slices/cartSlice';
import { describe, it, expect } from 'vitest';
// helper: crea un producto válido para tu slice
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const makeProduct = (overrides: Partial<any> = {}) => ({
  id: 'p1',
  name: 'Cookie clásica',
  price: 10,                // número o string
  quantity: 1,
  images: [{ id: 1, src: '/img/cookie.png' }],
  ...overrides,
});

describe('cartSlice', () => {
  it('suma la cantidad cuando se agrega el mismo id', () => {
    
    const s0 = { products: [], fullPrice: 0, lastUpdated: null, items: undefined };

    const s1 = cartReducer(s0, addProduct(makeProduct({ quantity: 1 })));
    const s2 = cartReducer(s1, addProduct(makeProduct({ quantity: 2 })));

    expect(s2.products).toHaveLength(1);
    expect(s2.products[0].quantity).toBe(3);

    // unitExtrasTotal no definido -> 0; unitGross = price = 10; totalItemPrice = 3 * 10 = 30
    expect(s2.products[0].unitGross).toBe(10);
    expect(s2.products[0].totalItemPrice).toBe(30);
    expect(s2.fullPrice).toBe(30);
  });

  it('calcula extras por selecciones (selectionsByGroup) y totales', () => {
    const s0 = { products: [], fullPrice: 0, lastUpdated: null, items: undefined };

    const prodConExtras = makeProduct({
      price: 10,
      quantity: 2,
      selectionsByGroup: {
        toppings: [
          { optionId: 'o1', name: 'Chips', count: 2, unitExtra: 0.5 },   // 2 * 0.5 = 1.0
          { optionId: 'o2', name: 'Nuts',  count: 1, unitExtra: 0.75 },  // 1 * 0.75 = 0.75
        ],
      },
    });

    const s1 = cartReducer(s0, addProduct(prodConExtras));

    // unitExtrasTotal = 1.75; unitGross = 11.75; totalItemPrice = 11.75 * 2 = 23.5
    expect(s1.products[0].unitExtrasTotal).toBe(1.75);
    expect(s1.products[0].unitGross).toBe(11.75);
    expect(s1.products[0].totalItemPrice).toBe(23.5);
    expect(s1.fullPrice).toBe(23.5);
  });

  it('increase/decrease/setQuantity recalculan totales', () => {
    const s0 = { products: [], fullPrice: 0, lastUpdated: null, items: undefined };
    const s1 = cartReducer(s0, addProduct(makeProduct({ id: 'pX', price: 5, quantity: 1 })));

    const s2 = cartReducer(s1, increaseQuantity('pX')); // qty => 2, total => 10
    expect(s2.products[0].quantity).toBe(2);
    expect(s2.products[0].totalItemPrice).toBe(10);
    expect(s2.fullPrice).toBe(10);

    const s3 = cartReducer(s2, decreaseQuantity('pX')); // qty => 1, total => 5
    expect(s3.products[0].quantity).toBe(1);
    expect(s3.products[0].totalItemPrice).toBe(5);
    expect(s3.fullPrice).toBe(5);

    const s4 = cartReducer(s3, setQuantity({ id: 'pX', quantity: 4 })); // total => 20
    expect(s4.products[0].quantity).toBe(4);
    expect(s4.products[0].totalItemPrice).toBe(20);
    expect(s4.fullPrice).toBe(20);
  });

  it('removeItem elimina y recalcula fullPrice', () => {
    const s0 = { products: [], fullPrice: 0, lastUpdated: null, items: undefined };
    const s1 = cartReducer(s0, addProduct(makeProduct({ id: 'pA', price: 8, quantity: 1 })));
    const s2 = cartReducer(s1, addProduct(makeProduct({ id: 'pB', price: 2, quantity: 3 })));
    // totales: 8 + (2*3)=14
    expect(s2.fullPrice).toBe(14);

    const s3 = cartReducer(s2, removeItem('pB'));
    expect(s3.products).toHaveLength(1);
    expect(s3.products[0].id).toBe('pA');
    expect(s3.fullPrice).toBe(8);
  });
});
