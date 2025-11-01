import { useGetOptionGroupsQuery } from "@/store/features/api/optionGroupApi";
import React, { useRef, useState } from "react";
import { Controller, Control } from "react-hook-form";
import { IoMdClose } from "react-icons/io";
import { ArrowUp, ArrowDown, GripVertical } from "lucide-react";

interface OptionGroupsSelectorProps {
  control: Control;
  name: string; // string[] de IDs en orden
  disabled?: boolean;
  className?: string;
}

export default function OptionGroupsSelector({
  control,
  name,
  disabled,
  className,
}: OptionGroupsSelectorProps) {
  const { data: groups, isLoading, isError } = useGetOptionGroupsQuery();

  // utilidades locales
  const moveItem = (arr: string[], from: number, to: number) => {
    if (from === to) return arr;
    const next = arr.slice();
    const [it] = next.splice(from, 1);
    next.splice(to, 0, it);
    return next;
  };
  const clamp = (n: number, min: number, max: number) =>
    Math.max(min, Math.min(n, max));

  // Drag state
  const dragIdRef = useRef<string | null>(null);
  const [overIndex, setOverIndex] = useState<number | null>(null);

  const renderBody = (
    fieldValue: string[],
    onChange: (ids: string[]) => void,
    errorMsg?: string
  ) => {
    const selectedIds = fieldValue ?? [];
    const selectedSet = new Set(selectedIds);
    const available = (groups ?? []).filter((g) => !selectedSet.has(g.id));

    const startDrag = (id: string) => (e: React.DragEvent) => {
      if (disabled) return;
      dragIdRef.current = id;
      e.dataTransfer.setData("text/plain", id);
      e.dataTransfer.effectAllowed = "move";
    };
    const endDrag = () => {
      dragIdRef.current = null;
      setOverIndex(null);
    };
    const onDragOverRow = (idx: number) => (e: React.DragEvent) => {
      if (disabled) return;
      e.preventDefault();
      setOverIndex(idx);
    };
    const onDropRow = (idx: number) => (e: React.DragEvent) => {
      if (disabled) return;
      e.preventDefault();
      const id = dragIdRef.current || e.dataTransfer.getData("text/plain");
      setOverIndex(null);
      dragIdRef.current = null;
      if (!id) return;

      const from = selectedIds.findIndex((x) => x === id);
      if (from < 0 || from === idx) return;
      const to = clamp(idx, 0, selectedIds.length - 1);
      onChange(moveItem(selectedIds, from, to));
    };

    const up = (i: number) => {
      if (disabled || i <= 0) return;
      onChange(moveItem(selectedIds, i, i - 1));
    };
    const down = (i: number) => {
      if (disabled || i >= selectedIds.length - 1) return;
      onChange(moveItem(selectedIds, i, i + 1));
    };

    return (
      <div
        className={`border border-gray-700 rounded-md p-2 text-xs text-white ${
          className ?? ""
        }`}
      >
        {/* Disponibles (click para añadir al final) */}
        <div className="flex flex-wrap gap-1">
          {available.map((g) => (
            <button
              key={g.id}
              type="button"
              disabled={disabled}
              onClick={() => onChange([...selectedIds, g.id])}
              className="px-3 py-1 bg-transparent border border-gray-700 rounded-full hover:bg-gray-800 transition disabled:opacity-50"
            >
              {g.name}
            </button>
          ))}
          {available.length === 0 && (
            <span className="text-gray-400">No more options</span>
          )}
        </div>

        <div className="border-t border-dashed border-gray-700 my-2" />

        {/* Seleccionadas (orden = índice) */}
        <div className="flex flex-col gap-1">
          {selectedIds.map((id, i) => {
            const g = groups?.find((x) => x.id === id);
            const isOver = overIndex === i;
            return (
              <div
                key={id}
                className={`cursor pointer flex items-center justify-between gap-2 px-2 py-1 bg-transparent border rounded-md border-gray-700 ${
                  isOver ? "ring-2 ring-sapphire-500" : ""
                }`}
                draggable={!disabled}
                onDragStart={startDrag(id)}
                onDragEnd={endDrag}
                onDragOver={onDragOverRow(i)}
                onDrop={onDropRow(i)}
              >
                <div className="flex items-center gap-2">
                  <span className="text-gray-400">#{i + 1}</span>
                  {!disabled && <GripVertical className="h-4 w-4 opacity-70" />}
                  <span>{g?.name ?? id}</span>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    className="p-1 rounded hover:bg-gray-800 disabled:opacity-40"
                    onClick={() => up(i)}
                    disabled={disabled || i === 0}
                    aria-label="Move up"
                    title="Move up"
                  >
                    <ArrowUp className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    className="p-1 rounded hover:bg-gray-800 disabled:opacity-40"
                    onClick={() => down(i)}
                    disabled={disabled || i === selectedIds.length - 1}
                    aria-label="Move down"
                    title="Move down"
                  >
                    <ArrowDown className="h-4 w-4" />
                  </button>
                  <IoMdClose
                    size={16}
                    className="cursor-pointer hover:text-red-400"
                    onClick={() =>
                      !disabled && onChange(selectedIds.filter((x) => x !== id))
                    }
                    title="Remove"
                    aria-label="Remove"
                  />
                </div>
              </div>
            );
          })}
          {selectedIds.length === 0 && (
            <span className="text-gray-400">No selected groups</span>
          )}
        </div>

        {errorMsg && <p className="text-sm text-red-400 mt-2">{errorMsg}</p>}
      </div>
    );
  };

  return (
    <div className="space-y-1">
      {isLoading && <p>Loading options…</p>}
      {isError && <p className="text-red-400">Error to load options</p>}
      {!isLoading && !isError && (
        <Controller
          name={name}
          control={control}
          defaultValue={[]}
          render={({ field, fieldState: { error } }) =>
            renderBody(
              field.value as string[],
              field.onChange,
              error?.message as string | undefined
            )
          }
        />
      )}
    </div>
  );
}
