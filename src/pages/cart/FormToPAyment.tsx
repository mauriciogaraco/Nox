import { RootState } from "@/store/store";

import {
  Controller,
  FieldErrors,
  UseFormRegister,
  Control,
} from "react-hook-form";
import { FaMapMarkerAlt } from "react-icons/fa";
import { FaStore } from "react-icons/fa6";
import { useSelector } from "react-redux";
import { IMaskInput } from "react-imask";
import { StateSelect } from "@/components/admin/ui/StateSelect";
import { OrderState } from "../../store/features/slices/orderSlice";
import { User } from "@/store/features/slices/authSlice";
import { CheckoutFormValues } from "@/types/system";
import { Mybag } from "@/components/atoms/cart/Mybag";
import { FormField } from "@/components/atoms/cart/FormField";

interface Props {
  userAuth?: User | null;
  register: UseFormRegister<CheckoutFormValues>;
  control: Control<CheckoutFormValues>;
  errors: FieldErrors<CheckoutFormValues>;
  orderState: OrderState;
}
export const FormToPAyment = ({
  userAuth,
  register,
  control,
  errors,
  orderState,
}: Props) => {
  const addressState = useSelector((s: RootState) => s.address);
  return (
    <div className="w-full">
      <div className="  text-sapphire-900 font-ArialBold">
        {/* Pickup & Address */}
        <div className="bg-white p-6 rounded-lg shadow border text-sapphire-900 mb-2">
          <div className="flex md:flex-row flex-col justify-between mb-2">
            <div className="flex items-center">
              <FaStore size={28} className="mr-2" />
              <span className="font-ArialBold">
                {addressState.savedAddress?.city}
              </span>
            </div>
            <div className="flex items-center">
              <FaMapMarkerAlt size={28} className="mr-2" />
              <p className="line-clamp-2 max-w-[200px]">
                {addressState.savedAddress?.fullAddress}
              </p>
            </div>
          </div>
          <span className="font-ArialBold text-lg mb-6">Billing Address</span>
          {/* Customer inputs */}
          <div className="space-y-2">
            {/* Name */}
            <div className="flex flex-col space-x-2 md:flex-row justify-between">
              <FormField
                label="First Name"
                placeholder="Your name"
                register={register}
                name="name"
                errors={errors}
                required
              />
              <FormField
                label="Last Name"
                placeholder="Your Last Name"
                register={register}
                name="lastName"
                errors={errors}
                required
              />
            </div>

            <FormField
              label="Company"
              placeholder="Company"
              register={register}
              name="company"
              errors={errors}
            />

            <FormField
              label="Address"
              placeholder="Address"
              register={register}
              name="street"
              errors={errors}
              required
            />
            <FormField
              label="Apartment"
              placeholder="Apartment, suite, unit or floor (Optional)"
              register={register}
              name="apartment"
              errors={errors}
            />

            <div className="w-full">
              <StateSelect
                control={control}
                name="billingState"
                label="State"
                required
                placeholder="Select your state"
              />
              {errors.billingState && (
                <p className="text-red-500 text-sm">
                  {errors.billingState.message}
                </p>
              )}
            </div>

            <div className="flex flex-col space-x-2 md:flex-row justify-between">
              <FormField
                label="City"
                placeholder="Enter your city"
                register={register}
                name="billingCity"
                errors={errors}
                required
              />
              <FormField
                label="Zip Code"
                placeholder="Zip Code"
                register={register}
                name="zipCode"
                errors={errors}
                required
              />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-start">
              <div className="w-full flex flex-col space-y-1 ">
                <label className="text-xs font-semibold text-gray-600">
                  Phone Number<span className="text-red-500">*</span>
                </label>
                <Controller
                  name="phone"
                  control={control}
                  rules={{
                    required: "Required",
                    pattern: {
                      value: /^\+1 \(\d{3}\) \d{3}-\d{4}$/,
                      message: "Invalid US phone number",
                    },
                  }}
                  render={({ field }) => (
                    <IMaskInput
                      mask="+1 (000) 000-0000"
                      definitions={{ 0: /[0-9]/ }}
                      inputRef={field.ref} // <-- RHF necesita un ref con focus()
                      value={field.value ?? ""} // <-- controlado
                      onAccept={(val) => field.onChange(val)}
                      onBlur={field.onBlur}
                      name={field.name}
                      className="w-full p-2 border rounded-md text-sm"
                      placeholder="+1 (555) 123-4567"
                    />
                  )}
                />
                {errors.phone && (
                  <p className="text-red-500 text-sm">{errors.phone.message}</p>
                )}
              </div>
              <FormField
                label="Email"
                defaultValue={userAuth?.email || ""}
                placeholder="you@example.com"
                register={register}
                name="customerEmail"
                errors={errors}
                required
                pattern={{
                  value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                  message: "Invalid email",
                }}
              />
            </div>
          </div>
        </div>

        <Mybag orderState={orderState} register={register} />
      </div>
    </div>
  );
};
