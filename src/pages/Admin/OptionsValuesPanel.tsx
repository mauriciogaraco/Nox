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
import { useState } from "react";

interface Props {
  groupId: string;
  showImages: boolean;
}

export default function OptionValuesPanel({ groupId, showImages }: Props) {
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
  } = useOptionValuesPanel(groupId);

  const { data, isLoading: isLoadingImages } = useGetImagesQuery();
  const images = data?.images ?? [];

  // ✅ añade arriba en el componente (ya importaste useState):
  const [isImageSelectorOpen, setIsImageSelectorOpen] = useState(false);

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
        selectedCount={selectedIds.length}
        onToggleAll={toggleSelectAll}
        onBulkEnable={() => handleBulkAvailability(true)}
        onBulkDisable={() => handleBulkAvailability(false)}
        disabled={isBulking}
      />

      {/* List */}
      <div className="space-y-2 max-h-[30vh] overflow-y-auto scrollbar-thin scrollbar-thumb-purple-600 scrollbar-track-purple-900">
        {isLoading ? (
          <OptionValueItemSkleton />
        ) : (
          values.map((v) => (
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
              onAddToGroups={() => openAddToGroups(v.id)}
              // spinner opcional en el ítem durante el clone
              isAddingToGroups={isCloning}
              onToggleHere={(ov) =>
                updateLocalAvailability(ov, !ov.isAvailable)
              }
              onToggleAll={(ov) =>
                updateGlobalAvailability(ov, !ov.isAvailable)
              }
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
          "Here" = solo este grupo. "All" = todos los grupos (por producto
          referenciado o por nombre).
        </span>
      </div>

      {/* Delete dialog – solo se monta si hay algo por borrar */}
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

      {/* Form add/edit + image selector embebido */}
      <OptionValueForm
        showImages={showImages}
        isEditing={Boolean(editingId)}
        form={form}
        setForm={setForm}
        onSubmit={editingId ? onSaveEdit : onAdd}
        isBusy={isCreating || isUpdating}
        images={images}
        isLoadingImages={isLoadingImages}
        isImageSelectorOpen={isImageSelectorOpen}
        setIsImageSelectorOpen={setIsImageSelectorOpen}
      />

      {/* Modal: Add to other groups */}
      <AddValueToGroupsModal
        open={addModalOpen}
        onClose={closeAddToGroups}
        groups={groupsForModal} // [{id,name}] ya filtrados
        isSubmitting={isCloning}
        onConfirm={confirmAddToGroups} // recibe { targetGroupIds, onConflict, matchBy }
      />
    </div>
  );
}
