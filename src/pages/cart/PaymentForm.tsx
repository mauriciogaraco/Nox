/* eslint-disable @typescript-eslint/ban-ts-comment */
import React, { useEffect, useMemo, useState } from "react";

import { useStripe, useElements, CardElement } from "@stripe/react-stripe-js";
import { useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { useForm } from "react-hook-form";

import { RootState } from "@/store/store";
import {
  clearOrder,
  recalculateTotals,
  setTipPercent,
} from "@/store/features/slices/orderSlice";

import { useCreateOrderMutation } from "@/store/features/api/ordersApi";
import { toast } from "@/hooks/use-toast";

import { useGetStoreConfigQuery } from "@/store/features/api/storeConfigApi";
import { Paymentskeleton } from "@/components/skeletons/Paymentskeleton";

import { CheckoutFormValues } from "@/types/system";
import { FormToPAyment } from "./FormToPAyment";

const PaymentForm: React.FC = () => {
  const stripe = useStripe();
  const elements = useElements();
  const navigate = useNavigate();
  const [isProcessing, setIsProcessing] = useState(false);
  const dispatch = useDispatch();

  const [createOrder, { isLoading }] = useCreateOrderMutation();

  const { data, isLoading: isLoadingStore, isError } = useGetStoreConfigQuery();
  const effectiveCfg = useMemo(
    () => (isError ? null : data ?? null),
    [data, isError]
  );

  // etiqueta dinámica (fallback razonable)
  const taxLabel = effectiveCfg?.taxLabel?.trim()
    ? effectiveCfg.taxLabel.trim()
    : "Card fees";

  // config de “ceros” para cuando no haya store config
  const zeroCfg = useMemo(
    () => ({ taxEnabled: false, taxPercent: 0, taxFixed: 0, taxLabel: "" }),
    []
  );
  const {
    register,
    handleSubmit,
    control,
    formState: { errors },
  } = useForm<CheckoutFormValues>({
    shouldFocusError: false, // evita que RHF intente .focus() en componentes sin focus nativo
  });
  const userAuth = useSelector((state: RootState) => state.auth.user);
  // --- SELECTORES ---
  const orderState = useSelector((s: RootState) => s.orders);
  const { total, subTotal, tip, tax } = orderState.totals;

  useEffect(() => {
    dispatch(recalculateTotals(effectiveCfg ?? zeroCfg));
  }, [dispatch, effectiveCfg, zeroCfg]);

  // Si ya guardas tipPercent en Redux, úsalo. Si no, lo derivamos del monto:
  const storedTipPercent = useSelector((s: RootState) => s.orders.tipPercent); // ajusta si tu slice lo guarda en otra ruta
  const tipPercent =
    typeof storedTipPercent === "number"
      ? storedTipPercent
      : subTotal > 0
      ? tip / subTotal
      : 0; // fallback derivado

  // eslint-disable-next-line react-hooks/exhaustive-deps
  const predefined = [0, 15, 18] as const;
  const currentPctInt = Math.round((tipPercent || 0) * 100);
  const currentPctStr = String(currentPctInt);
  const isPredefined = predefined.map(String).includes(currentPctStr);

  // ➜ flag para forzar modo Custom en UI
  const [customMode, setCustomMode] = useState(!isPredefined);

  const [customTip, setCustomTip] = useState(
    isPredefined ? currentPctStr || "15" : currentPctStr || "15"
  );

  // Si cambia tipPercent desde Redux, sincroniza el input de Custom
  useEffect(() => {
    const pct = Math.round((tipPercent || 0) * 100);
    if (!predefined.map(String).includes(String(pct))) {
      setCustomTip(String(pct || "15"));
    } else {
      setCustomTip(String(pct || "15"));
    }
  }, [predefined, tipPercent]);

  const handleTipSelection = (value: string) => {
    if (value === "Custom") {
      setCustomMode(true);
      // precarga el input con el % actual si está vacío
      if (!customTip) setCustomTip(currentPctStr || "");
      return;
    }
    setCustomMode(false);
    const pct = parseFloat(value) / 100;
    dispatch(setTipPercent(pct));
    dispatch(recalculateTotals(effectiveCfg ?? zeroCfg));
  };

  const handleCustomTipChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setCustomTip(e.target.value);
    const val = parseFloat(e.target.value);
    if (!isNaN(val)) {
      dispatch(setTipPercent(val / 100));
      dispatch(recalculateTotals(effectiveCfg ?? zeroCfg));
    }
  };

  const onSubmit = async ({
    phone,
    name,
    lastName,
    customerEmail,
    note,
    street,
    billingCity,
    billingState,
    zipCode, // <-- viene del form
    apartment, // <-- opcional
    company, // <-- opcional
  }: CheckoutFormValues) => {
    setIsProcessing(true);

    try {
      if (!stripe || !elements) throw new Error("Stripe not initialized");

      // Validaciones mínimas en cliente
      if (!zipCode?.trim()) {
        throw new Error("The ZIP code is required.");
      }
      if (!orderState.products?.length) {
        throw new Error("Your cart is empty.");
      }

      const cardElement = elements.getElement(CardElement);
      if (!cardElement) throw new Error("Card element not found");

      // 1) Crear PaymentMethod con la dirección completa
      const { error, paymentMethod } = await stripe.createPaymentMethod({
        type: "card",
        card: cardElement,
        billing_details: {
          name: `${name} ${lastName}`,
          email: customerEmail,
          phone,
          address: {
            country: "US",
            state: billingState,
            city: billingCity,
            line1: street,
            line2: apartment || undefined, // apt/piso opcional
            postal_code: zipCode, // <-- ZIP requerido
          },
        },
      });
      if (error) throw error;

      // 2) Mapear items
      const itemsPayload = orderState.products.map((p) => ({
        productId: p.id,
        quantity: Number(p.quantity) || 0,
        price: Number(p.price) || 0,
        options: p.options ?? [],
        specifications: p.specifications ?? "",
      }));

      // 3) Armar payload para tu endpoint createOrder
      const payload = {
        items: itemsPayload,
        amount: Number(total), // total en tu UI
        subtotal: Number(subTotal),
        customerEmail,
        customerPhone: phone,
        customerName: name,
        lastName,
        specifications: note,
        customerAddress: street, // line1
        apartment: apartment || null, // line2 (DB)
        company: company || null, // DB
        billingCity,
        billingState,
        zipcode: zipCode, // <-- nombre exacto que espera el backend
        paymentMethodId: paymentMethod.id,
        userId: userAuth?.id || null, // opcional
      };

      // 4) Llamar a la mutación RTK Query
      // @ts-ignore
      const res = await createOrder(payload).unwrap();

      toast({
        className: "border-l-4 border-green-500",
        title: "✅ Payment Successful",
        description: "Your order was received",
      });

      navigate(`/ordersClient/${res.id}`);
      dispatch(clearOrder());
    } catch (err) {
      const msg = err?.data?.message || err?.message || "Was an error to pay";
      toast({
        className: "border-l-4 border-red-500 ",
        title: "❌ Payment Failed",
        description: msg,
      });
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <div className="w-full mx-auto px-4">
        {/* Grid: 1 columna en móviles y en pantallas grandes se utiliza un grid con dos columnas, donde la primera es el doble */}
        <div className="grid grid-cols-1 lg:grid-cols-[2fr,1fr] gap-8">
          {/* Columna Izquierda: Order Details */}
          <FormToPAyment
            control={control}
            errors={errors}
            orderState={orderState}
            userAuth={userAuth}
            register={register}
          />
          {/* Columna Derecha: Payment Form */}
          <div className="w-full">
            {isLoadingStore ? (
              <Paymentskeleton isTip={true} />
            ) : (
              <div className="flex flex-col lg:max-w-lg w-full bg-white rounded-lg shadow-lg border border-gray-300 p-6 text-sapphire-900 font-ArialBold">
                <h2 className="text-2xl mb-4 font-ArialBold text-sapphire-800">
                  Order Details
                </h2>
                {/* Subtotal & Tip */}
                <div className="flex justify-between mb-2">
                  <span>Subtotal</span>
                  <span>${subTotal.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-gray-600 mb-4">
                  <span>Tip</span>
                  <span>${tip.toFixed(2)}</span>
                </div>
                {tax > 0 && (
                  <div className="flex justify-between text-gray-600 mb-4">
                    <span>{taxLabel}</span>
                    <span>${Number(tax).toFixed(2)}</span>
                  </div>
                )}

                {/* Tip selector */}
                <div className="mb-4 flex flex-wrap">
                  {["0", "15", "18", "Custom"].map((t) => {
                    const selected =
                      t === "Custom"
                        ? customMode
                        : currentPctStr === t && !customMode;
                    return (
                      <button
                        key={t}
                        type="button"
                        onClick={() => handleTipSelection(t)}
                        className={`m-1 px-4 py-2 rounded ${
                          selected
                            ? "bg-sapphire-900 text-white"
                            : "bg-white border-2 hover:bg-gray-100"
                        }`}
                      >
                        {t === "Custom" ? t : `${t}%`}
                      </button>
                    );
                  })}
                </div>
                {customMode && (
                  <input
                    type="number"
                    placeholder="Tip %"
                    min={0}
                    step="1"
                    value={customTip}
                    onChange={handleCustomTipChange}
                    className="w-full p-2 border rounded mb-4"
                  />
                )}

                {/* Total */}
                <div className="flex justify-between font-ArialBold text-xl">
                  <span>Total</span>
                  {isLoadingStore ? (
                    <div className="h-4 w-1/3 bg-gray-600 rounded" />
                  ) : (
                    <span>${total.toFixed(2)}</span>
                  )}
                </div>
                <hr className="mb-4" />

                {/* Stripe CardElement */}
                <div>
                  <label className="block mb-1 font-semibold">
                    Card details
                  </label>
                  <CardElement className="p-2 border rounded mb-4" />
                </div>

                <button
                  type="submit"
                  disabled={!stripe || isLoading || isProcessing}
                  className="w-full py-2 bg-mustard-yellow-400 text-black-night-950 
    rounded font-ArialBold 
    disabled:bg-gray-400 disabled:text-gray-800 disabled:cursor-not-allowed"
                >
                  {isLoading || isProcessing ? "Processing..." : "Place Order"}
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </form>
  );
};

export default PaymentForm;
