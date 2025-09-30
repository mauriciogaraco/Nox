import { CategoriesTable } from "@/components/admin/categories/CategoriesTable";
import { FiltersBar } from "@/components/admin/categories/FiltersBar";
import { Pagination } from "@/components/admin/categories/Pagination";
import { useCategoriesController } from "@/components/admin/categories/useCategoriesController";
import AddCategoryForm from "@/components/atoms/admin/AddCategoriesForm";

import { DataError } from "@/components/atoms/DataError";
import { TableSkeleton } from "@/components/skeletons/TableSkeleton";

export const Categories = () => {
  const vm = useCategoriesController(10);

  if (vm.isLoading) return <TableSkeleton />;
  if (vm.isError)
    return <DataError darkTheme={true} title="Error to show categories" />;

  return (
    <div className="px-2 pb-6 md:p-6 text-white">
      <div className="mx-auto">
        <FiltersBar
          activeFilter={vm.activeFilter}
          nameFilter={vm.nameFilter}
          orderBy={vm.orderBy}
          onAdd={() => vm.openForm()}
          onChangeFilter={(f) => vm.handlers.setActiveFilter(f)}
          onChangeOrder={(o) => vm.handlers.setOrderBy(o)}
          onChangeName={(v) => vm.handlers.setNameFilter(v)}
        />

        <div className="flex gap-4">
          {vm.showForm && (
            <div className="w-1/3">
              <AddCategoryForm
                onClose={vm.closeForm}
                onSave={vm.handleSaveCategory}
                category={vm.editingCategory ?? undefined}
              />
            </div>
          )}

          <div
            className={`${
              vm.showForm
                ? "w-2/3 p-6 border-2 border-[#3948a4] rounded-lg"
                : "w-full p-6 border-2 border-[#3948a4] rounded-lg"
            }`}
          >
            <CategoriesTable
              rows={vm.currentCategories}
              onRowEdit={vm.openForm}
              onDelete={vm.handleDeleteCategory}
              onToggleStatus={vm.handleToggleStatus}
              // ✅ incluye sort-order guardado en busy
              busy={
                vm.isDeleting || vm.isUpdatingStatus || vm.isUpdatingSortOrder
              }
              // ✅ activa DnD sólo cuando procede (API Order sin filtros)
              enableDrag={vm.canReorder}
              // ✅ índice absoluto para calcular posiciones 1-based
              startIndex={vm.startIndex}
              // ✅ guardado diferido del reorden (se llama al pulsar Save en la tabla)
              onCommitOrder={vm.handleCommitOrder}
            />

            <Pagination
              current={vm.currentPage}
              totalPages={vm.totalPages}
              startIndex={vm.startIndex}
              endIndex={vm.endIndex}
              totalItems={vm.filteredCategories.length}
              onPrev={() =>
                vm.handlers.setCurrentPage(Math.max(1, vm.currentPage - 1))
              }
              onNext={() =>
                vm.handlers.setCurrentPage(
                  Math.min(vm.totalPages, vm.currentPage + 1)
                )
              }
            />
          </div>
        </div>
      </div>
    </div>
  );
};
