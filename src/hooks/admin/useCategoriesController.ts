import { useMemo, useState, useCallback } from 'react';
import {
  useCreateCategoryMutation,
  useDeleteCategoryMutation,
  useGetCategoriesWhithSalesQuery,
  useUpdateCategoryMutation,
  useUpdateCategorySortOrderMutation,
  useUpdateCategoryStatusMutation,
} from '@/store/features/api/categoriesApi';
import type { Category } from '@/types/system';
import { parseDate, parseMoney, OrderBy } from '../../components/admin/categories/utils';
import { toast } from '@/hooks/use-toast';

export function useCategoriesController(itemsPerPage = 10) {
  const {
    data: categories = [],
    isLoading,
    isError,
  } = useGetCategoriesWhithSalesQuery();

  const [createCategory] = useCreateCategoryMutation();
  const [updateCategory] = useUpdateCategoryMutation();
  const [updateStatus, { isLoading: isUpdatingStatus }] =
    useUpdateCategoryStatusMutation();
  const [deleteCategory, { isLoading: isDeleting }] =
    useDeleteCategoryMutation();

  const [updateCategorySortOrder, { isLoading: isUpdatingSortOrder }] =
    useUpdateCategorySortOrderMutation();

  const [activeFilter, setActiveFilter] = useState<'all' | 'active'>('all');
  const [nameFilter, setNameFilter] = useState('');
  const [orderBy, setOrderBy] = useState<OrderBy>('API Order');
  const [currentPage, setCurrentPage] = useState(1);

  const filteredCategories = useMemo(() => {
    const filtered = categories.filter((cat) => {
      const statusOk = activeFilter === 'all' || cat.status === 'AVAILABLE';
      const nameOk = cat.name.toLowerCase().includes(nameFilter.toLowerCase());
      return statusOk && nameOk;
    });

    if (orderBy === 'API Order') return filtered;

    filtered.sort((a, b) => {
      if (orderBy === 'Newest') {
        return parseDate(b.createdAt).getTime() - parseDate(a.createdAt).getTime();
      } else if (orderBy === 'Oldest') {
        return parseDate(a.createdAt).getTime() - parseDate(b.createdAt).getTime();
      } else if (orderBy === 'Best Selling') {
        return parseMoney(b.accumulated) - parseMoney(a.accumulated);
      } else if (orderBy === 'Worst Selling') {
        return parseMoney(a.accumulated) - parseMoney(b.accumulated);
      }
      return 0;
    });

    return filtered;
  }, [categories, activeFilter, nameFilter, orderBy]);

  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = Math.min(startIndex + itemsPerPage, filteredCategories.length);
  const currentCategories = filteredCategories.slice(startIndex, endIndex);
  const totalPages = Math.ceil(filteredCategories.length / itemsPerPage);

  // form state
  const [showForm, setShowForm] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);

  // Solo permitimos drag cuando el orden es el del API y no hay filtros por nombre/estado
  const canReorder = useMemo(
    () => orderBy === 'API Order' && activeFilter === 'all' && nameFilter.trim() === '',
    [orderBy, activeFilter, nameFilter]
  );

  const openForm = useCallback((category?: Category) => {
    setEditingCategory(category || null);
    setShowForm(true);
  }, []);

  const closeForm = useCallback(() => {
    setEditingCategory(null);
    setShowForm(false);
  }, []);

  // Guardado diferido del reorden (desde el botón Save en la tabla)
  const handleCommitOrder = useCallback(
    async (changes: Array<{ id: string; newSortOrder: number }>) => {
      try {
        await Promise.all(
          changes.map((c) =>
            updateCategorySortOrder({ id: c.id, newSortOrder: c.newSortOrder }).unwrap()
          )
        );

   toast({
          className:
            "bg-white text-gray-800 border border-gray-200 shadow-lg rounded-lg p-4",
          title: "✅ Success",
          description: "Update Categories order Successfully",
        });
      } catch (err) {
       
          toast({
                className:
                  "bg-white text-gray-800 border border-gray-200 shadow-lg rounded-lg p-4",
                title: "❌ Error",
                description: err.message || "error to save Categories",
              });
      }
    },
    [updateCategorySortOrder]
  );

  // CRUD handlers
  const handleSaveCategory = useCallback(
    async (cat: Category) => {
      if (cat.id) {
        await updateCategory(cat).unwrap();
      } else {
        await createCategory(cat).unwrap();
      }
      closeForm();
    },
    [updateCategory, createCategory, closeForm]
  );

  const handleDeleteCategory = useCallback(
    async (id: string) => {
      await deleteCategory(id).unwrap();
    },
    [deleteCategory]
  );

  const handleToggleStatus = useCallback(
    async (id: string) => {
      const p = categories.find((x) => x.id === id);
      if (!p) return;
      try {
         await updateStatus({
        id,
        status: p.status === 'AVAILABLE' ? 'DISABLED' : 'AVAILABLE',
      }).unwrap();
       toast({
          className:
            "bg-white text-gray-800 border border-gray-200 shadow-lg rounded-lg p-4",
          title: "✅ Success",
          description: "Update Categories status successfully",
        });
      } catch (error) {
 
         toast({
                className:
                  "bg-white text-gray-800 border border-gray-200 shadow-lg rounded-lg p-4",
                title: "❌ Error",
                description: error.message || "Error to update category status",
              });
      }
     
    },
    [categories, updateStatus]
  );

  const handlers = {
    setActiveFilter: (f: 'all' | 'active') => {
      setActiveFilter(f);
      setCurrentPage(1);
    },
    setNameFilter: (v: string) => {
      setNameFilter(v);
      setCurrentPage(1);
    },
    setOrderBy: (o: OrderBy) => {
      setOrderBy(o);
      setCurrentPage(1);
    },
    setCurrentPage,
  };

  return {
    // data
    isLoading,
    isError,
    categories,
    filteredCategories,
    currentCategories,
    startIndex,
    endIndex,
    totalPages,
    currentPage,

    // filters/sort state
    activeFilter,
    nameFilter,
    orderBy,

    // form state
    showForm,
    editingCategory,

    // loading flags
    isUpdatingStatus,
    isDeleting,
    isUpdatingSortOrder,

    // feature flags
    canReorder,

    // handlers
    openForm,
    closeForm,
    handleSaveCategory,
    handleDeleteCategory,
    handleToggleStatus,
    handleCommitOrder, // <- pásalo a la tabla como onCommitOrder
    handlers,
    itemsPerPage,
  };
}
