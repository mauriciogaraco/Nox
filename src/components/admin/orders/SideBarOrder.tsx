/* eslint-disable @typescript-eslint/no-explicit-any */
import { Dropdown } from "@/components/atoms/DropDown";
import { Spinner } from "@/components/ui/Spinner";
import { toast } from "@/hooks/use-toast";
import { useDeleteOrderMutation } from "@/store/features/api/ordersApi";
import { useState } from "react";

import { FaCheck } from "react-icons/fa6";
import { useNavigate } from "react-router-dom";

interface Props {
  isUpdating: boolean;
  borderColor: string;
  focusBorder: string;
  isRefunding: boolean;
  loadingUserOrders: boolean;
  userOrders: any;
  order: any;
  handleChangeStatus: (status) => void;
}
export const SideBarOrder = ({
  isUpdating,
  borderColor,
  focusBorder,
  isRefunding,
  handleChangeStatus,
  userOrders,
  order,
  loadingUserOrders,
}: Props) => {
  const [deleteOrder, { isLoading: isDeleting }] = useDeleteOrderMutation();

  const ACTIONS = ["Choose an action", "Mark as Complete"];
  const [action, setAction] = useState(ACTIONS[0]);

  const navigate = useNavigate();
  const handleAction = () => {
    if (action === "Mark as Complete") {
      handleChangeStatus("COMPLETED");
    }
  };
  const handleDelete = async () => {
    if (!order) return;
    try {
      await deleteOrder(order.id).unwrap();
      toast({
        className:
          "bg-white text-gray-800 border border-gray-200 shadow-lg rounded-lg p-4",
        title: "✅ Success",
        description: "Order Delete Successfull",
      });
      navigate("/dashboard/orders");
    } catch (err) {
      toast({
        className:
          "bg-white text-gray-800 border border-gray-200 shadow-lg rounded-lg p-4",
        title: "❌ Error",
        description: err.message || "Was an error to delete order",
      });
    }
  };
  return (
    <aside className="w-full lg:w-80">
      <div className="flex flex-wrap gap-4 lg:flex-col">
        <section className="border-2 border-[#3948a4] p-4 rounded-md space-y-4 flex-1 min-w-[260px]">
          <h2 className="font-semibold">Order Actions</h2>
          <div className="flex gap-2 text-sm">
            <Dropdown
              label={`Action: ${action}`}
              options={ACTIONS}
              onSelect={setAction}
              borderColor={borderColor}
              focusBorder={focusBorder}
            />
            <button
              className="bg-sapphire-400 hover:bg-sapphire-500 px-4 py-2 rounded flex items-center justify-center disabled:opacity-50"
              onClick={handleAction}
              disabled={action === ACTIONS[0] || isUpdating}
            >
              {isUpdating ? <Spinner className="w-5 h-5" /> : <FaCheck />}
            </button>
          </div>
          <button
            disabled={isDeleting || isRefunding || isUpdating}
            className="text-mustard-yellow-500 hover:underline text-sm h-6"
            onClick={handleDelete}
          >
            {isDeleting ? "Deleting..." : " Move to Trash"}
          </button>
        </section>

        <section className="border-2 border-[#3948a4] p-4 rounded-md space-y-2 flex-1 min-w-[260px]">
          <h2 className="font-semibold">Order Attribution</h2>
          <div className="text-sm text-gray-300">
            <p>
              <span className="font-medium">Origin:</span>
              {" Pick up "}
            </p>
          </div>
        </section>

        <section className="border-2 border-[#3948a4] p-4 rounded-md space-y-2 flex-1 min-w-[260px]">
          <h2 className="font-semibold">Customer History</h2>
          {loadingUserOrders ? (
            <div className="text-sm text-gray-300 space-y-2">
              <div className="h-4 bg-gray-700 rounded w-1/3 animate-pulse"></div>
              <div className="h-4 bg-gray-700 rounded w-1/2 animate-pulse"></div>
              <div className="h-4 bg-gray-700 rounded w-2/5 animate-pulse"></div>
            </div>
          ) : (
            <div className="text-sm text-gray-300">
              <p>
                <span className="font-medium">Total orders:</span>{" "}
                {userOrders.resume.count}
              </p>
              <p>
                <span className="font-medium">Total revenue:</span> $
                {userOrders.resume.totalSpent}
              </p>
              <p>
                <span className="font-medium">Avg. order:</span> $
                {userOrders.resume.average}
              </p>
            </div>
          )}
        </section>

        {/* Order Notes */}
        <section className="border-2 border-[#3948a4] p-4 rounded-md flex-1 min-w-[260px]">
          <h2 className="font-semibold">Order Notes</h2>
          <p className="text-gray-500 text-sm">
            {order.specifications || "No notes yet."}
          </p>
        </section>
      </div>
    </aside>
  );
};
