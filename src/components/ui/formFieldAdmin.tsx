/* eslint-disable @typescript-eslint/no-explicit-any */

import { FieldErrors, UseFormRegister } from "react-hook-form";
import { useId } from "react";
import { ProductSend } from "@/pages/Admin/types/products";

interface Props {
  label: string;
  placeholder: string;
  register: UseFormRegister<ProductSend>;
  name: keyof ProductSend;
  errors: FieldErrors<ProductSend>;
  required?: boolean;
  pattern?: any;
  defaultValue?: string;

  /** Clases opcionales para estilizar */
  wrapperClassName?: string;
  labelClassName?: string;
  inputClassName?: string;
  errorClassName?: string;
}

export const FormFieldAdmin = ({
  label,
  placeholder,
  register,
  name,
  errors,
  required,
  pattern,
  defaultValue,

  // clases opcionales
  wrapperClassName,
  labelClassName,
  inputClassName,
  errorClassName,
}: Props) => {
  const reactId = useId();
  // id accesible y único por campo
  const fieldId = `${String(name)}-${reactId}`;

  const error = errors[name];

  return (
    <div className={`w-full flex flex-col space-y-1 ${wrapperClassName ?? ""}`}>
      <label
        htmlFor={fieldId}
        className={`block text-sm mb-1 font-ArialRegular ${
          labelClassName ?? ""
        }`}
      >
        {label} {required && <span className="text-red-500">*</span>}
      </label>

      <input
        id={fieldId}
        aria-invalid={!!error || undefined}
        aria-describedby={error ? `${fieldId}-error` : undefined}
        {...register(name, {
          required: required ? "This field is required" : undefined,
          pattern,
        })}
        defaultValue={defaultValue || ""}
        className={`w-full border bg-transparent py-1 px-2 border-sapphire-200 rounded-md text-white ${
          inputClassName ?? ""
        }`}
        placeholder={placeholder}
      />

      {error && (
        <p
          id={`${fieldId}-error`}
          className={`text-sm text-red-400 font-ArialRegular ${
            errorClassName ?? ""
          }`}
        >
          {(error?.message as string) || ""}
        </p>
      )}
    </div>
  );
};
