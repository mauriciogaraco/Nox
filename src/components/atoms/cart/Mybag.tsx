import { OrderState } from "@/store/features/slices/orderSlice";
import { CheckoutFormValues } from "@/types/system";
import React from "react";
import { UseFormRegister } from "react-hook-form";

interface Props {
  register: UseFormRegister<CheckoutFormValues>;
  orderState: OrderState;
}
export const Mybag = ({ register, orderState }: Props) => {
  return (
    <div className="bg-white p-6 rounded-lg shadow border text-sapphire-900">
      <h2 className="text-2xl font-ArialBold mb-4 text-sapphire-600">My Bag</h2>
      <div className="space-y-3 border-b pb-4">
        <textarea
          {...register("note")}
          className="w-full p-2 border rounded"
          placeholder="Add a personal note to go on the box."
        />
        {orderState.products.map((p) => (
          <div key={p.lineKey}>
            <div className="flex justify-between items-center mt-2">
              <div className="flex items-center">
                <img
                  src={p.imageUrl}
                  alt={p.name}
                  className="size-20 object-cover mr-2 rounded-full "
                />
                <div>
                  <p className="font-ArialBold">{p.name}</p>
                  <p className="text-xs font-bold text-gray-700">${p.price}</p>
                  {p.specifications && (
                    <p className="text-xs mr-2 font-semibold text-gray-700 break-all whitespace-normal">
                      {p.specifications}
                    </p>
                  )}
                  {p.options &&
                    p.options.map((ops) => (
                      <div className="mt-1 text-gray-400" key={ops.id}>
                        <p className="text-xs font-semibold">
                          {ops.name}{" "}
                          {ops.extraPrice > 0 &&
                            `(+${ops.extraPrice?.toFixed(2)})`}{" "}
                          {ops.quantity > 1 && `x${ops.quantity}`}
                        </p>
                      </div>
                    ))}
                </div>
              </div>
              <span className="font-ArialBold min-w-24">Qty: {p.quantity}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
