import React from "react";
import { motion } from "framer-motion";
import { MdOutlineDone } from "react-icons/md";
import ImageEmpty from "@/assets/base/illustration-gallery-icon.png";
import ActionsValueMenu from "@/components/admin/ui/actionValuesMenu";
import type { OptionValue } from "@/types/system";
import { GripVertical } from "lucide-react";

export interface OptionValueItemProps {
  value: OptionValue;
  isSelected: boolean;
  isActiveRow: boolean; // v.id === editingId
  isDeletingThis?: boolean; // isDeleting && valueToDelete === v.id
  showImages?: boolean;
  isAddingToGroups: boolean;
  onRowClick: (id: string) => void;
  onToggleSelect: (id: string) => void;
  onAddToGroups: (id: string) => void; // nueva prop para agregar a otros grupos
  onEdit: (id: string) => void;
  onDelete: (id: string) => void;
  onToggleHere: (v: OptionValue) => void; // enable/disable SOLO en este grupo
  onToggleAll: (v: OptionValue) => void; // enable/disable en TODOS los grupos (global)
  onDeleteGlobal: () => void;

  // 🔹 nuevas props
  draggable?: boolean;
  onDragStart?: () => void;
  onDragOver?: (e: React.DragEvent<HTMLDivElement>) => void;

  onDragEnd?: () => void;
  isDragging?: boolean;
}

const OptionValueItem: React.FC<OptionValueItemProps> = ({
  value: v,
  isSelected,
  isActiveRow,
  isDeletingThis = false,
  showImages = true,
  onRowClick,
  isAddingToGroups,
  onToggleSelect,
  onEdit,
  onAddToGroups,
  onDelete,
  onToggleHere,
  onToggleAll,
  onDeleteGlobal,
  draggable = false,
  onDragStart,
  onDragOver,
  onDragEnd,
  isDragging = false,
}) => {
  return (
    <div
      onClick={() => onRowClick(v.id)}
      className={[
        "flex justify-between mx-2 items-center p-2 rounded hover:bg-sapphire-950",
        isActiveRow ? "border-2 border-sapphire-400" : "",
        !v.isAvailable ? "opacity-60" : "",
        isDragging ? "bg-sapphire-900/60" : "",
      ].join(" ")}
    >
      <div className="flex items-center gap-2">
        <div
          className="mr-1 cursor-grab active:cursor-grabbing text-gray-400 hover:text-gray-200"
          draggable={draggable}
          onDragStart={(e) => {
            e.stopPropagation();
            if (onDragStart) onDragStart();
          }}
          onDragOver={(e) => {
            if (onDragOver) onDragOver(e);
          }}
          onDragEnd={(e) => {
            e.stopPropagation();
            if (onDragEnd) onDragEnd();
          }}
        >
          <GripVertical className="h-4 w-4" />
        </div>
        {/* Checkbox estilo “fancy” */}
        <div
          className="mr-1"
          onClick={(e) => {
            e.stopPropagation();
            onToggleSelect(v.id);
          }}
        >
          <motion.div
            whileTap={{ scale: 0.95 }}
            className={[
              "w-5 h-5 flex-shrink-0 border-2 rounded transition-all duration-200 flex justify-center items-center",
              isSelected
                ? "bg-sapphire-700 border-sapphire-600"
                : "bg-transparent border-gray-500",
            ].join(" ")}
          >
            {isSelected && <MdOutlineDone className="w-3.5 h-3.5 text-white" />}
          </motion.div>
        </div>

        {showImages && (
          <img
            src={v.imageUrl?.length ? v.imageUrl : ImageEmpty}
            alt={v.name}
            className="w-20 h-20 rounded"
            onClick={(e) => e.stopPropagation()}
          />
        )}

        <div>
          <div className="font-medium flex items-center gap-2">
            {v.name}
            <span
              className={[
                "text-[10px] px-2 py-0.5 rounded-full",
                v.isAvailable
                  ? "bg-green-500/20 text-green-300 border border-green-500/40"
                  : "bg-red-500/20 text-red-300 border border-red-500/40",
              ].join(" ")}
            >
              {v.isAvailable ? "Active" : "Disabled"}
            </span>
          </div>

          <div className="text-xs text-gray-400">
            +${v.extraPrice.toFixed(2)}
          </div>
          <div className="text-xs text-gray-500 italic"> {v.description}</div>
        </div>
      </div>

      <div className="flex items-center gap-2">
        <ActionsValueMenu
          onEdit={() => onEdit(v.id)}
          onDelete={() => onDelete(v.id)}
          onToggleHere={() => onToggleHere(v)}
          onToggleAll={() => onToggleAll(v)}
          isAvailable={v.isAvailable}
          isAddToGroups={isAddingToGroups}
          onAddToGroups={() => onAddToGroups(v.id)} // 🔹 PASAR FUNCIÓN AQUÍ
          isDeleting={isDeletingThis}
          onDeleteGlobal={onDeleteGlobal}
        />
      </div>
    </div>
  );
};

export default OptionValueItem;
