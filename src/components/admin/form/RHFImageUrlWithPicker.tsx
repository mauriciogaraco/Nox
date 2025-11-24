// src/components/admin/form/RHFImageUrlWithPicker.tsx
import React from "react";
import { UseFormRegister, FieldErrors, RegisterOptions } from "react-hook-form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { LuImagePlus } from "react-icons/lu";

interface RHFImageUrlWithPickerProps {
  name: string;
  label?: string;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  register: UseFormRegister<any>;
  errors?: FieldErrors;
  rules?: RegisterOptions;
  placeholder?: string;
  onOpenPicker: () => void;
  buttonLabel?: string;
  inputId?: string;
}

export const RHFImageUrlWithPicker: React.FC<RHFImageUrlWithPickerProps> = ({
  name,
  label = "Image URL",
  register,
  errors,
  rules,
  placeholder = "https://example.com/img.jpg",
  onOpenPicker,
  buttonLabel = "Select",
  inputId = "imageUrl",
}) => {
  const errorMsg = errors?.[name]?.message as string | undefined;

  return (
    <div className="flex flex-row w-full space-x-2 justify-between items-center">
      <div className="w-full">
        <label
          htmlFor={inputId}
          className="block text-sm mb-1 font-ArialRegular"
        >
          {label}
        </label>
        <Input
          id={inputId}
          type="text"
          placeholder={placeholder}
          className="w-full bg-transparent border border-sapphire-200 rounded-md p-2 text-white"
          {...register(name, rules)}
        />
        {errorMsg && (
          <span className="text-sm text-red-400 font-ArialRegular">
            {errorMsg}
          </span>
        )}
      </div>

      <div>
        <label
          htmlFor={inputId}
          className="block text-sm mb-1 font-ArialRegular"
        >
          {buttonLabel}
        </label>
        <Button
          type="button"
          variant="outline"
          className="flex items-center justify-center w-14 text-sapphire-900 hover:text-sapphire-800"
          onClick={onOpenPicker}
        >
          <LuImagePlus />
        </Button>
      </div>
    </div>
  );
};
