// src/components/admin/option-values/hooks/useOptionValuesPanel.ts
import { useEffect, useState } from "react";
import {
  useGetOptionValuesQuery,
  useCreateOptionValueMutation,
  useUpdateOptionValueMutation,
  useDeleteOptionValueMutation,
  useBulkUpdateOptionValuesStatusMutation,
  useBulkCloneOptionValueMutation,
  useGetOptionGroupsQuery,
  useBulkDeleteOptionValuesByNameMutation,
} from "@/store/features/api/optionGroupApi";
import { toast } from "@/hooks/use-toast";
import type { OptionValue } from "@/types/system";

export function useOptionValuesPanel(groupId: string) {
  const {
    data: values = [],
    isLoading,
    refetch,
    error,
  } = useGetOptionValuesQuery(groupId, {
    // fuerza refetch si cambia el arg o el componente se vuelve a montar
    refetchOnMountOrArgChange: true,
  });

  const [bulkNameToDelete, setBulkNameToDelete] = useState<string | null>(null);


  const [createValue, { isLoading: isCreating }] = useCreateOptionValueMutation();
  const [updateValue, { isLoading: isUpdating }] = useUpdateOptionValueMutation();
  const [deleteValue, { isLoading: isDeleting }] = useDeleteOptionValueMutation();
const [bulkDeleteByName, { isLoading: isBulkDeleting }] =
  useBulkDeleteOptionValuesByNameMutation();

  const [bulkUpdateStatus, { isLoading: isBulking }] =
    useBulkUpdateOptionValuesStatusMutation();

    // --- 1A) Borrar global SOLO para un nombre (por ejemplo el del item del menú)
const confirmDeleteGlobalForOne = (name: string) => setBulkNameToDelete(name);
const cancelDeleteGlobalForOne = () => setBulkNameToDelete(null);
  // selección
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const allChecked = values.length > 0 && selectedIds.length === values.length;
  const someChecked = selectedIds.length > 0 && selectedIds.length < values.length;

  // edición / formulario
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState({
    name: "",
    description: "",
    extraPrice: 0,
    imageUrl: "",
  });

  // borrar
  const [valueToDelete, setValueToDelete] = useState<string | null>(null);
const cancelDelete = () => setValueToDelete(null);

  // preload en edición
  useEffect(() => {
    if (!editingId) return;
    const v = values.find((x) => x.id === editingId);
    if (v) {
      setForm({
        name: v.name,
        description: v.description,
        extraPrice: v.extraPrice,
        imageUrl: v.imageUrl ?? "",
      });
    }
  }, [editingId, values]);

  // sanity: si cambia el listado, limpia ids que ya no están
 useEffect(() => {
  if (!values?.length) {
    if (selectedIds.length) setSelectedIds([]);
    return;
  }
  setSelectedIds((prev) => {
    const allowed = new Set(values.map((v) => v.id));
    const next = prev.filter((id) => allowed.has(id));

    if (next.length === prev.length && next.every((id, i) => id === prev[i])) {
      return prev; // no cambies estado si no hay cambios reales
    }
    return next;
  });
// eslint-disable-next-line react-hooks/exhaustive-deps
}, [values]);
// === Add to other groups (modal/control) ===
const [addModalOpen, setAddModalOpen] = useState(false);
const [sourceValueId, setSourceValueId] = useState<string | null>(null);

// RTK: clonado en lote y listado de grupos
const [bulkClone, { isLoading: isCloning }] = useBulkCloneOptionValueMutation();
const { data: allGroups = [] } = useGetOptionGroupsQuery();

// Lista para el modal (excluye el grupo actual)
const groupsForModal = allGroups
  .filter((g: { id: string }) => g.id !== groupId)
  .map((g: { id: string; name: string }) => ({ id: g.id, name: g.name }));

// Abrir / cerrar modal
const openAddToGroups = (valueId: string) => {
  setSourceValueId(valueId);
  setTimeout(() => setAddModalOpen(true), 0);
};
const closeAddToGroups = () => {
  setAddModalOpen(false);
  setSourceValueId(null);
};

// Confirmar clonado
const confirmAddToGroups = async (args: {
  targetGroupIds: string[];
  onConflict: "skip" | "overwrite";
  matchBy: "name" | "productRefId";
}) => {
  if (!sourceValueId || args.targetGroupIds.length === 0) return;
  try {
    const res = await bulkClone({
      sourceValueId,
      targetGroupIds: args.targetGroupIds,
      onConflict: args.onConflict,
      matchBy: args.matchBy,
    }).unwrap();

    toast({
      className: "border-l-4 border-green-500",
      title: "✅ Applied to groups",
      description: `Created: ${res.created}, Updated: ${res.updated}, Skipped: ${res.skipped}`,
    });

    closeAddToGroups();
    await refetch();
  } catch (err) {
    toast({
      className: "border-l-4 border-red-500",
      title: "❌ Error",
      description: err?.data?.message || "Bulk clone failed",
    });
  }
};




  const toggleSelectAll = () => {
    setSelectedIds((prev) =>
      prev.length === values.length ? [] : values.map((v) => v.id)
    );
  };
  const toggleSelectOne = (id: string) => {
    setSelectedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const resetForm = () => {
    setEditingId(null);
    setForm({ name: "", description: "", extraPrice: 0, imageUrl: "" });
  };

  const onAdd = async () => {
    if (!form.name.trim()) return;
    try {
      await createValue({
        groupId,
        newValue: {
          name: form.name,
          description: form.description,
          extraPrice: form.extraPrice,
          imageUrl: form.imageUrl,
        },
      }).unwrap();
      resetForm();
      await refetch(); // 👈 refresca la lista al instante
      toast({ className: "border-l-4 border-green-500", title: "✅  Success", description: "Value created" });
    } catch (err) {
      toast({ className: "border-l-4 border-red-500", title: "❌  Error", description: err?.data?.message || "Error creating value" });
    }
  };

  const onSaveEdit = async () => {
    if (!editingId || !form.name.trim()) return;
    try {
      await updateValue({
        groupId,
        valueId: editingId,
        data: {
          name: form.name,
          description: form.description,
          extraPrice: form.extraPrice,
          imageUrl: form.imageUrl,
        },
      }).unwrap();
      setEditingId(null);
      await refetch();
      toast({ className: "border-l-4 border-green-500", title: "✅ Success", description: "Value updated" });
    } catch (err) {
      toast({ className: "border-l-4 border-red-500", title: "❌ Error", description: err?.data?.message || "Error updating value" });
    }
  };

  const confirmDelete = (id: string) =>{
  
     setValueToDelete(id);
  } 

  const onConfirmDelete = async () => {

    if (!valueToDelete) return;
    try {
       
      await deleteValue({ groupId, valueId: valueToDelete }).unwrap();
     await refetch(); // 👈 refresca la lista al instante
      toast({ className: "border-l-4 border-green-500", title: "✅ Success", description: "Value deleted" });
    } catch (err) {
   
      toast({ className: "border-l-4 border-red-500", title: "❌ Error", description: err?.data?.message || "Error deleting" });
    } finally {
      setValueToDelete(null);
 
    }
  };

  const updateLocalAvailability = async (v: OptionValue, flag: boolean) => {
    try {
      await updateValue({ groupId, valueId: v.id, data: { isAvailable: flag } }).unwrap();
      await refetch();
      toast({ className: "border-l-4 border-green-500", title: "✅ Success", description: `Option "${v.name}" ${flag ? "enabled" : "disabled"} in this group.` });
    } catch (err) {
      toast({ className: "border-l-4 border-red-500", title: "❌ Error", description: err?.data?.message || "Failed to update status" });
    }
  };

  const updateGlobalAvailability = async (v: OptionValue, next: boolean) => {
    try {
      const res = await bulkUpdateStatus({ isAvailable: next, name: v.name }).unwrap();
      await refetch();
      toast({ className: "border-l-4 border-green-500", title: "✅ Success", description: `Updated ${res.count} option(s) ${next ? "enabled" : "disabled"} across groups.` });
    } catch (err) {
      toast({ className: "border-l-4 border-red-500", title: "❌ Error", description: err?.data?.message || "Failed to update global status" });
    }
  };

  const handleBulkAvailability = async (flag: boolean) => {
    if (selectedIds.length === 0) {
      toast({ className: "border-l-4 border-yellow-500", title: "⚠️ Nothing selected", description: "Select at least one option value." });
      return;
    }
    const selectedNames = Array.from(new Set(
      selectedIds.map((id) => values.find((v) => v.id === id)?.name).filter(Boolean) as string[]
    ));
    if (selectedNames.length === 0) {
      toast({ className: "border-l-4 border-yellow-500", title: "⚠️ No names found", description: "Could not resolve names from selected items." });
      return;
    }
    try {
      const res = await bulkUpdateStatus({ isAvailable: flag, name: selectedNames }).unwrap();
      setSelectedIds([]);
      await refetch();
      toast({ className: "border-l-4 border-green-500", title: "✅ Success", description: `Updated ${res.count} option(s) ${flag ? "enabled" : "disabled"}.` });
    } catch (err) {
      toast({ className: "border-l-4 border-red-500", title: "❌ Error", description: err?.data?.message || "Bulk update failed" });
    }
  };
  const onConfirmDeleteGlobalForOne = async () => {
  if (!bulkNameToDelete) return;
  try {
    const res = await bulkDeleteByName({ name: bulkNameToDelete }).unwrap();
    const count = res?.deleted?.optionValueCount ?? 0;
    await refetch(); // 👈 refresca la lista al instante
    toast({
      className: 'border-l-4 border-green-500',
      title: '🗑 Deleted globally',
      description: `Removed ${count} value(s) named "${bulkNameToDelete}" across all groups.`,
    });

  } catch (err) {
    toast({
      className: 'border-l-4 border-red-500',
      title: '❌ Error',
      description: err?.data?.message || 'Error deleting globally',
    });
  } finally {
    setBulkNameToDelete(null);
  }
};


  return {
    // data
    values, isLoading, error,
    // selection
    selectedIds, setSelectedIds, toggleSelectAll, toggleSelectOne, allChecked, someChecked,
    // edit/form
    editingId, setEditingId, form, setForm, resetForm, onAdd, onSaveEdit,
    // delete
    valueToDelete, confirmDelete, onConfirmDelete, isDeleting,cancelDelete,
    // availability
    updateLocalAvailability, updateGlobalAvailability, handleBulkAvailability, isBulking, isUpdating, isCreating,
    // refresh
    refetch, addModalOpen,
openAddToGroups,
  closeAddToGroups,
  confirmAddToGroups,
  isCloning,
  groupsForModal,
  sourceValueId,
  isBulkDeleting,
  // uno
  bulkNameToDelete,
  confirmDeleteGlobalForOne,
  cancelDeleteGlobalForOne,
  onConfirmDeleteGlobalForOne,

  };
}
