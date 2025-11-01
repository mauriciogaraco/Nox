/* eslint-disable @typescript-eslint/ban-ts-comment */
import { FaChevronRight } from "react-icons/fa";
import { PlusIcon } from "lucide-react";
import AddProductsForm from "./AddProductsForm";
import OptionsManager from "./OptionsManager";
import { TableSkeleton } from "@/components/skeletons/TableSkeleton";
import ImportPopover from "@/components/admin/Popover";
import ExportCsvButton from "@/components/admin/ExportCsvButton";
import { TableProducts } from "./TableProducts";
import { useProductsControllers } from "@/hooks/admin/useproductController";

export const Products = () => {
  const {
    // data
    products,
    isLoading,
    isUpdatingSortOrder,
    handleCommitOrder,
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

    // pagination
    totalPages,
    rangeStart,
    rangeEnd,
    totalItems,
  } = useProductsControllers();
  if (isLoading) return <TableSkeleton />;

  return (
    <div className="p-6 text-white">
      <div className="max-w-7xl mx-auto">
        <div className="flex items-center space-x-2 mb-6 text-sm">
          <button
            onClick={() => setActiveTab("products")}
            className={`font-medium ${
              activeTab === "products" ? "text-white" : "text-gray-400"
            }`}
          >
            Products
          </button>
          <FaChevronRight className="text-gray-400" />
          <button
            onClick={() => setActiveTab("options")}
            className={`font-medium ${
              activeTab === "options" ? "text-white" : "text-gray-400"
            }`}
          >
            Options
          </button>
        </div>

        {activeTab === "products" ? (
          <>
            {/* HEADER */}
            <div className="flex flex-col md:flex-row items-start md:justify-between md:items-center mb-6">
              <h1 className="text-2xl font-bold my-4 text-white">
                Products List
              </h1>
              <div className="flex gap-2 w-full md:w-auto">
                <button
                  onClick={() => openForm()}
                  className="bg-sapphire-500 hover:bg-sapphire-600 text-white px-4 py-2 rounded-md flex items-center"
                >
                  <PlusIcon className="h-5 w-5 mr-1" />
                  Add Product
                </button>
                <ImportPopover buttonLabel="Import" type="Product" />
                <ExportCsvButton entity="Product" />
              </div>
            </div>

            <div className="flex gap-4 z-20">
              {/* FORM COLUMN */}
              {showForm && (
                <div className="w-1/3">
                  <AddProductsForm
                    onClose={closeForm}
                    //@ts-ignore
                    onSave={handleSaveProduct}
                    //@ts-ignore
                    product={editingProduct ?? undefined}
                  />
                </div>
              )}

              <TableProducts
                endIndex={rangeEnd}
                rows={products}
                startIndex={rangeStart}
                enableDrag={canReorder}
                onRowEdit={openForm}
                onCommitOrder={handleCommitOrder}
                busy={isDeleting || isUpdatingStatus || isUpdatingSortOrder}
                showForm={showForm}
                products={products}
                isError={isError}
                activeFilter={activeFilter}
                setActiveFilter={setActiveFilter}
                categoryFilter={categoryFilter}
                setCategoryFilter={setCategoryFilter}
                nameFilter={nameFilter}
                setNameFilter={setNameFilter}
                // Estado de red/mutaciones
                isDeleting={isDeleting}
                isUpdatingStatus={isUpdatingStatus}
                // Paginación (server)
                currentPage={currentPage}
                setCurrentPage={setCurrentPage}
                totalPages={totalPages ?? 1}
                rangeStart={rangeStart}
                rangeEnd={rangeEnd}
                totalItems={totalItems}
                openForm={openForm}
                handleDeleteProduct={handleDeleteProduct}
                handleToggleStatus={handleToggleStatus}
                filtered={[]}
              />
            </div>
          </>
        ) : (
          <OptionsManager />
        )}
      </div>
    </div>
  );
};
