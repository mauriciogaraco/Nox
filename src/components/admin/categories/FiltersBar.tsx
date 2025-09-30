import { Fragment } from "react";
import { Menu, Transition } from "@headlessui/react";
import { ChevronDownIcon, PlusIcon } from "lucide-react";
import ImportPopover from "@/components/admin/Popover";
import ExportCsvButton from "@/components/admin/ExportCsvButton";
import type { OrderBy } from "./utils";

type Props = {
  activeFilter: "all" | "active";
  nameFilter: string;
  orderBy: OrderBy;
  onAdd: () => void;
  onChangeFilter: (f: "all" | "active") => void;
  onChangeOrder: (o: OrderBy) => void;
  onChangeName: (v: string) => void;
};

export function FiltersBar({
  activeFilter,
  nameFilter,
  orderBy,
  onAdd,
  onChangeFilter,
  onChangeOrder,
  onChangeName,
}: Props) {
  return (
    <>
      <div className="flex flex-col md:flex-row items-start md:justify-between md:items-center mb-6">
        <h1 className="text-2xl font-bold sp my-4 justify-start text-left">
          Categories List
        </h1>
        <div className="flex gap-2 w-full md:w-auto">
          <button
            onClick={onAdd}
            className="bg-sapphire-500 hover:bg-sapphire-600 text-white px-4 py-2 rounded-md flex items-center"
          >
            <PlusIcon className="h-5 w-5 mr-1" />
            Add Category
          </button>
          <ImportPopover buttonLabel="Import" type="Category" />
          <ExportCsvButton entity="Category" />
        </div>
      </div>

      <div className="flex flex-wrap gap-2 mb-4">
        <button
          className={`px-4 py-2 rounded-md ${
            activeFilter === "all"
              ? "bg-gray-800 text-white"
              : "border border-gray-600 text-gray-300"
          }`}
          onClick={() => onChangeFilter("all")}
        >
          All Categories
        </button>
        <button
          className={`px-4 py-2 rounded-md ${
            activeFilter === "active"
              ? "bg-gray-800 text-white"
              : "border border-gray-600 text-gray-300"
          }`}
          onClick={() => onChangeFilter("active")}
        >
          Active
        </button>

        {/* Order by */}
        <Menu as="div" className="relative inline-block text-left">
          <Menu.Button className="border border-gray-600 text-gray-300 px-4 py-2 rounded-md flex items-center">
            Order by: {orderBy}
            <ChevronDownIcon className="h-5 w-5 ml-2" />
          </Menu.Button>
          <Transition
            as={Fragment}
            enter="transition ease-out duration-100"
            enterFrom="transform opacity-0 scale-95"
            enterTo="transform opacity-100 scale-100"
            leave="transition ease-in duration-75"
            leaveFrom="opacity-100 scale-100"
            leaveTo="opacity-0 scale-95"
          >
            <Menu.Items className="absolute left-0 mt-2 w-56 origin-top-left rounded-md bg-gray-800 shadow-lg ring-1 ring-black ring-opacity-5 focus:outline-none z-10">
              <div className="py-1">
                {(
                  [
                    "Newest",
                    "Oldest",
                    "Best Selling",
                    "Worst Selling",
                    "API Order",
                  ] as OrderBy[]
                ).map((order) => (
                  <Menu.Item key={order}>
                    {({ active }) => (
                      <button
                        onClick={() => onChangeOrder(order)}
                        className={`${
                          active ? "bg-gray-700 text-white" : "text-gray-300"
                        } block px-4 py-2 text-sm w-full text-left`}
                      >
                        {order}
                      </button>
                    )}
                  </Menu.Item>
                ))}
              </div>
            </Menu.Items>
          </Transition>
        </Menu>

        {/* Search */}
        <div className="relative flex-grow ml-2">
          <input
            type="text"
            placeholder="Filter by category name"
            className="bg-transparent border border-gray-600 rounded-md px-4 py-2 pl-10 w-full"
            value={nameFilter}
            onChange={(e) => onChangeName(e.target.value)}
          />
          <PlusIcon className="h-5 w-5 text-gray-400 absolute left-3 top-2.5" />
        </div>

        <button className="border border-gray-600 hover:bg-gray-800 text-white px-4 py-2 rounded-md">
          Apply
        </button>
      </div>
    </>
  );
}
