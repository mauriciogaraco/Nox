import { InputNumber } from "@/components/ui/InputNumber";
import React from "react";
import { Controller, Control, FieldErrors } from "react-hook-form";

interface RHFNumberFieldProps {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  control: Control<any>;
  name: string;
  label: string;
  variant?: "price" | "integer";
  placeholder?: string;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  rules?: any;
  errors?: FieldErrors;
  className?: string;
}

export const RHFNumberField: React.FC<RHFNumberFieldProps> = ({
  control,
  name,
  label,
  variant = "price",
  placeholder,
  rules,
  errors,
  className,
}) => {
  const errorMsg = errors?.[name]?.message as string | undefined;

  return (
    <div className={className}>
      <label className="block text-sm mb-1 font-ArialRegular">{label}</label>

      <Controller
        control={control}
        name={name}
        rules={rules}
        render={({ field }) => (
          <InputNumber
            variant={variant}
            value={field.value ?? 0}
            onChange={field.onChange}
            placeholder={placeholder}
            className="w-full border p-2 border-sapphire-200 rounded-md text-white"
          />
        )}
      />

      {errorMsg && (
        <span className="text-sm text-red-400 font-ArialRegular">
          {errorMsg}
        </span>
      )}
    </div>
  );
};
