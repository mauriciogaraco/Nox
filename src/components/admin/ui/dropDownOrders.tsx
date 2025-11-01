/* eslint-disable @typescript-eslint/ban-ts-comment */
import { Menu, Transition } from "@headlessui/react";
import { ChevronDownIcon } from "lucide-react";
import React, { Fragment } from "react";

interface Props {
  label: string;
  options: string[];
  onSelect: (v: "all" | "pickup" | "delivery") => void;
  labels?: Record<string, string>;
}

export const DropDownOrders = ({ label, options, onSelect, labels }: Props) => {
  return (
    <Menu as="div" className="relative inline-block text-left">
      <Menu.Button className="border border-gray-600 text-gray-300 px-4 py-2 rounded-md flex items-center">
        {label}
        <ChevronDownIcon className="h-5 w-5 ml-2" />
      </Menu.Button>
      <Transition
        as={Fragment}
        enter="transition ease-out duration-100"
        enterFrom="transform opacity-0 scale-95"
        enterTo="transform opacity-100 scale-100"
        leave="transition ease-in duration-75"
        leaveFrom="transform opacity-100 scale-100"
        leaveTo="transform opacity-0 scale-95"
      >
        <Menu.Items className="absolute right-0 mt-2 w-44 origin-top-right rounded-md bg-gray-800 shadow-lg ring-1 ring-black ring-opacity-5 z-10">
          {options.map((opt) => (
            <Menu.Item key={opt}>
              {({ active }) => (
                <button
                  //@ts-ignore
                  onClick={() => onSelect(opt)}
                  className={`${
                    active ? "bg-gray-700 text-white" : "text-gray-300"
                  } block px-4 py-2 text-sm w-full text-left`}
                >
                  {labels ? labels[opt] : opt}
                </button>
              )}
            </Menu.Item>
          ))}
        </Menu.Items>
      </Transition>
    </Menu>
  );
};
