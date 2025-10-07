import React from "react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { MoreVertical } from "lucide-react";
import { AiOutlineLoading3Quarters } from "react-icons/ai";

export interface ActionsValueMenuProps {
  onEdit: () => void;
  onDelete: () => void;
  onToggleHere: () => void; // habilitar/deshabilitar SOLO en este grupo
  onToggleAll: () => void; // habilitar/deshabilitar en TODOS los grupos
  isAvailable: boolean;
  onAddToGroups: () => void; // nueva prop para agregar a otros grupos
  isAddToGroups: boolean;
  isDeleting?: boolean;
  isBusy?: boolean; // opcional: si estás ejecutando alguna acción
  onDeleteGlobal?: () => void;
  isDeletingBulk?: boolean;
}

const ActionsValueMenu: React.FC<ActionsValueMenuProps> = ({
  onEdit,
  onDelete,
  onToggleHere,
  onToggleAll,
  onAddToGroups,
  isAddToGroups,
  isAvailable,
  isDeleting = false,
  isBusy = false,
  onDeleteGlobal,
}) => {
  // Si está borrando (o en busy), mostramos spinner para feedback rápido
  if (isDeleting || isBusy || isAddToGroups) {
    return (
      <div className="p-1">
        <AiOutlineLoading3Quarters className="h-5 w-5 text-gray-300 animate-spin" />
      </div>
    );
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className="text-gray-300 hover:text-sapphire-950"
        >
          <MoreVertical className="h-4 w-4" />
        </Button>
      </DropdownMenuTrigger>

      <DropdownMenuContent
        align="end"
        className="bg-[#15203a] text-white border border-sapphire-700"
      >
        <DropdownMenuItem
          onSelect={() => {
            requestAnimationFrame(() => onAddToGroups());
          }}
          className="cursor-pointer"
        >
          Add to other groups
        </DropdownMenuItem>
        <DropdownMenuItem onClick={onToggleHere} className="cursor-pointer">
          {isAvailable ? "Disable here" : "Enable here"}
        </DropdownMenuItem>

        <DropdownMenuItem onClick={onToggleAll} className="cursor-pointer">
          {isAvailable ? "Disable all" : "Enable all"}
        </DropdownMenuItem>

        <DropdownMenuItem onClick={onEdit} className="cursor-pointer">
          Edit
        </DropdownMenuItem>

        <DropdownMenuItem
          onClick={onDelete}
          className="cursor-pointer text-red-300"
        >
          Delete here
        </DropdownMenuItem>
        <DropdownMenuItem
          onClick={onDeleteGlobal}
          className="cursor-pointer text-red-400"
        >
          Delete on All
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
};

export default ActionsValueMenu;
