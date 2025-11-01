/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable @typescript-eslint/ban-ts-comment */
/* eslint-disable @typescript-eslint/no-unused-vars */
// src/features/products/productsApi.ts

import { Product, ProductOption } from '@/types/system';
import { apiSlice } from '../api/apiSlice';
interface Menu {
    category: string
    shortDescription: string,
    longDescription: string,
    items: Product[]
}
export type ProductsQueryArgs = {
  page?: number;               // 1 por defecto
  pageSize?: number;           // 10 por defecto
  status?: 'all' | 'AVAILABLE' | 'DISABLED' | 'OUT_OF_STOCK';
  categoryId?: string;
  categoryName?: string;
  q?: string;                  // búsqueda por nombre
  type?: 'REGULAR' | 'SEASONAL';
  sortBy?: 'name' | 'price' | 'createdAt' | 'salePrice' | 'sortOrder';
  sortDir?: 'asc' | 'desc';
};

export type ProductsMeta = {
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPrevPage: boolean;
  sortBy: string | null;
  sortDir: 'asc' | 'desc' | null;
};
export type ImportSummary = {
  ok: boolean;
  total: number;
  success: number;
  failed: number;
  skipped: number;
  skippedRows?: Array<{ row: number; reason?: string; name?: string }>;
  //@ts-ignore
  errors?: any[];
  dryRun?: boolean;
  error?: string;
};
export type GetProductsResponse =
  | { meta: ProductsMeta; data: Product[] } // backend con paginación
  | Product[];                              // fallback si aún devuelves array

// --- Helper para querystring ---
const buildParams = (args?: ProductsQueryArgs) => {
  const p = new URLSearchParams();
  const def = { page: 1, pageSize: 10, status: 'all' as const };
  const a = { ...def, ...(args ?? {}) };
  Object.entries(a).forEach(([k, v]) => {
    if (v !== undefined && v !== null && v !== '') p.append(k, String(v));
  });
  const qs = p.toString();
  return qs ? `?${qs}` : '';
};

export const productsApi = apiSlice.injectEndpoints({
  endpoints: (build) => ({

getProducts: build.query<
      { meta: ProductsMeta | null; data: Product[] },
      ProductsQueryArgs | void
    >({
      query: (args) => ({
        //@ts-ignore
        url: `/products${buildParams(args)}`,
        method: 'GET',
      }),
      // Soportar ambas respuestas: {meta,data} o []
      transformResponse: (res: GetProductsResponse) => {
        if (Array.isArray(res)) {
          return {
            meta: null,
            data: res,
          };
        }
        return res;
      },
      // Cache por *conjunto de parámetros* (muy importante)
      serializeQueryArgs: ({ endpointName, queryArgs }) =>
        `${endpointName}:${JSON.stringify(queryArgs ?? {})}`,
      // Reemplazar (no concatenar) al cambiar de página/filtros
      merge: (_currentCache, newRes) => newRes,
      // Refetch cuando cambian args
      forceRefetch({ currentArg, previousArg }) {
        return JSON.stringify(currentArg) !== JSON.stringify(previousArg);
      },
      // Tags: una LIST + cada item; si hay meta, ata la LIST al hash de args
      providesTags: (result, _error, args) => {
        const items = result?.data ?? [];
        const base = [{ type: 'Product' as const, id: 'LIST' }];
        // opcional: si quieres invalidar por cada “lista parametrizada”
        // base.push({ type: 'Product' as const, id: `LIST:${JSON.stringify(args ?? {})}` });

        return [
          ...base,
          ...items.map((p) => ({ type: 'Product' as const, id: p.id })),
        ];
      },
      // Afinar comportamiento de cache
      keepUnusedDataFor: 60,            // 60s por página/filtro (ajusta a gusto)
    }),

    // 2. Obtener un producto por ID
    getProduct: build.query<Product, string>({
      query: (id) => ({ url: `/products/${id}`, method: 'GET' }),
      providesTags: (_res, _err, id) => [{ type: 'Product' as const, id }],
    }),

    // 3. Crear producto
    createProduct: build.mutation<Product, Partial<Product>>({
      query: (newProd) => ({
        url: '/products',
        method: 'POST',
        body: newProd,
      }),
      invalidatesTags: [{ type: 'Product', id: 'LIST' }],
    }),
  
     // ✅ Importar desde Google Sheets CSV (dryRun o real)
    importProductsFromCsv: build.mutation<
      ImportSummary,
     
      { type: 'Product' | 'Category'; csvUrl: string; dryRun?: boolean}
    >({
      query: ({ type, csvUrl, dryRun }) => ({
        url: '/googleSheet/import', 
        method: 'POST',
        body: { type, csvUrl, dryRun },
      }),
      // invalidar lista para forzar refetch si hubo inserciones reales
  invalidatesTags: (_res, _err, args) =>
  args?.dryRun
    ? []
    : args.type === 'Category'
      ? [{ type: 'Category', id: 'LIST' }]
      : [{ type: 'Product', id: 'LIST' }],
    }),

    // 4. Actualizar producto
    updateProduct: build.mutation<Product, Product>({
      query: ({ id, ...patch }) => ({
        url: `/products/${id}`,
        method: 'PUT',
        body: patch,
      }),
      invalidatesTags: (_res, _err, { id }) => [{ type: 'Product' as const, id }],
    }),
       updateProductSortOrder: build.mutation<Product, { id: string; newSortOrder: number }>({
  query: ({ id, newSortOrder }) => ({
    url: `/products/${id}/sort-order`,
    method: 'PATCH',
    body: { newSortOrder },
  }),
  // Invalida el item y el listado para recomponer el orden en UI
  invalidatesTags: (_res, _err, { id }) => [
    { type: 'Product' as const, id },
    { type: 'Product' as const, id: 'LIST' }, // si usas una tag de lista
  ],
}),
    // 5. Borrar producto
    deleteProduct: build.mutation<{ success: boolean; id: string }, string>({
      query: (id) => ({
        url: `/products/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: (_res, _err, id) => [
        { type: 'Product' as const, id },
        { type: 'Product', id: 'LIST' },
      ],
    }),

    // 6. Cambiar estado (PATCH /products/:id/status)
    updateProductStatus: build.mutation<Product, { id: string; status: 'AVAILABLE' | 'DISABLED' }>({
      query: ({ id, status }) => ({
        url: `/products/${id}/status`,
        method: 'PATCH',
        body: { status },
      }),
      invalidatesTags: (_res, _err, { id }) => [{ type: 'Product' as const, id }],
    }),

    // 7. Asignar opciones a un producto
    setProductOptions: build.mutation<ProductOption[], { id: string; options: Partial<ProductOption>[] }>({
      query: ({ id, options }) => ({
        url: `/products/${id}/options`,
        method: 'POST',
        body: options,
      }),
      invalidatesTags: (_res, _err, { id }) => [{ type: 'Product' as const, id }],
    }),
      // 7. Asignar opciones a un producto
    getMenu: build.query<Menu[], void>({
      query: () => ({
        url: `/menu`,
        method: 'GET',
      }),

    }),


    // 8. Listar opciones de un producto
    getProductOptions: build.query<ProductOption[], string>({
      query: (id) => ({ url: `/products/${id}/options`, method: 'GET' }),
      providesTags: (result = [], _err,) => [
        { type: 'ProductOptions' as const, id: 'LIST' },
        ...result.map(({ id: optId }) => ({ type: 'ProductOptions' as const, id: optId })),
      ],
    }),
   // 10. Obtener sugerencias para un producto
    getProductSuggestions: build.query<Product[], string>({
      query: (id) => ({
        url: `/products/${id}/suggestions`,
        method: 'GET',
      }),
      providesTags: (_res, _err, id) => [
        { type: 'ProductSuggestions' as const, id },
      ],
    }),
  }),
  overrideExisting: false,
});

// Hooks auto-generados
export const {
  useGetProductsQuery,
  useGetProductQuery,
  useCreateProductMutation,
  useUpdateProductMutation,
  useDeleteProductMutation,
  useUpdateProductStatusMutation,
  useSetProductOptionsMutation,
  useGetProductOptionsQuery,
  useGetProductSuggestionsQuery,
useImportProductsFromCsvMutation, 
  useGetMenuQuery,
  useUpdateProductSortOrderMutation
} = productsApi;
