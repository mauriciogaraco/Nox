// src/components/admin/option-values/OptionValuesToolbar.tsx
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";
import { MdOutlineDone, MdRemove } from "react-icons/md";
import React, { useState } from "react";
import OptionPickerModal from "./OptionPickerModal";
import { GripVertical } from "lucide-react";

interface Props {
  allChecked: boolean;
  someChecked: boolean;
  selectedCount: number;
  onToggleAll: () => void;
  onBulkEnable: () => void;
  onBulkDisable: () => void;
  disabled?: boolean;
  groupId?: string;
  isloadingDragin: boolean;
  hasPendingOrder: boolean;
  onDrop?: () => void;
}

export default function OptionValuesToolbar({
  allChecked,
  someChecked,
  selectedCount,
  onToggleAll,
  onBulkEnable,
  hasPendingOrder,
  isloadingDragin,
  onBulkDisable,
  groupId,
  onDrop,
  disabled,
}: Props) {
  const [open, setopen] = useState(false);
  return (
    <div>
      <div className="justify-between mb-2 items-end flex ">
        <Button
          variant="outline"
          className="text-yellow-500 border-yellow-500"
          onClick={() => setopen(true)}
        >
          Search
        </Button>
        <Button
          variant="outline"
          disabled={isloadingDragin || !hasPendingOrder}
          className="text-sapphire-500 border-sapphire-400"
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            if (onDrop) onDrop();
          }}
        >
          {isloadingDragin ? (
            "Loading..."
          ) : (
            <>
              <GripVertical className="h-4 w-4" /> Save order
            </>
          )}
        </Button>
      </div>
      <div className="flex items-center justify-between mt-1 mb-3">
        <div className="flex items-center gap-3">
          <label className="flex items-center space-x-2 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={allChecked}
              onChange={onToggleAll}
              aria-checked={someChecked ? "mixed" : allChecked}
              className="hidden"
            />
            <motion.div
              whileTap={{ scale: 0.95 }}
              className={`w-6 h-6 flex-shrink-0 border-2 rounded transition-all duration-200 flex justify-center items-center
              ${
                allChecked || someChecked
                  ? "bg-sapphire-700 border-sapphire-600"
                  : "bg-transparent border-gray-500"
              }
            `}
            >
              {someChecked ? (
                <MdRemove className="w-4 h-4 text-white" />
              ) : allChecked ? (
                <MdOutlineDone className="w-4 h-4 text-white" />
              ) : null}
            </motion.div>
            <span className="text-sm">Select all</span>
          </label>
          <span className="text-xs text-gray-400">
            {selectedCount} selected
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            variant="outline"
            className="text-green-400 border-green-400 hover:text-green-300 hover:border-green-300"
            disabled={disabled || selectedCount === 0}
            onClick={onBulkEnable}
          >
            Enable selected
          </Button>
          <Button
            variant="outline"
            className="text-red-400 border-red-400 hover:text-red-300 hover:border-red-300"
            disabled={disabled || selectedCount === 0}
            onClick={onBulkDisable}
          >
            Disable selected
          </Button>

          <OptionPickerModal
            groupId={groupId}
            open={open}
            onClose={() => setopen(!open)}
          />
        </div>
      </div>
    </div>
  );
}
