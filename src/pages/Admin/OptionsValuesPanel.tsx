// src/components/admin/OptionValuesPanel.tsx

import { PlusIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DataError } from "@/components/atoms/DataError";

import { useGetImagesQuery } from "@/store/features/api/uploadApi";
import { OptionValueItemSkleton } from "@/components/skeletons/OptionValueItemSkleton";
import { useOptionValuesPanel } from "@/hooks/useOptionValuesPanel";
import OptionValuesToolbar from "@/components/atoms/admin/OptionValueToolbar";
import OptionValueItem from "@/components/atoms/admin/OptionValueIteam";
import OptionValueForm from "@/components/atoms/admin/OPtionValueForm";
import AlertDialogItem from "@/components/atoms/admin/AlertDialogItem";

import AddValueToGroupsModal from "@/components/admin/ui/AddValueToGroupsModal";
import { useEffect, useState } from "react";
import {
  useGetOptionGroupQuery,
  useUpdateOptionValueSortOrderMutation,
} from "@/store/features/api/optionGroupApi";
import { toast } from "@/hooks/use-toast";

interface Props {
  groupId: string;
}

export default function OptionValuesPanel({ groupId }: Props) {
  const {
    values,
    isLoading,
    error,
    selectedIds,
    toggleSelectAll,
    toggleSelectOne,
    allChecked,
    someChecked,
    editingId,
    setEditingId,
    form,
    setForm,
    onAdd,
    onSaveEdit,
    resetForm,
    cancelDelete,
    valueToDelete,
    confirmDelete,
    onConfirmDelete,
    isDeleting,
    updateLocalAvailability,
    updateGlobalAvailability,
    handleBulkAvailability,
    isBulking,
    isUpdating,
    isCreating,
    addModalOpen,
    openAddToGroups,
    closeAddToGroups,
    confirmAddToGroups,
    isCloning,
    groupsForModal,
    // NUEVOS para global por nombre (uno):
    bulkNameToDelete,
    isBulkDeleting,
    confirmDeleteGlobalForOne,
    cancelDeleteGlobalForOne,
    onConfirmDeleteGlobalForOne,
  } = useOptionValuesPanel(groupId);
  // Trae el grupo para leer showImages fresco

  const { data: groupInfo } = useGetOptionGroupQuery(groupId, {
    skip: !groupId,
  });
  const showImages = !!groupInfo?.showImages;

  const [page, setPage] = useState(1);
  const limit = 12;

  const {
    data,
    isLoading: isLoadingImages,
    refetch: refetchImages,
  } = useGetImagesQuery({ page, limit });

  // 🔹 Orden local para drag & drop
  const [orderedValues, setOrderedValues] = useState(values);
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const [hasPendingOrder, setHasPendingOrder] = useState(false);

  const [updateOptionValueSortOrder, { isLoading: isSorting }] =
    useUpdateOptionValueSortOrderMutation();

  // cuando cambien los values desde el hook, sincronizamos el orden local
  useEffect(() => {
    setOrderedValues(values);
    setHasPendingOrder(false);
  }, [values]);
  const images = data?.images ?? [];
  const totalPages = data?.paging?.totalPages ?? 1;

  // ✅ añade arriba en el componente (ya importaste useState):
  const [isImageSelectorOpen, setIsImageSelectorOpen] = useState(false);

  const reorder = (
    list: typeof orderedValues,
    fromId: string,
    toId: string
  ) => {
    if (fromId === toId) return list;
    const fromIndex = list.findIndex((v) => v.id === fromId);
    const toIndex = list.findIndex((v) => v.id === toId);
    if (fromIndex === -1 || toIndex === -1) return list;

    const copy = [...list];
    const [moved] = copy.splice(fromIndex, 1);
    copy.splice(toIndex, 0, moved);
    return copy;
  };

  const handleDragStart = (id: string) => {
    setDraggingId(id);
  };

  const handleDragOver = (
    e: React.DragEvent<HTMLDivElement>,
    overId: string
  ) => {
    e.preventDefault();
    if (!draggingId || draggingId === overId) return;

    setOrderedValues((prev) => reorder(prev, draggingId, overId));
    setHasPendingOrder(true);
  };

  const handleSaveOrder = async () => {
    if (!hasPendingOrder) return;

    try {
      for (let index = 0; index < orderedValues.length; index++) {
        const v = orderedValues[index];
        const newSortOrder = index + 1; // 1-based para el backend

        await updateOptionValueSortOrder({
          groupId,
          valueId: v.id,
          newSortOrder,
        }).unwrap();
      }

      toast({
        className: "border-l-4 border-green-500",
        title: "✅ Order saved",
        description: "New sort order was saved successfully.",
      });
      setHasPendingOrder(false);
    } catch (err) {
      toast({
        className: "border-l-4 border-red-500 ",
        title: "❌ Error",
        description: err?.data?.message || "Error saving new sort order",
      });
    }
  };

  const handleDragEnd = () => {
    setDraggingId(null);
  };

  if (error) {
    return <DataError title={"Error to show values"} darkTheme={true} />;
  }

  return (
    <div className="w-2/3 bg-[#15203a] border border-sapphire-700 p-4 rounded-2xl ml-4">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg">Option Values</h3>
        <Button variant="ghost" size="sm" onClick={resetForm}>
          <PlusIcon className="h-4 w-4 mr-1" /> New
        </Button>
      </div>

      {/* Toolbar (select all + bulk actions) */}
      <OptionValuesToolbar
        allChecked={allChecked}
        someChecked={someChecked}
        groupId={groupId}
        selectedCount={selectedIds.length}
        onToggleAll={toggleSelectAll}
        onBulkEnable={() => handleBulkAvailability(true)}
        onBulkDisable={() => handleBulkAvailability(false)}
        disabled={isBulking}
        onDrop={handleSaveOrder}
        isloadingDragin={isSorting}
        hasPendingOrder={hasPendingOrder}
      />
      <div className="space-y-2 max-h-[30vh] overflow-y-auto scrollbar-thin scrollbar-thumb-purple-600 scrollbar-track-purple-900">
        {isLoading ? (
          <OptionValueItemSkleton />
        ) : (
          orderedValues.map((v) => (
            <OptionValueItem
              key={v.id}
              value={v}
              showImages={showImages}
              isSelected={selectedIds.includes(v.id)}
              isActiveRow={editingId === v.id}
              isDeletingThis={isDeleting && valueToDelete === v.id}
              onRowClick={(id) => setEditingId(id)}
              onToggleSelect={toggleSelectOne}
              onEdit={setEditingId}
              onDelete={confirmDelete}
              onDeleteGlobal={() => confirmDeleteGlobalForOne(v.name)}
              onAddToGroups={() => openAddToGroups(v.id)}
              isAddingToGroups={isCloning}
              onToggleHere={(ov) =>
                updateLocalAvailability(ov, !ov.isAvailable)
              }
              onToggleAll={(ov) =>
                updateGlobalAvailability(ov, !ov.isAvailable)
              }
              // 🔹 Drag & drop
              draggable
              onDragStart={() => handleDragStart(v.id)}
              onDragOver={(e) => handleDragOver(e, v.id)}
              onDragEnd={handleDragEnd}
              isDragging={draggingId === v.id}
            />
          ))
        )}
      </div>

      {/* Leyenda */}
      <div className="mt-2 text-[11px] text-gray-400">
        <span className="mr-3">
          <span className="inline-block w-2 h-2 rounded-full bg-green-400 mr-1 align-middle" />
          Active
        </span>
        <span>
          <span className="inline-block w-2 h-2 rounded-full bg-red-400 mr-1 align-middle" />
          Disabled
        </span>
        <span className="block mt-1">
          "Here" = only on this group. "All" = for all groups
        </span>
      </div>

      {valueToDelete && (
        <AlertDialogItem
          open={Boolean(valueToDelete)}
          onOpenChange={(val) => {
            // si el usuario cancela y no estamos borrando, cierra
            if (!val && !isDeleting) cancelDelete();
          }}
          darkTheme
          onConfirm={onConfirmDelete}
          loading={isDeleting}
          title="Delete this item ?"
          description="This action cannot be undone."
        />
      )}
      <OptionValueForm
        showImages={showImages}
        isEditing={Boolean(editingId)}
        form={form}
        setForm={setForm}
        onSubmit={editingId ? onSaveEdit : onAdd}
        isBusy={isCreating || isUpdating}
        images={images}
        imagePage={page}
        imageTotalPages={totalPages}
        onChangeImagePage={setPage}
        onRefreshImages={refetchImages}
        isLoadingImages={isLoadingImages}
        isImageSelectorOpen={isImageSelectorOpen}
        setIsImageSelectorOpen={setIsImageSelectorOpen}
      />

      <AddValueToGroupsModal
        open={addModalOpen}
        onClose={closeAddToGroups}
        groups={groupsForModal} // [{id,name}] ya filtrados
        isSubmitting={isCloning}
        onConfirm={confirmAddToGroups} // recibe { targetGroupIds, onConflict, matchBy }
      />

      {bulkNameToDelete && (
        <AlertDialogItem
          open={Boolean(bulkNameToDelete)}
          onOpenChange={(val) => {
            if (!val && !isBulkDeleting) cancelDeleteGlobalForOne();
          }}
          darkTheme
          onConfirm={onConfirmDeleteGlobalForOne}
          loading={isBulkDeleting}
          title={`Delete ALL "${bulkNameToDelete}" globally?`}
          description={`This will remove "${bulkNameToDelete}" from ALL groups and related links.`}
        />
      )}
    </div>
  );
}
