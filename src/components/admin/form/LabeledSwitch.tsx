// src/components/admin/form/LabeledSwitch.tsx
import React from "react";
import { Switch } from "@/components/ui/switch";

interface LabeledSwitchProps {
  label: string;
  description?: string;
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
  className?: string;
}

export const LabeledSwitch: React.FC<LabeledSwitchProps> = ({
  label,
  description,
  checked,
  onCheckedChange,
  className,
}) => {
  return (
    <div className={`flex items-center justify-between ${className ?? ""}`}>
      <div>
        <label className="text-sm font-ArialRegular">{label}</label>
        {description && (
          <p className="text-[10px] text-gray-400 mt-1">{description}</p>
        )}
      </div>
      <Switch
        className="!bg-gray-800 data-[state=checked]:!bg-sapphire-600"
        checked={checked}
        onCheckedChange={onCheckedChange}
      />
    </div>
  );
};
