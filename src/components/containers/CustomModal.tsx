import { RootState } from "@/store/store";
import { FaTimes } from "react-icons/fa";
import { FiPlus, FiMinus, FiTrash2 } from "react-icons/fi";
import { useDispatch, useSelector } from "react-redux";

import {
  // addProduct,
  incrementProductQuantity,
  removeProduct,
} from "@/store/features/slices/orderSlice";
import { useEffect, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { MissingSomething } from "./MissingSomething";
import { useGetStoreConfigQuery } from "@/store/features/api/storeConfigApi";
import { makeSelectTotals } from "@/store/features/slices/totalSelector";

export interface MissingItem {
  id: number;
  name: string;
  price: number;
  image: string;
  options: unknown[];
}

interface Props {
  isOpen: boolean;
  setIsOpen: (open: boolean) => void;
  /** Si es "checkout" se muestra el modal de My Bag, sino se muestra el modal por defecto */
  modalType?: "checkout" | "order" | "address";
}

export default function CustomModal({ isOpen, setIsOpen, modalType }: Props) {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const { data: storeConfig } = useGetStoreConfigQuery();
  // Deshabilitar el scroll del body cuando el modal esté abierto

  // Productos del carrito para renderizar
  const products = useSelector((state: RootState) => state.orders.products);

  // Selector fábrica memoizado con la storeConfig actual
  const selectTotals = useMemo(
    () => makeSelectTotals(storeConfig),
    [storeConfig]
  );
  const totals = useSelector(selectTotals);

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    // Al desmontar, nos aseguramos de restablecer el overflow
    return () => {
      document.body.style.overflow = "";
    };
  }, [isOpen]);

  // Incrementa la cantidad del producto
  const handleIncrement = (lineKey: string) => {
    dispatch(incrementProductQuantity({ lineKey, increment: 1 }));
  };

  // Si la cantidad es mayor a 1, decrementa; si es 1, elimina el producto
  const handleDecrementOrRemove = (product: {
    lineKey: string;
    quantity: number;
  }) => {
    if (product.quantity > 1) {
      dispatch(
        incrementProductQuantity({ lineKey: product.lineKey, increment: -1 })
      );
    } else {
      dispatch(removeProduct(product.lineKey));
    }
  };

  const handlecheckout = () => {
    setIsOpen(false);
    // Navega a checkout únicamente al presionar el botón
    navigate("/checkout");
  };
  const handleCart = () => {
    setIsOpen(false);
    // Navega a checkout únicamente al presionar el botón
    navigate("/cart");
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Overlay que bloquea la pantalla exterior y cierra el modal al hacer click */}
          <motion.div
            key="overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setIsOpen(false)}
            className="fixed inset-0 bg-black bg-opacity-50 z-40"
          />

          {modalType === "checkout" ? (
            <motion.div
              key="checkout-modal"
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "tween", duration: 0.3 }}
              className="fixed top-0 right-0 h-full w-[400px] mb-4 rounded-xl bg-white text-sapphire-950 shadow-xl z-50 flex flex-col"
            >
              {/* Encabezado con "My Bag" y botón de cerrar */}
              <div className="flex justify-between items-center p-4 border-b">
                <h2 className="text-3xl font-ArialBold text-sapphire-800">
                  My Bag
                </h2>
                <button onClick={() => setIsOpen(false)}>
                  <FaTimes size={24} />
                </button>
              </div>
              {/* Contenedor de productos con scroll vertical */}
              <div className="flex-1 overflow-y-auto p-4">
                <div className="space-y-3 border-b pb-4">
                  {products.map((p) => (
                    <div key={p.lineKey}>
                      <div className="flex justify-between items-center mt-2">
                        <div className="flex items-center">
                          <img
                            src={p.imageUrl}
                            alt={p.name}
                            className="size-20 object-cover mr-2 rounded-full"
                          />
                          <div className="max-w-60 ">
                            <p className="font-ArialBold text-md">{p.name}</p>
                            <p className="text-sm font-ArialRegular">
                              ${p.price.toFixed(2)}
                            </p>
                            {p.options &&
                              p.options.map((ops) => (
                                <div
                                  key={ops.id}
                                  className="mt-1 text-gray-400"
                                >
                                  <p className="text-xs font-semibold">
                                    {ops.name} (${ops.extraPrice.toFixed(2)}){" "}
                                    {ops.quantity > 1 && `x${ops.quantity}`}
                                  </p>
                                </div>
                              ))}
                            {p.specifications && (
                              <p className="text-xs  mt-1 ml-1 font-semibold break-all whitespace-normal">
                                {p.specifications}
                              </p>
                            )}
                          </div>
                        </div>
                        {/* Botones para modificar la cantidad */}
                        <div className="flex items-center space-x-2">
                          <button
                            onClick={() => handleDecrementOrRemove(p)}
                            className="p-1 bg-gray-200 rounded"
                          >
                            {p.quantity > 1 ? <FiMinus /> : <FiTrash2 />}
                          </button>

                          <span className="text-md p-2 font-ArialBold">
                            {p.quantity}
                          </span>
                          <button
                            onClick={() => handleIncrement(p.lineKey)}
                            className="p-1 bg-gray-200 rounded"
                          >
                            <FiPlus />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                <div>
                  {/* ... tu lista de items ... */}
                  <MissingSomething />
                  {/* ... resto del checkout ... */}
                </div>
              </div>
              {/* Botón de Checkout fijo al fondo */}
              <div className="p-4 border-t">
                <button
                  onClick={handleCart}
                  className="w-full py-3 bg-mustard-yellow-400 text-black-night-950 font-ArialBold rounded-full hover:bg-mustard-yellow-500"
                >
                  Shopping Cart
                </button>
                <div className="size-4" />
                <button
                  onClick={handlecheckout}
                  className="w-full py-3 bg-mustard-yellow-400 text-black-night-950 font-ArialBold rounded-full hover:bg-mustard-yellow-500"
                >
                  Checkout ${totals.subTotal.toFixed(2)}
                </button>
              </div>
            </motion.div>
          ) : (
            // Modal por defecto centrado en la pantalla
            <motion.div
              key={modalType}
              initial={{ scale: 0.5, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.5, opacity: 0 }}
              transition={{ type: "spring", stiffness: 260, damping: 20 }}
              className="fixed inset-0 flex items-center justify-center z-50"
            >
              <div className="relative bg-white p-6 rounded-lg shadow-xl border-2 border-gray-300">
                <div className="absolute -right-2 -bottom-2 w-full h-full border-r-8 border-b-8 border-mustard-yellow-500 rounded-lg pointer-events-none"></div>
                <div className="flex justify-between">
                  <h2 className="text-base font-ArialBold text-sapphire-950">
                    {modalType === "address"
                      ? "Address Required to Add Items to Cart"
                      : "Add Items to Cart"}
                  </h2>
                  <FaTimes
                    size={24}
                    className="text-sapphire-950 p-1 rounded-full"
                    onClick={() => setIsOpen(false)}
                  />
                </div>

                <p className="mt-2 text-sapphire-950 text-sm font-ArialRegular max-w-lg">
                  {modalType === "address"
                    ? "Please add your address to see available items from your nearest store. Once you add some deliciousness to your cart, you can proceed to the checkout page."
                    : "You do not have any items in your cart. Please add an item to proceed to checkout."}
                </p>
                <div className="flex justify-between">
                  <div></div>
                  <button
                    onClick={() => setIsOpen(false)}
                    className="mt-4 px-4 py-2 text-midnight-500 rounded-lg"
                  >
                    Close
                  </button>
                </div>
              </div>
            </motion.div>
          )}
        </>
      )}
    </AnimatePresence>
  );
}
