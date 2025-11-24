// src/components/admin/form/RHFCategorySelect.tsx
import React from "react";
import { Control, Controller, FieldErrors } from "react-hook-form";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui/select";

interface Category {
  id: string;
  name: string;
}

interface RHFCategorySelectProps {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  control: Control<any>;
  name?: string;
  label?: string;
  errors?: FieldErrors;
  categories?: Category[];
  loading: boolean;
  loadError: boolean;
  disabled?: boolean;
  requiredMessage?: string;
}

export const RHFCategorySelect: React.FC<RHFCategorySelectProps> = ({
  control,
  name = "category",
  label = "Category",
  errors,
  categories,
  loading,
  loadError,
  disabled,
  requiredMessage = "Selecciona una categoría",
}) => {
  const errorMsg = errors?.[name]?.message as string | undefined;

  return (
    <div>
      <label className="block text-sm mb-1 font-ArialRegular">{label}</label>

      {loading && (
        <p className="text-xs text-gray-400">Loading categories...</p>
      )}

      {loadError && (
        <p className="text-sm text-red-400">Error to load categories</p>
      )}

      {!loading && !loadError && (!categories || categories.length === 0) && (
        <p className="text-xs text-gray-400">No categories to show</p>
      )}

      {!loading && !loadError && categories && categories.length > 0 && (
        <Controller
          name={name}
          control={control}
          rules={{ required: requiredMessage }}
          render={({ field }) => (
            <Select
              onValueChange={field.onChange}
              value={field.value}
              disabled={disabled}
            >
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Selecciona categoría" />
              </SelectTrigger>
              <SelectContent>
                {categories.map((cat) => (
                  <SelectItem key={cat.id} value={cat.name}>
                    {cat.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
        />
      )}

      {errorMsg && <p className="text-sm text-red-400 mt-1">{errorMsg}</p>}
    </div>
  );
};
