import { Pagination } from "@/components/admin/categories/Pagination";
import ActionMenu from "@/components/admin/ui/actionMenu";
import { DropDownCategories } from "@/components/admin/ui/dropDownCategories";
import { DataError } from "@/components/atoms/DataError";
import { toast } from "@/hooks/use-toast";
import { Product } from "@/types/system";
import { GripVertical, Loader2, PlusIcon } from "lucide-react";
import React, { useEffect, useMemo, useState } from "react";

interface Props {
  showForm: boolean;
  activeFilter: "all" | "AVAILABLE";
  setActiveFilter: React.Dispatch<React.SetStateAction<"all" | "AVAILABLE">>;
  categoryFilter: string;
  setCurrentPage: React.Dispatch<React.SetStateAction<number>>;
  setNameFilter: React.Dispatch<React.SetStateAction<string>>;
  nameFilter: string;
  isError: boolean;
  products: Product[];
  startIndex: number;
  rows: Product[];
  onRowEdit: (c: Product) => void;
  endIndex: number;
  filtered: Product[];
  handleDeleteProduct: (id: string) => void;
  handleToggleStatus: (id: string) => void;
  openForm: (p: Product) => void;
  setCategoryFilter: React.Dispatch<React.SetStateAction<string>>;
  isDeleting: boolean;
  isUpdatingStatus: boolean;
  currentPage: number;
  totalPages: number;
  rangeStart: number; // calculado en el contenedor con meta
  rangeEnd: number; // idem
  totalItems: number; // idem
  busy?: boolean;
  onReorder?: (id: string, newAbsPos1Based: number) => Promise<void> | void;

  // Guardado diferido (recomendado)
  onCommitOrder?: (
    changes: Array<{ id: string; newSortOrder: number }>
  ) => Promise<void> | void;
  // Drag & drop
  enableDrag?: boolean;
}

export const TableProducts = ({
  showForm,
  isError,
  startIndex,

  onCommitOrder,
  onReorder,
  activeFilter,
  setActiveFilter,
  categoryFilter,
  setCategoryFilter,
  nameFilter,
  setNameFilter,
  rows,
  busy,
  enableDrag,
  currentPage,
  setCurrentPage,
  totalPages,
  rangeStart,
  rangeEnd,
  totalItems,
  isDeleting,
  isUpdatingStatus,
  openForm,
  handleDeleteProduct,
  handleToggleStatus,
}: Props) => {
  // Estado local de filas (para reordenar sin tocar props)
  const [localRows, setLocalRows] = useState<Product[]>(rows);
  // Cambios pendientes: id -> newSortOrder (1-based absoluto)
  const [pendingMap, setPendingMap] = useState<Map<string, number>>(new Map());
  // UX drag
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const [overIndex, setOverIndex] = useState<number | null>(null);
  // Guardando
  const [saving, setSaving] = useState(false);

  const pendingChanges = useMemo(
    () =>
      Array.from(pendingMap.entries()).map(([id, newSortOrder]) => ({
        id,
        newSortOrder,
      })),
    [pendingMap]
  );

  const hasChanges = pendingChanges.length > 0;

  // Sincroniza cuando cambian props.rows (si no estamos guardando ni arrastrando)
  useEffect(() => {
    if (saving || draggingId || hasChanges) return;

    setLocalRows(rows);
    setPendingMap(new Map());
  }, [rows, saving, draggingId, hasChanges]);

  // Lista de cambios calculada a partir del Map

  /** Reordena un array local moviendo un item a otro índice */
  const moveItem = (arr: Product[], fromIdx: number, toIdx: number) => {
    if (fromIdx === toIdx) return arr;
    const copy = arr.slice();
    const [item] = copy.splice(fromIdx, 1);
    copy.splice(toIdx, 0, item);
    return copy;
  };

  // Drag handlers
  const handleDragStart = (e: React.DragEvent, id: string) => {
    if (!enableDrag) return;
    e.dataTransfer.setData("text/plain", id);
    setDraggingId(id);
  };

  const handleDragEnd = () => {
    setDraggingId(null);
    setOverIndex(null);
  };

  const handleDragOver = (e: React.DragEvent, i: number) => {
    if (!enableDrag) return;
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
    setOverIndex(i);
  };

  const handleDrop = (e: React.DragEvent, dropIndex: number) => {
    if (!enableDrag) return;
    e.preventDefault();
    const dragId = e.dataTransfer.getData("text/plain");
    setOverIndex(null);
    setDraggingId(null);
    if (!dragId) return;

    const fromIndex = localRows.findIndex((r) => r.id === dragId);
    if (fromIndex < 0) return;
    if (fromIndex === dropIndex) return; // sin cambios

    // Reordenar localmente
    const next = moveItem(localRows, fromIndex, dropIndex);
    setLocalRows(next);

    // Calcular posición absoluta 1-based (paginación)
    const newAbsPos = startIndex + dropIndex;
    console.log("newAbsPos", newAbsPos);
    // Registrar/actualizar cambio pendiente
    setPendingMap((prev) => {
      const m = new Map(prev);
      m.set(dragId, newAbsPos);
      return m;
    });
  };

  const rowDragClass = (i: number) =>
    enableDrag && overIndex === i ? "ring-2 ring-sapphire-500" : "";

  const rowChangedClass = (id: string) =>
    pendingMap.has(id) ? "bg-sapphire-900/30" : "";

  // Guardar todos los cambios pendientes (con rollback y toasts)
  const handleSave = async () => {
    if (saving) return;

    if (!hasChanges) {
      toast({
        className:
          "bg-white text-gray-800 border-l-4 border-l-mustard-yellow border border-gray-200 shadow-lg rounded-lg p-4",
        title: "No changes",
        description: "There is not order to save.",
      });
      return;
    }

    setSaving(true);

    // Snapshot para rollback si falla
    const prevRows = localRows.slice();
    const prevPending = new Map(pendingMap);

    try {
      if (onCommitOrder) {
        await onCommitOrder(pendingChanges);
      } else if (onReorder) {
        // Fallback: secuencial para evitar estados parciales raros
        for (const c of pendingChanges) {
          await onReorder(c.id, c.newSortOrder);
        }
      } else {
        // No hay handler: informa y no limpies cambios (para no perderlos)
        toast({
          className:
            "bg-white text-gray-800 border-l-4 border-l-mustard-yellow border border-gray-200 shadow-lg rounded-lg p-4",
          title: "No handler",
          description:
            "Do not config onCommitOrder/onReorder. We do not save the order.",
        });
        return;
      }

      // Éxito
      setPendingMap(new Map());
      toast({
        className:
          "bg-white text-gray-800 border-l-4 border-l-green-400 border border-gray-200 shadow-lg rounded-lg p-4",
        title: "✅ Save",
        description: "Productos orders was update successfully",
      });
    } catch (err) {
      // Rollback local si falla
      setLocalRows(prevRows);
      setPendingMap(prevPending);

      toast({
        className:
          "bg-white text-gray-800 border-l-4 border-l-red-400 border border-gray-200 shadow-lg rounded-lg p-4",
        title: "❌ Error ",
        description:
          err?.data?.message ||
          err?.message ||
          "Sorry , was an error to save the order",
      });
    } finally {
      setSaving(false);
    }
  };

  // (Opcional) Descartar cambios locales
  const handleReset = () => {
    setLocalRows(rows);
    setPendingMap(new Map());
  };
  return (
    <div
      className={`${
        showForm ? "w-2/3" : "w-full"
      } p-6 border-2 border-[#3948a4] rounded-lg`}
    >
      {/* Filters */}
      <div className="flex flex-wrap gap-2 mb-4">
        {(["all", "AVAILABLE"] as const).map((f) => (
          <button
            key={f}
            className={`px-4 py-2 rounded-md ${
              activeFilter === f
                ? "bg-gray-800 text-white"
                : "border border-gray-600 text-gray-300"
            }`}
            onClick={() => {
              setActiveFilter(f);
              setCurrentPage(1);
            }}
          >
            {f === "all" ? "All Products" : "Active"}
          </button>
        ))}

        <DropDownCategories
          categoryFilter={categoryFilter}
          setCategoryFilter={(c) => {
            setCategoryFilter(c);
            setCurrentPage(1);
          }}
          setCurrentPage={setCurrentPage}
        />

        <div className="relative flex-grow ml-2">
          <input
            type="text"
            placeholder="Filter by product name"
            className="bg-transparent border border-gray-600 rounded-md px-4 py-2 pl-10 w-full"
            value={nameFilter}
            onChange={(e) => {
              setNameFilter(e.target.value);
              setCurrentPage(1);
            }}
          />
          <PlusIcon className="h-5 w-5 text-gray-400 absolute left-3 top-2.5" />
        </div>
      </div>

      {/* Table */}
      <div className="overflow-auto">
        <div className="flex items-center justify-end gap-2 mb-3">
          <button
            type="button"
            onClick={handleReset}
            disabled={!hasChanges || saving}
            className={`px-3 py-2 rounded-md border ${
              hasChanges && !saving
                ? "border-gray-600 text-gray-200 hover:bg-gray-800"
                : "border-gray-700 text-gray-500 cursor-not-allowed"
            }`}
          >
            Reset
          </button>
          <button
            type="button"
            onClick={handleSave}
            disabled={!hasChanges || saving || busy}
            className={`px-4 py-2 rounded-md ${
              hasChanges && !saving && !busy
                ? "bg-sapphire-500 hover:bg-sapphire-600 text-white"
                : "bg-sapphire-900 text-gray-400 cursor-not-allowed"
            } flex items-center gap-2`}
          >
            {saving && <Loader2 className="h-4 w-4 animate-spin" />}
            Save
          </button>
        </div>
        <table className="min-w-max w-full border-collapse">
          <thead>
            <tr className="border-b border-gray-700">
              {[
                "",
                "PRODUCT",
                "PRICE",
                "CATEGORIES",
                "TYPE",
                "DATE",
                "Actions",
              ].map((th) => (
                <th key={th} className="py-3 px-4 text-left">
                  {th}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {isError ? (
              <DataError title={"Error to show products"} darkTheme={false} />
            ) : (
              localRows.map((p, i) => (
                <tr
                  key={p.id}
                  className={`border-b border-gray-800 hover:bg-gray-900 ${rowDragClass(
                    i
                  )} ${rowChangedClass(p.id)}`}
                  onDragOver={(e) => handleDragOver(e, i)}
                  onDrop={(e) => handleDrop(e, i)}
                >
                  {/* Handle */}
                  <td className="py-3 px-4">
                    {enableDrag ? (
                      <button
                        type="button"
                        className="cursor-grab active:cursor-grabbing opacity-70 hover:opacity-100"
                        title="Drag to reorder"
                        draggable
                        onClick={(e) => e.stopPropagation()}
                        onMouseDown={(e) => e.stopPropagation()}
                        onDragStart={(e) => handleDragStart(e, p.id)}
                        onDragEnd={handleDragEnd}
                        aria-grabbed={draggingId === p.id}
                      >
                        <GripVertical className="h-4 w-4" />
                      </button>
                    ) : null}
                  </td>
                  <td className="py-3 px-4" onClick={() => openForm(p)}>
                    <div className="flex items-center">
                      <img
                        src={p.imageLeft.url || "/placeholder.svg"}
                        alt={p.name}
                        className="w-10 h-10 rounded-md mr-3"
                      />
                      <div>
                        <div className="font-medium">{p.name}</div>
                        <div
                          className={`text-xs mt-1 px-2 py-0.5 rounded-full inline-block ${
                            p.status === "AVAILABLE"
                              ? "bg-teal-900 text-teal-300"
                              : "bg-red-900 text-red-300"
                          }`}
                        >
                          {p.status}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="py-2 px-2">
                    {p.salePrice !== null &&
                    p.salePrice < p.price &&
                    p.salePrice > 0 ? (
                      <>
                        <p className="line-through ">${p.price.toFixed(2)}</p>
                        <p>${p.salePrice.toFixed(2)}</p>{" "}
                      </>
                    ) : (
                      <p>${p.price.toFixed(2)}</p>
                    )}
                  </td>
                  <td className="py-3 px-4">
                    {" "}
                    <div className="flex flex-wrap gap-1">
                      <span className="text-xs">{p.category.name}</span>{" "}
                    </div>{" "}
                  </td>
                  <td className="py-3 px-4 text-xs">{p.type}</td>
                  <td className="py-3 px-4 text-sm text-gray-400">
                    {new Date(p.createdAt).toLocaleDateString("es-ES", {
                      day: "2-digit",
                      month: "2-digit",
                      year: "numeric",
                    })}
                  </td>

                  <td className="py-3 px-4 text-center relative">
                    <ActionMenu
                      onEdit={() => openForm(p)}
                      isDeleting={isDeleting || isUpdatingStatus}
                      onDelete={() => handleDeleteProduct(p.id)}
                      onToggleStatus={() => handleToggleStatus(p.id)}
                      isAvailable={p.status === "AVAILABLE"}
                    />
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <Pagination
        current={currentPage}
        totalPages={totalPages}
        startIndex={rangeStart}
        endIndex={rangeEnd}
        totalItems={totalItems}
        onPrev={() => setCurrentPage((p) => Math.max(1, p - 1))}
        onNext={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
      />
    </div>
  );
};
