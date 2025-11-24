/* eslint-disable @typescript-eslint/ban-ts-comment */
// src/pages/ProductDetails.tsx
import React, { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useDispatch } from "react-redux";
import { useGetProductQuery } from "@/store/features/api/productsApi";
import CartCounter from "@/components/atoms/CartCounter";

import { addProduct, Product } from "@/store/features/slices/orderSlice";

import { FaChevronLeft } from "react-icons/fa";
import { useToast } from "@/hooks/use-toast";
import ToppinsSelector, {
  ToppingOption,
} from "@/components/atoms/menu/ToppinsSelector";

import MashoopSelector from "@/components/atoms/menu/selectors/MashoopSelector";
import IceCreamFlavorSelector from "@/components/atoms/menu/IceCreamFlavorSelector";
import ProductDetailsSkeleton from "@/components/skeletons/ProductDetailsSkeleton";
import { RHFTextAreaField } from "@/components/admin/form/RHFTextAreaField";
import { useForm } from "react-hook-form";

const ProductDetails: React.FC = () => {
  const { toast } = useToast();

  const { register, watch } = useForm({
    defaultValues: { specifications: "" },
  });
  const { productKey } = useParams<{ productKey: string }>();
  const { data: product, isLoading } = useGetProductQuery(productKey!);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const [quantity, setQuantity] = useState(1);
  const [selectedOptions, setSelectedOptions] = useState<
    Record<string, string[]>
  >({});

  const [totalPrice, setTotalPrice] = useState(0);

  const handleQuantityChange = (newQty: number) => {
    setQuantity(newQty);
  };
  function calculateTotalPrice(
    basePrice: number,
    qty: number,
    extras: number[]
  ) {
    const totalExtras = extras.reduce((sum, e) => sum + e, 0);
    return Number(((basePrice + totalExtras) * qty).toFixed(2));
  }

  const handleSingleToggle = (groupId: string, valueId: string) => {
    setSelectedOptions((prev) => {
      const prevGroup = prev[groupId] ?? [];
      const current = prevGroup[0]; // single select => 0 o 1 elemento
      // Si vuelves a hacer click en el mismo => desmarca (vacía)
      if (current === valueId) {
        return { ...prev, [groupId]: [] };
      }
      // Si es distinto => reemplaza
      return { ...prev, [groupId]: [valueId] };
    });
  };

  const [toppingsByGroup, setToppingsByGroup] = useState<
    Record<string, ToppingOption[]>
  >({});
  const allSelectedToppings = React.useMemo(
    () => Object.values(toppingsByGroup).flat(),
    [toppingsByGroup]
  );

  const handleToppingsChange = (groupId: string, selected: ToppingOption[]) => {
    setToppingsByGroup((prev) => ({ ...prev, [groupId]: selected }));
  };

  useEffect(() => {
    if (!product) return;

    // ✅ base price con fallback a price si salePrice no aplica
    const base =
      product.salePrice && product.salePrice > 0
        ? product.salePrice
        : product.price;

    const extras: number[] = [];

    // 1) Opciones requeridas (cuenta ocurrencias)
    product.options
      .filter((o) => o.group.required)
      .forEach((opt) => {
        const sel = selectedOptions[opt.group.id] ?? [];

        // 🆕 contar ocurrencias por id
        const counts = sel.reduce<Record<string, number>>((acc, id) => {
          acc[id] = (acc[id] || 0) + 1;
          return acc;
        }, {});

        // 🆕 por cada OptionValue, sumar extra tantas veces como se eligió
        opt.group.OptionValue.forEach((val) => {
          const times = counts[val.id] || 0;
          if (times > 0 && val.extraPrice > 0) {
            // empuja 'times' veces para mantener tu API de calculateTotalPrice(extras: number[])
            for (let i = 0; i < times; i++) {
              extras.push(val.extraPrice);
            }
          }
        });
      });

    // 2) Toppings (si cada topping es único, queda igual; si permites múltiples, aplica la misma técnica de "counts")
    allSelectedToppings
      .filter((t) => t.extraPrice > 0)
      .forEach((t) => extras.push(t.extraPrice));

    setTotalPrice(calculateTotalPrice(Number(base), quantity, extras));
  }, [product, quantity, selectedOptions, allSelectedToppings]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!product) return;
    const base =
      product.salePrice && product.salePrice > 0
        ? product.salePrice
        : product.price;

    // 1) Opciones requeridas con groupName y quantity
    const optionsRequired = product.options
      .filter((o) => o.group.required)
      .flatMap((opt) => {
        const sel = selectedOptions[opt.group.id] || [];
        const counts = sel.reduce<Record<string, number>>((acc, id) => {
          acc[id] = (acc[id] || 0) + 1;
          return acc;
        }, {});
        return Object.entries(counts).map(([valId, qty]) => {
          const val = opt.group.OptionValue.find((v) => v.id === valId)!;
          return {
            id: val.id,
            name: val.name,
            extraPrice: val.extraPrice,
            groupName: opt.group.name,
            quantity: qty,
            imageUrl: val.imageUrl,
          };
        });
      });

    // 2) Toppings con groupName y quantity=1
    const optionsToppings = allSelectedToppings.map((t) => ({
      id: t.id,
      name: t.name,
      extraPrice: t.extraPrice,
      groupName: product.options.find((o) =>
        o.group.OptionValue.some((v) => v.id === t.id)
      )!.group.name,
      quantity: 1,
    }));
    const specificationsValue = watch("specifications") || "";
    const productToAdd: Product = {
      id: product.id,
      name: product.name,
      quantity,
      categoryId: product.categoryId,
      imageUrl: product.imageLeft.url,
      blurHashImage: product.imageLeft.blurHash,
      basePrice: base, // precio base sin extras
      price: base,
      //@ts-ignore
      options: [...optionsRequired, ...optionsToppings],
      specifications: specificationsValue,
    };

    dispatch(addProduct(productToAdd));

    toast({
      className:
        "bg-white text-gray-800 border border-gray-200 shadow-lg rounded-lg p-4",
      title: "✅ Good Choice!",
      description: "Item added to cart 🛒",
    });
  };

  //desabled button to cart
  // 🆕 Helpers para deshabilitar el botón "Add to cart"
  const packMax = product?.packMaxItems ?? 0;

  const requiredGroups = React.useMemo(
    () => (product ? product.options.filter((o) => o.group.required) : []),
    [product]
  );
  // ✅ Ordena los grupos como vienen guardados en DB
  const groupsSorted = React.useMemo(
    () =>
      product
        ? [...product.options].sort(
            (a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0)
          )
        : [],
    [product]
  );

  const requiredCounts = React.useMemo(() => {
    const m: Record<string, number> = {};
    requiredGroups.forEach((opt) => {
      const gid = opt.group.id;
      const arr = selectedOptions[gid] ?? [];
      m[gid] = Array.isArray(arr) ? arr.length : 0;
    });
    return m;
  }, [requiredGroups, selectedOptions]);

  const totalSelectedRequired = React.useMemo(
    () => Object.values(requiredCounts).reduce((a, b) => a + b, 0),
    [requiredCounts]
  );

  const allRequiredMinsSatisfied = React.useMemo(
    () =>
      requiredGroups.every((opt) => {
        const c = requiredCounts[opt.group.id] || 0;
        return c >= opt.group.minSelectable;
      }),
    [requiredGroups, requiredCounts]
  );

  const isAddDisabled = React.useMemo(() => {
    if (!product) return true;
    if (packMax > 0) {
      return !(totalSelectedRequired === packMax && allRequiredMinsSatisfied);
    }
    return !allRequiredMinsSatisfied;
  }, [product, packMax, totalSelectedRequired, allRequiredMinsSatisfied]);

  if (isLoading || !product) return <ProductDetailsSkeleton />;

  return (
    <div className="flex justify-center mb-20 p-4">
      <div className="w-full flex flex-col lg:flex-row items-center lg:items-start gap-8 mt-10">
        {/* Imagen */}
        <div className="w-full lg:w-5/12 flex justify-center py-4">
          <img
            src={product.imageLeft.url}
            alt={product.name}
            className="w-72 h-72 md:w-auto md:h-96 object-cover rounded"
          />
        </div>

        {/* Detalles y formulario */}
        <div className="w-full lg:w-7/12 px-4">
          <button
            onClick={() => navigate("/menu")}
            className="text-midnight-900 flex items-center font-bold mb-4"
          >
            <FaChevronLeft className="mr-2" size={24} />
            Back to Menu
          </button>

          <h1 className="text-4xl font-bold text-midnight-900 mb-2">
            {product.name}
          </h1>
          <p className="text-midnight-900 text-lg mb-2">
            {product.description}
          </p>

          {product.salePrice !== null &&
          product.salePrice < product.price &&
          product.salePrice > 0 ? (
            <>
              <p className="text-2xl text-midnight-900 font-semibold line-through">
                ${product.price.toFixed(2)}
              </p>{" "}
              <p className="text-2xl text-midnight-900 font-semibold mb-6">
                ${product.salePrice.toFixed(2)}
              </p>
            </>
          ) : (
            <p className="text-2xl text-midnight-900 font-semibold mb-6">
              ${product.price.toFixed(2)}
            </p>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Opciones requeridas */}
            {groupsSorted
              .filter((opt) => opt.group.required)
              .map((opt) => {
                const {
                  id: groupId,
                  name,
                  minSelectable,
                  maxSelectable,
                  selectionTitle,
                } = opt.group;
                const options = [...opt.group.OptionValue]
                  .sort(
                    (a, b) =>
                      (a.sortOrder ?? 0) - (b.sortOrder ?? 0) ||
                      a.name.localeCompare(b.name)
                  )
                  .map((val) => ({
                    id: val.id,
                    name: val.name,
                    description: val.description, // si lo tienes
                    extraPrice: val.extraPrice,
                    imageUrl: val.imageUrl,
                  }));

                // Caso: un único sabor → usamos IceCreamFlavorSelector
                if (maxSelectable === 1) {
                  const selectedId = selectedOptions[groupId]?.[0] ?? "";
                  return (
                    <IceCreamFlavorSelector
                      showImages={opt.group.showImages}
                      key={groupId}
                      label={
                        selectionTitle || `Select (${minSelectable}) ${name}`
                      }
                      //@ts-ignore
                      options={options}
                      selectedId={selectedId}
                      onSelect={(valueId) =>
                        handleSingleToggle(groupId, valueId)
                      }
                    />
                  );
                }

                return (
                  <MashoopSelector
                    key={groupId}
                    groupName={name}
                    showImages={opt.group.showImages}
                    label={opt.group.selectionTitle}
                    minSelectable={minSelectable}
                    maxSelectable={maxSelectable}
                    //@ts-ignore
                    options={options}
                    //@ts-ignore
                    selectedCounts={selectedOptions[groupId] || []}
                    onChange={(counts) => {
                      // aplana counts { id: qty } a lista de ids repetidos
                      const flattened = Object.entries(counts).flatMap(
                        ([id, qty]) => Array(qty).fill(id)
                      );
                      setSelectedOptions((prev) => ({
                        ...prev,
                        [groupId]: flattened,
                      }));
                    }}
                    packMaxItems={product.packMaxItems}
                    // 🆕 Reserva mínima de los demás grupos (suma de minSelectable SOLO de los otros grupos requeridos)
                    otherGroupsMinRequired={
                      product.packMaxItems
                        ? groupsSorted.reduce((sum, og) => {
                            if (og.group.id === groupId) return sum;
                            return (
                              sum +
                              (og.group?.required ? og.group.minSelectable : 0)
                            );
                          }, 0)
                        : 0
                    }
                    //Total ya seleccionado en otros grupos (para no pasarse del máximo global)
                    globalSelectedExcludingThis={Object.entries(
                      selectedOptions
                    ).reduce((sum, [gid, arr]) => {
                      if (gid === groupId) return sum;
                      const len = Array.isArray(arr) ? arr.length : 0;
                      return sum + len;
                    }, 0)}
                  />
                );
              })}

            {/* Opciones no required (toppings) */}
            {groupsSorted
              .filter((opt) => !opt.group.required)
              .map((opt) => (
                <ToppinsSelector
                  key={opt.group.id}
                  groupName={opt.group?.selectionTitle || opt.group.name}
                  minSelectable={opt.group.minSelectable}
                  groupId={opt.group.id}
                  maxSelectable={opt.group.maxSelectable}
                  options={opt.group.OptionValue.map((val) => ({
                    id: val.id,
                    name: val.name,
                    extraPrice: val.extraPrice,
                    imageUrl: val.imageUrl,
                  }))}
                  showImages={opt.group.showImages}
                  onToppingsChange={handleToppingsChange}
                />
              ))}
            {product.hasSpecifications && (
              <RHFTextAreaField
                name={"specifications"}
                placeholder="e.g. Nut allergy"
                labelClassName="text-sapphire-900 font-ArialBold text-xl"
                textareaClassName="border-2 border-sapphire-900 text-gray-800"
                label={product?.specificationsTitle || "Specifications"}
                register={register}
              />
            )}
            {/* Cantidad general y botón */}
            <div>
              <CartCounter
                price={product.salePrice}
                onQuantityChange={handleQuantityChange}
              />
              <button
                type="submit"
                disabled={isAddDisabled}
                className={`w-full mt-4 p-3 text-white font-ArialBold text-xl rounded-full transition shadow-lg
    ${
      isAddDisabled
        ? "bg-midnight-950 opacity-50 cursor-not-allowed"
        : "bg-midnight-950 hover:bg-midnight-900"
    }`}
              >
                Add to cart ${totalPrice.toFixed(2)}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default ProductDetails;
