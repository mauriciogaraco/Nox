import React from "react";
import { Controller, Control } from "react-hook-form";
import { Switch } from "@/components/ui/switch";

interface RHFSwitchFieldProps {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  control: Control<any>;
  name: string;
  label: string;
  description?: string;
  className?: string;
}

export const RHFSwitchField: React.FC<RHFSwitchFieldProps> = ({
  control,
  name,
  label,
  description,
  className,
}) => {
  return (
    <div
      className={`flex items-center justify-between py-2 ${className ?? ""}`}
    >
      <div className="flex flex-col">
        <label className="text-sm font-ArialRegular">{label}</label>
        {description && (
          <span className="text-xs text-gray-400">{description}</span>
        )}
      </div>

      <Controller
        name={name}
        control={control}
        render={({ field }) => (
          <Switch
            className="!bg-gray-800 data-[state=checked]:!bg-sapphire-600"
            checked={!!field.value}
            onCheckedChange={(v) => field.onChange(v)}
          />
        )}
      />
    </div>
  );
};
