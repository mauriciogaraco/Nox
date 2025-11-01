import ActionMenu from "@/components/admin/ui/actionMenu";
import DEfaultImage from "@/assets/base/illustration-gallery-icon.png";
import type { Category } from "@/types/system";
import { useEffect, useMemo, useState } from "react";
import { GripVertical, Loader2 } from "lucide-react";

type Props = {
  rows: Category[];
  onRowEdit: (c: Category) => void;
  onDelete: (id: string) => void;
  onToggleStatus: (id: string) => void;
  busy?: boolean;

  // Drag & drop
  enableDrag?: boolean;
  startIndex?: number; // índice base del paginado (0-based)
  onReorder?: (id: string, newAbsPos1Based: number) => Promise<void> | void;

  // Guardado diferido (recomendado)
  onCommitOrder?: (
    changes: Array<{ id: string; newSortOrder: number }>
  ) => Promise<void> | void;
};

export function CategoriesTable({
  rows,
  onRowEdit,
  onDelete,
  onToggleStatus,
  busy,
  enableDrag = false,
  startIndex = 0,
  onReorder,
  onCommitOrder,
}: Props) {
  // Estado local de filas (para reordenar sin tocar props)
  const [localRows, setLocalRows] = useState<Category[]>(rows);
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
  const moveItem = (arr: Category[], fromIdx: number, toIdx: number) => {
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
    const newAbsPos = startIndex + dropIndex + 1;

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

  // Guardar todos los cambios pendientes
  const handleSave = async () => {
    if (!hasChanges || saving) return;
    setSaving(true);
    try {
      if (onCommitOrder) {
        await onCommitOrder(pendingChanges);
      } else if (onReorder) {
        // fallback: una a una
        await Promise.all(
          pendingChanges.map((c) => onReorder(c.id, c.newSortOrder))
        );
      } else {
        // No hay handler disponible → no hacer nada, pero no romper.
        console.log(
          "[CategoriesTable] No onCommitOrder/onReorder handler provided."
        );
      }
      // Si todo sale bien, limpiamos cambios
      setPendingMap(new Map());
    } catch (err) {
      // Requerido: loguear error
      console.log("Error saving category sort order:", err);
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
    <div className="w-full overflow-x-scroll md:overflow-x-auto scrollbar-thin scrollbar-thumb-gray-600 scrollbar-track-gray-800">
      {/* Barra de acciones para guardar/descartar */}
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

      <table className=" min-w-max  w-full border-collapse">
        <thead>
          <tr className="border-b border-gray-700">
            <th className="w-8 px-2 py-3 md:px-4 text-left"></th>
            <th className="px-2 py-3 md:px-4 text-left">CATEGORY</th>
            <th className="py-3 px-2 md:px-4 text-left">MONEY COLLECTED</th>
            <th className="py-3 px-2 md:px-4 text-left">CREATION DATE</th>
            <th className="py-3 px-2 md:px-4 text-left">STATUS</th>
            <th className="py-3 px-2 md:px-4 text-center">Actions</th>
          </tr>
        </thead>
        <tbody>
          {localRows.map((category, i) => (
            <tr
              key={category.id}
              className={`border-b border-gray-800 hover:bg-gray-900 ${rowDragClass(
                i
              )} ${rowChangedClass(category.id)}`}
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
                    onDragStart={(e) => handleDragStart(e, category.id)}
                    onDragEnd={handleDragEnd}
                    aria-grabbed={draggingId === category.id}
                  >
                    <GripVertical className="h-4 w-4" />
                  </button>
                ) : null}
              </td>

              {/* Celda editable (abre modal/editor) */}
              <td className="py-3 px-4" onClick={() => onRowEdit(category)}>
                <div className="flex items-center">
                  <img
                    src={category.imageUrl || DEfaultImage}
                    alt={category.name}
                    className="w-10 h-10 rounded-md mr-3"
                  />
                  <div>
                    <div className="font-medium">{category.name}</div>
                    {category.shortDescription && (
                      <div className="text-xs text-gray-400">
                        {category.shortDescription}
                      </div>
                    )}
                    {/* Hint del nuevo sortOrder si cambió */}
                    {pendingMap.has(category.id) && (
                      <div className="text-[11px] text-sapphire-300 mt-0.5">
                        New position: {pendingMap.get(category.id)}
                      </div>
                    )}
                  </div>
                </div>
              </td>

              <td className="py-3 px-4">
                ${Number(category.accumulated ?? 0).toFixed(2)}
              </td>

              <td className="py-3 px-4 text-sm text-gray-400">
                {new Date(category.createdAt).toLocaleDateString("es-ES", {
                  day: "2-digit",
                  month: "2-digit",
                  year: "numeric",
                })}
              </td>

              <td className="py-3 px-4">
                <span
                  className={`text-xs px-2 py-0.5 rounded-full inline-block ${
                    category.status === "AVAILABLE"
                      ? "bg-teal-900 text-teal-300"
                      : "bg-red-900 text-red-300"
                  }`}
                >
                  {category.status}
                </span>
              </td>

              <td className="py-3 px-4 text-center">
                <ActionMenu
                  onEdit={() => onRowEdit(category)}
                  isDeleting={!!busy || saving}
                  onDelete={() => onDelete(category.id)}
                  onToggleStatus={() => onToggleStatus(category.id)}
                  isAvailable={category.status === "AVAILABLE"}
                />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
