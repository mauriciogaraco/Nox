// src/components/organisms/MissingSomething.tsx
import React, { useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import { Blurhash } from "react-blurhash";
import { RootState } from "@/store/store";
// ajusta la ruta si es necesario
import { addProduct } from "@/store/features/slices/orderSlice";
import { useGetProductSuggestionsQuery } from "@/store/features/api/productsApi";
import { FiPlus } from "react-icons/fi";

export function MissingSomething() {
  const dispatch = useDispatch();
  const cartItems = useSelector((s: RootState) => s.orders.products);
  const firstProductId = cartItems[0]?.id;
  // Sólo llama al endpoint si tenemos un producto
  const {
    data: suggestions = [],
    isLoading,
    isError,
  } = useGetProductSuggestionsQuery(firstProductId!, {
    skip: !firstProductId,
  });

  const [loaded, setLoaded] = useState<Record<string, boolean>>({});

  const handleAdd = (item: (typeof suggestions)[0]) => {
    const hasSell = typeof item.salePrice === "number" && item.salePrice > 0;
    const unitBase = hasSell ? item.salePrice : item.price;
    dispatch(
      addProduct({
        id: item.id,
        name: item.name,
        basePrice: unitBase, // ← precio base sin extras
        price: unitBase, // ← precio unitario final mostrado (base + extras; aquí sin extras)
        quantity: 1,
        blurHashImage: item.imageLeft?.blurHash ?? "",
        imageUrl: item.imageLeft?.url ?? "",
        // eslint-disable-next-line @typescript-eslint/ban-ts-comment
        // @ts-ignore (si tu Product del orderSlice aún no tiene categoryId, quítalo)
        categoryId: item.categoryId,
        options: [],
        specifications: "",
      })
    );
  };

  if (!firstProductId || isError || (!isLoading && suggestions.length === 0)) {
    return null;
  }

  // Skeleton mientras carga
  if (isLoading) {
    return (
      <div className="mt-4">
        <p className="font-ArialBold text-sapphire-500 text-xl mb-4">
          Missing Something?
        </p>
        <div className="flex space-x-4">
          {[1, 2].map((n) => (
            <div key={n} className="flex flex-col items-center">
              <div className="w-16 h-16 bg-gray-300 rounded-full animate-pulse" />
              <div className="h-4 w-12 bg-gray-300 rounded mt-2 animate-pulse" />
              <div className="h-4 w-8 bg-gray-300 rounded mt-1 animate-pulse" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  // Render final
  return (
    <div className="mt-4">
      <p className="font-ArialBold text-sapphire-500 text-xl mb-4">
        Missing Something?
      </p>
      <div className="flex flex-wrap">
        {suggestions.map((item) => {
          const blur = item.imageLeft.blurHash || "";
          const url = item.imageLeft.url;
          const isImgLoaded = loaded[item.id];

          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleAdd(item)}
              className="flex justify-between items-center  w-full m-2"
            >
              <div className="flex items-center justify-center ">
                <div className="w-16 h-16 rounded-full overflow-hidden">
                  {!isImgLoaded && blur && (
                    <Blurhash
                      hash={blur}
                      width={64}
                      height={64}
                      resolutionX={32}
                      resolutionY={32}
                      punch={1}
                    />
                  )}
                  <img
                    src={url}
                    alt={item.name}
                    className={`w-16 h-16 object-cover rounded-full ${
                      isImgLoaded ? "" : "hidden"
                    }`}
                    onLoad={() =>
                      setLoaded((prev) => ({ ...prev, [item.id]: true }))
                    }
                  />
                </div>
                <div className="ml-2 flex flex-col items-start">
                  <span className="text-sm font-ArialBold text-start">
                    {item.name}
                  </span>

                  {item.salePrice != null &&
                  Number(item.salePrice) < Number(item.price) ? (
                    <>
                      <span className="text-sm line-through opacity-60 font-ArialRegular">
                        ${Number(item.price).toFixed(2)}
                      </span>
                      <span className="text-base font-ArialRegular">
                        ${Number(item.salePrice).toFixed(2)}
                      </span>
                    </>
                  ) : (
                    <span className="text-base font-ArialRegular">
                      ${Number(item.price).toFixed(2)}
                    </span>
                  )}
                </div>
              </div>

              <button
                type="button"
                onClick={() => handleAdd(item)}
                className="ml-2 bg-sapphire-950  text-white p-1 rounded-md w-7 h-8 flex items-center justify-center"
              >
                <FiPlus />
              </button>
            </button>
          );
        })}
      </div>
    </div>
  );
}
