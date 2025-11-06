/* eslint-disable @typescript-eslint/ban-ts-comment */
import { useState } from "react";
import { CheckIcon, Info } from "lucide-react";
import { useNavigate } from "react-router-dom";
import {
  useGetOrdersQuery,
  useUpdateOrderStatusMutation,
} from "@/store/features/api/ordersApi";
import { TiMinus } from "react-icons/ti";
import { DataError } from "@/components/atoms/DataError";
import { DropDownOrders } from "../../components/admin/ui/dropDownOrders";
import { toast } from "@/hooks/use-toast";
import { Pagination } from "@/components/admin/categories/Pagination";
import { StatusDropdown } from "@/components/admin/orders/StatusDropDown";

const STATUS_OPTIONS = [
  "all",
  "PENDING",
  "PAID",
  "PROCESSING",
  "READY_FOR_PICKUP",
  "OUT_FOR_DELIVERY",
  "COMPLETED",
  "CANCELLED",
];
const CUSTOMER_OPTIONS = ["all", "registered", "unregistered"];
const DATE_OPTIONS = ["all", "today", "this_week", "this_month"];

export const OrdersDashboard = () => {
  const navigate = useNavigate();

  // 1️⃣ Estados de filtros y paginación
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [customerFilter, setCustomerFilter] = useState<string>("all");
  const [dateFilter, setDateFilter] = useState<string>("all");
  const [orderNumber, setOrderNumber] = useState<string>("");

  const [currentPage, setCurrentPage] = useState<number>(1);
  const itemsPerPage = 10;

  const [showLegend, setShowLegend] = useState(false);

  const [updateOrderStatus, { isLoading: isUpdating }] =
    useUpdateOrderStatusMutation();
  // 2️⃣ Hook RTK para obtener órdenes
  const {
    data: result,
    isLoading,
    isError,
  } = useGetOrdersQuery({
    status: statusFilter !== "all" ? statusFilter.toUpperCase() : undefined,
    customerType: customerFilter,
    dateFilter: dateFilter !== "all" ? dateFilter : undefined,
    page: currentPage,
    perPage: itemsPerPage,
    orderNumber: orderNumber
      ? orderNumber.startsWith("ORD-")
        ? orderNumber
        : `ORD-${orderNumber}`
      : undefined,
  });

  if (isError)
    return <DataError title={"Error to show orders"} darkTheme={true} />;
  const orders = result?.orders ?? [];
  const totalPage = result?.totalPage ?? 0;

  const totalPages = Math.ceil(totalPage / itemsPerPage);
  const handleChangeStatus = async (orderId: string, newStatus: string) => {
    try {
      await updateOrderStatus({
        id: orderId,
        //@ts-ignore
        status: newStatus,
      }).unwrap();
      toast({
        className:
          "bg-white text-gray-800 border border-gray-200 shadow-lg rounded-lg p-4",
        title: "✅ Success",
        description: `Order status changed to "${newStatus}".`,
      });
    } catch (err) {
      toast({
        className:
          "bg-white text-gray-800 border border-gray-200 shadow-lg rounded-lg p-4",
        title: "❌ Error",
        description: err?.data?.message || err?.message || "Update failed",
      });
    }
  };
  const handleNavigate = (id) => {
    navigate(`/dashboard/orders/${id}`);
  };

  const handleDecrease = () => {
    setCurrentPage((p) => Math.max(1, p - 1));
  };
  const handleIncrease = () => {
    setCurrentPage((p) => Math.min(totalPages, p + 1));
  };

  return (
    <div className="px-2 py-10 text-white min-h-screen">
      <div className="max-w-7xl mx-auto">
        {/* — Filtros */}
        <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
          <h1 className="text-2xl font-bold">Orders</h1>
          <div className="flex flex-wrap gap-2">
            <DropDownOrders
              label={`Status: ${statusFilter}`}
              options={STATUS_OPTIONS}
              onSelect={(v) => {
                setStatusFilter(v);
                setCurrentPage(1);
              }}
            />
            <DropDownOrders
              label={`Customer: ${customerFilter}`}
              options={CUSTOMER_OPTIONS}
              onSelect={(v) => {
                setCustomerFilter(v);
                setCurrentPage(1);
              }}
            />
            <DropDownOrders
              label={
                {
                  all: "All Dates",
                  today: "Today",
                  this_week: "This Week",
                  this_month: "This Month",
                }[dateFilter]!
              }
              options={DATE_OPTIONS}
              labels={{
                all: "All Dates",
                today: "Today",
                this_week: "This Week",
                this_month: "This Month",
              }}
              onSelect={(v) => {
                setDateFilter(v);
                setCurrentPage(1);
              }}
            />
            <div className="relative">
              <input
                type="text"
                placeholder="Order #"
                className="bg-transparent border border-gray-600 rounded-md px-4 py-2 pl-10 w-40 placeholder-gray-500 text-gray-200"
                value={orderNumber}
                onChange={(e) => {
                  setOrderNumber(e.target.value);
                  setCurrentPage(1);
                }}
              />
              <span className="absolute left-3 top-2.5 text-gray-500">#</span>
            </div>
          </div>
        </div>

        {/* — Tabla */}
        <div className="overflow-x-auto">
          <table className="w-full table-auto border-collapse">
            <thead>
              <tr className="border-b border-gray-700 text-left text-gray-300">
                {[
                  "Order",
                  "Date",
                  "Status",
                  "Total",
                  "Customer",
                  "Actions",
                ].map((th) => (
                  <th key={th} className="px-4 py-2">
                    {th === "Customer" ? (
                      <span className="inline-flex items-center gap-1">
                        Customer
                        <button
                          type="button"
                          onClick={() => setShowLegend(true)}
                          className="p-1 rounded hover:bg-gray-800"
                          aria-label="What does this mean?"
                        >
                          <Info className="h-4 w-4 text-gray-400" />
                        </button>
                      </span>
                    ) : (
                      th
                    )}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {isLoading
                ? Array.from({ length: 5 }).map((_, i) => (
                    <tr
                      key={i}
                      className="border-b border-gray-800 animate-pulse"
                    >
                      {/* Order # y Cliente */}
                      <td className="px-4 py-3">
                        <div className="h-4 bg-gray-700 rounded w-3/4" />
                      </td>

                      {/* Fecha formateada */}
                      <td className="px-4 py-3">
                        <div className="h-4 bg-gray-700 rounded w-1/3 mx-auto" />
                      </td>

                      {/* Estado */}
                      <td className="px-4 py-3">
                        <div className="inline-block h-4 bg-gray-700 rounded-full w-16" />
                      </td>

                      {/* Total */}
                      <td className="px-4 py-3">
                        <div className="h-4 bg-gray-700 rounded w-1/5" />
                      </td>

                      {/* Acciones */}
                      <td className="px-4 py-3 flex space-x-2">
                        <div className="h-5 w-5 bg-gray-700 rounded" />
                        <div className="h-5 w-5 bg-gray-700 rounded" />
                      </td>

                      {/* Origen */}
                      <td className="px-4 py-3">
                        <div className="h-4 bg-gray-700 rounded w-1/4 mx-auto" />
                      </td>
                    </tr>
                  ))
                : orders.map((o) => (
                    <tr
                      key={o.id}
                      className="hover:bg-gray-900 border-b border-gray-800"
                    >
                      {/* Order # y Cliente */}
                      <td
                        onClick={() => handleNavigate(o.id)}
                        className="px-4 py-3 cursor-pointer text-sapphire-600 hover:underline"
                      >
                        #{o.orderNumber} {o.customerName}
                      </td>
                      {/* Fecha formateada */}
                      <td className="px-4 py-3">
                        {new Intl.DateTimeFormat("en-US", {
                          month: "short",
                          day: "numeric",
                          year: "numeric",
                        }).format(new Date(o.createdAt))}
                      </td>
                      {/* Estado */}
                      <td className="px-4 py-3">
                        <span
                          className={`inline-block px-2 py-0.5 text-xs font-semibold rounded-full ${
                            o.status === "COMPLETED"
                              ? "bg-green-800 text-green-300"
                              : o.status === "REFUNDED"
                              ? "bg-red-600"
                              : "bg-yellow-800 text-yellow-300"
                          }`}
                        >
                          {o.status}
                        </span>
                      </td>
                      {/* Total */}
                      <td className="px-4 py-3">${o.totalAmount.toFixed(2)}</td>
                      {/* Acciones */}
                      <td className="px-4 py-3">
                        <span
                          className={`inline-flex items-center gap-1 px-2 py-0.5 text-xs rounded-full
       ${
         o.userId
           ? "bg-emerald-900 text-emerald-200"
           : "bg-gray-800 text-gray-300"
       }`}
                          title={
                            o.userId ? "Registered user" : "Guest checkout"
                          }
                        >
                          {o.userId ? (
                            <CheckIcon className="h-4 w-4" />
                          ) : (
                            <TiMinus className="h-4 w-4" />
                          )}
                          {o.userId ? "Registered" : "Guest"}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <StatusDropdown
                          items={STATUS_OPTIONS.filter((s) => s !== "all")}
                          value={o.status}
                          disabled={isUpdating}
                          onChange={(next) => handleChangeStatus(o.id, next)}
                        />
                      </td>
                    </tr>
                  ))}
              {orders.length === 0 && (
                <tr>
                  <td colSpan={6} className="py-4 text-center text-gray-500">
                    No matching orders.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        {showLegend && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/50"
            onClick={() => setShowLegend(false)}
            aria-modal="true"
            role="dialog"
          >
            <div
              className="w-full max-w-sm rounded-lg border border-gray-700 bg-[#0b1020] p-4 shadow-xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between mb-2">
                <h3 className="text-sm font-semibold text-white">
                  Customer badge legend
                </h3>
                <button
                  type="button"
                  onClick={() => setShowLegend(false)}
                  className="px-2 py-1 text-sm text-gray-300 hover:text-white hover:bg-gray-800 rounded"
                >
                  Close
                </button>
              </div>
              <ul className="text-sm text-gray-300 space-y-2">
                <li className="flex items-center gap-2">
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 text-xs rounded-full bg-emerald-900 text-emerald-200">
                    <CheckIcon className="h-4 w-4" /> Registered
                  </span>
                  — Order placed by a logged-in customer.
                </li>
                <li className="flex items-center gap-2">
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 text-xs rounded-full bg-gray-800 text-gray-300">
                    <TiMinus className="h-4 w-4" /> Guest
                  </span>
                  — Order placed without an account.
                </li>
              </ul>
            </div>
          </div>
        )}

        <Pagination
          current={currentPage}
          totalPages={totalPages}
          startIndex={(currentPage - 1) * itemsPerPage + 1}
          endIndex={Math.min(currentPage * itemsPerPage, totalPage)}
          totalItems={totalPage}
          onPrev={handleDecrease}
          onNext={handleIncrease}
        />
      </div>
    </div>
  );
};
