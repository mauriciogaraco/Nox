// ✅ NEW FILE: src/features/products/hooks/useProductsPage.ts
import { useCallback, useMemo, useState } from "react";
import {
  useGetProductsQuery,
  useCreateProductMutation,
  useUpdateProductMutation,
  useDeleteProductMutation,
  useUpdateProductStatusMutation,
  useUpdateProductSortOrderMutation,
} from "@/store/features/api/productsApi";
import type { Product } from "@/types/system";
import { toast } from "@/hooks/use-toast";

export type Tab = "products" | "options";
export type StatusFilter = "all" | "AVAILABLE";

export function useProductsControllers() {
  // ---- UI State
  const [activeTab, setActiveTab] = useState<Tab>("products");
  const [activeFilter, setActiveFilter] = useState<StatusFilter>("all");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [nameFilter, setNameFilter] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  const [showForm, setShowForm] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);

  // (Opcional) si quieres debounce REAL en el buscador:
  // const debouncedName = useDebouncedValue(nameFilter, 300)[0];
  const debouncedName = nameFilter;

  // ---- Query args memoizados (evitan refetch innecesario)
  const queryArgs = useMemo(
    () => ({
      page: currentPage,
      pageSize: itemsPerPage,
      status: activeFilter, // "all" | "AVAILABLE"
      categoryName: categoryFilter !== "all" ? categoryFilter : undefined,
      q: debouncedName || undefined,
      sortBy: "sortOrder" as const,
      sortDir: "asc" as const,
    }),
    [currentPage, itemsPerPage, activeFilter, categoryFilter, debouncedName]
  );

  // ---- Data fetch
  const { data, isLoading, isError } = useGetProductsQuery(queryArgs);
  const products = useMemo(() => data?.data ?? [], [data?.data]);
  const meta = data?.meta ?? null;

  // ---- Mutations
  const [createProduct] = useCreateProductMutation();
  const [updateProduct] = useUpdateProductMutation();
  const [deleteProduct, { isLoading: isDeleting }] = useDeleteProductMutation();
  const [updateStatus, { isLoading: isUpdatingStatus }] =
    useUpdateProductStatusMutation();
const [updateProductSortOrder, { isLoading: isUpdatingSortOrder }] =
    useUpdateProductSortOrderMutation();
    
      // Solo permitimos drag cuando se filtra por categoría y no hay filtros por nombre/estado
      const canReorder = useMemo(
        () => categoryFilter !== 'all' && activeFilter === 'all' && nameFilter.trim() === '',
        [categoryFilter, activeFilter, nameFilter]
      );

  // ---- Handlers
  const openForm = useCallback((p?: Product) => {
    setEditingProduct(p ?? null);
    setShowForm(true);
  }, []);
  const closeForm = useCallback(() => {
    setEditingProduct(null);
    setShowForm(false);
  }, []);

  const handleSaveProduct = useCallback(
    async (prod: Product) => {
      try {
        if (prod.id) {
          await updateProduct(prod).unwrap();
          toast({
            className:
              "bg-white text-gray-800 border border-gray-200 shadow-lg rounded-lg p-4",
            title: "✅ Success",
            description: "Save Successfully",
          });
        } else {
          await createProduct(prod).unwrap();
          toast({
            className:
              "bg-white text-gray-800 border border-gray-200 shadow-lg rounded-lg p-4",
            title: "✅ Success",
            description: "Product created successfully",
          });
        }
        closeForm();
      } catch (err) {
        toast({
          className:
            "bg-white text-gray-800 border border-gray-200 shadow-lg rounded-lg p-4",
          title: "❌ Error",
          description: err?.message || "Operation failed",
        });
      }
    },
    [updateProduct, createProduct, closeForm]
  );

  const handleDeleteProduct = useCallback(
    async (id: string) => {
      await deleteProduct(id).unwrap();
    },
    [deleteProduct]
  );
const handleCommitOrder = useCallback(
  async (changes: Array<{ id: string; newSortOrder: number }>) => {
    if (!changes?.length) {
      toast({
        className:
          "bg-white text-gray-800 border-l-4 border-l-mustard-yellow border border-gray-200 shadow-lg rounded-lg p-4",
        title: "Sin Changes",
        description: "No orders to save",
      });
      return;
    }

    try {
      // Secuencial para evitar resultados parciales y respetar bloqueos de fila
      for (const c of changes) {
        // normaliza por si el front envía string
        const payload = {
          id: c.id,
          newSortOrder: Number(c.newSortOrder),
        };
        if (!Number.isInteger(payload.newSortOrder) || payload.newSortOrder <= 0) {
          throw new Error(`newSortOrder inválido para ${c.id}`);
        }
        await updateProductSortOrder(payload).unwrap();
      }

      toast({
        className:
          "bg-white text-gray-800 border-l-4 border-l-green-400 border border-gray-200 shadow-lg rounded-lg p-4",
        title: "✅ Success",
        description: "Update Products order Successfully",
      });
    } catch (err) {
      toast({
        className:
          "bg-white text-gray-800 border-l-4 border-l-red-400 border border-gray-200 shadow-lg rounded-lg p-4",
        title: "❌ Error",
        description:
          err?.data?.message || err?.message || "Error to save order",
      });
      throw err; // deja que el caller (handleSave) maneje el rollback
    }
  },
  [updateProductSortOrder]
);

  const handleToggleStatus = useCallback(
    async (id: string) => {
      const p = products.find((x) => x.id === id);
      if (!p) return;
      await updateStatus({
        id,
        status: p.status === "AVAILABLE" ? "DISABLED" : "AVAILABLE",
      }).unwrap();
    },
    [products, updateStatus]
  );

  // ---- Paginación derivada del backend
  const totalPages = meta?.totalPages ?? 1;
  const rangeStart =
    ((meta?.page ?? 1) - 1) * (meta?.pageSize ?? itemsPerPage) + 1;
  const rangeEnd = Math.min(
    (meta?.page ?? 1) * (meta?.pageSize ?? itemsPerPage),
    meta?.total ?? products.length
  );
  const totalItems = meta?.total ?? products.length;

  return {
    // datos
    products,
    meta,
    isLoading,
    isError,
    isDeleting,
    isUpdatingStatus,

    // ui state
    activeTab,
    setActiveTab,
    activeFilter,
    setActiveFilter,
    categoryFilter,
    setCategoryFilter,
    nameFilter,
    setNameFilter,
    currentPage,
    setCurrentPage,
    itemsPerPage,
    canReorder,
    // form
    showForm,
    editingProduct,
    openForm,
    closeForm,

    // handlers
    handleSaveProduct,
    handleDeleteProduct,
    handleToggleStatus,
    handleCommitOrder,
    isUpdatingSortOrder,
    // paginación derivada
    totalPages,
    rangeStart,
    rangeEnd,
    totalItems,
  };
}
