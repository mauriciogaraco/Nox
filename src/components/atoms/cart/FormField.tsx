import { CheckoutFormValues } from "@/types/system";
import { FieldErrors, UseFormRegister } from "react-hook-form";

interface Props {
  label: string;
  placeholder: string;
  register: UseFormRegister<CheckoutFormValues>;
  name: keyof CheckoutFormValues;
  errors: FieldErrors<CheckoutFormValues>;
  required?: boolean;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  pattern?: any;
  defaultValue?: string;
}

export const FormField = ({
  label,
  placeholder,
  register,
  name,
  errors,
  required,
  pattern,
  defaultValue,
}: Props) => (
  <div className="w-full flex flex-col space-y-1">
    <label className="text-xs font-semibold text-gray-600 ">
      {label} {required && <span className="text-red-500">*</span>}
    </label>
    <input
      {...register(name, {
        required: required ? "This field is required" : undefined,
        pattern: pattern,
      })}
      defaultValue={defaultValue || ""}
      className="w-full p-2 border rounded-md text-sm"
      placeholder={placeholder}
    />
    {errors[name as keyof typeof errors] && (
      <p className="text-red-500 text-xs">
        {(errors[name as keyof typeof errors]?.message as string) || ""}
      </p>
    )}
  </div>
);
