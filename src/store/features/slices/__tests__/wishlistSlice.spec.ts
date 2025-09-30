import { describe, it, expect } from 'vitest';
import wishlistReducer, {
  addToWishlist,
  removeFromWishlist,
  toggleWishlist,
  clearWishlist,
  type Product,
} from '@/store/features/slices/whishlistSlice'; // ajusta el path si el archivo se llama distinto

// Creador de productos válidos para el slice
const makeProduct = (overrides: Partial<Product> = {}): Product => ({
  id: 'p1',
  name: 'Cookie clásica',
  price: 10,
  sellPrice: 10,
  specifications: null,
  description: 'Rica cookie',
  categorie: 'Cookies',
  imageLeft: null,
  imageRight: null,
  type: 'REGULAR',
  status: 'AVAILABLE',
  categoryId: 'cat1',
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
  category: 'Cookies',
  options: [],
  ...overrides,
});

describe('wishlistSlice', () => {
  it('addToWishlist agrega si no existe', () => {
    const s0 = { items: [] as Product[] };
    const p = makeProduct({ id: 'pA' });

    const s1 = wishlistReducer(s0, addToWishlist(p));
    expect(s1.items).toHaveLength(1);
    expect(s1.items[0].id).toBe('pA');
  });

  it('addToWishlist no duplica si ya existe', () => {
    const p = makeProduct({ id: 'pA' });
    const s0 = { items: [p] as Product[] };

    const s1 = wishlistReducer(s0, addToWishlist(p));
    expect(s1.items).toHaveLength(1);
  });

  it('removeFromWishlist elimina por id', () => {
    const s0 = { items: [makeProduct({ id: 'pA' }), makeProduct({ id: 'pB' })] };
    const s1 = wishlistReducer(s0, removeFromWishlist('pA'));
    expect(s1.items.map(i => i.id)).toEqual(['pB']);
  });

  it('toggleWishlist quita si existe y agrega si no existe', () => {
    const pA = makeProduct({ id: 'pA' });
    const s0 = { items: [pA] };

    // quitar
    const s1 = wishlistReducer(s0, toggleWishlist(pA));
    expect(s1.items).toHaveLength(0);

    // agregar
    const pB = makeProduct({ id: 'pB' });
    const s2 = wishlistReducer(s1, toggleWishlist(pB));
    expect(s2.items.map(i => i.id)).toEqual(['pB']);
  });

  it('clearWishlist limpia todos los items', () => {
    const s0 = { items: [makeProduct({ id: 'pA' }), makeProduct({ id: 'pB' })] };
    const s1 = wishlistReducer(s0, clearWishlist());
    expect(s1.items).toHaveLength(0);
  });
});
