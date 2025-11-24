// src/components/admin/form/RHFTextAreaField.tsx
import { cn } from "@/lib/utils";
import { ClassValue } from "clsx";
import React from "react";
import { FieldErrors, UseFormRegister } from "react-hook-form";

interface RHFTextAreaFieldProps {
  name: string;
  label: string;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  register: UseFormRegister<any>;
  errors?: FieldErrors;
  rows?: number;
  placeholder?: string;
  required?: boolean | string;
  className?: ClassValue;
  labelClassName?: ClassValue;
  textareaClassName?: ClassValue;
  errorClassName?: ClassValue;
}

export const RHFTextAreaField: React.FC<RHFTextAreaFieldProps> = ({
  name,
  label,
  register,
  errors,
  rows = 3,
  placeholder,
  required,
  className,
  labelClassName,
  textareaClassName = "text-white",
  errorClassName,
}) => {
  const errorMsg = errors?.[name]?.message as string | undefined;

  return (
    <div className={cn(className)}>
      <label
        className={cn(
          ["block text-sm mb-1 font-ArialRegular", labelClassName]
            .filter(Boolean)
            .join(" ")
        )}
      >
        {label}
      </label>
      <textarea
        rows={rows}
        placeholder={placeholder}
        className={[
          "w-full bg-transparent border border-sapphire-200 rounded-md p-2",
          textareaClassName,
        ]
          .filter(Boolean)
          .join(" ")}
        {...register(name, {
          required: typeof required === "string" ? required : required || false,
        })}
      />
      {errorMsg && (
        <span
          className={["text-sm text-red-400 font-ArialRegular", errorClassName]
            .filter(Boolean)
            .join(" ")}
        >
          {errorMsg}
        </span>
      )}
    </div>
  );
};
