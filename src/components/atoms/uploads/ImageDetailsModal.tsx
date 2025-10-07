import { Dialog, Transition } from "@headlessui/react";
import { XMarkIcon } from "@heroicons/react/24/outline";
import React, { Fragment } from "react";

interface ImageDetailsModalProps {
  showDetailModal: boolean;
  setShowDetailModal: (value: boolean) => void;
  selectedImage: { filename: string; url: string } | null;
  handleDelete: () => void;
  isDeleting: boolean;
}
export const ImageDetailsModal = ({
  showDetailModal,
  setShowDetailModal,
  selectedImage,
  handleDelete,
  isDeleting,
}: ImageDetailsModalProps) => {
  return (
    <Transition show={showDetailModal} as={Fragment}>
      <Dialog
        onClose={() => setShowDetailModal(false)}
        className="relative z-50"
      >
        <Transition.Child
          as={Fragment}
          enter="transition-opacity ease-out duration-200"
          enterFrom="opacity-0"
          enterTo="opacity-100"
          leave="transition-opacity ease-in duration-100"
          leaveFrom="opacity-100"
          leaveTo="opacity-0"
        >
          <div className="fixed inset-0 bg-black/60" />
        </Transition.Child>

        <div className="fixed inset-0 flex items-center justify-center p-4">
          <Transition.Child
            as={Fragment}
            enter="transition-transform ease-out duration-300"
            enterFrom="scale-90 opacity-0"
            enterTo="scale-100 opacity-100"
            leave="transition-transform ease-in duration-200"
            leaveFrom="scale-100 opacity-100"
            leaveTo="scale-90 opacity-0"
          >
            <Dialog.Panel className="w-full max-w-md rounded-2xl  bg-gray-900 p-6 shadow-xl relative border border-[#3948a4]">
              <Dialog.Title className="text-xl font-bold text-sapphire-300 mb-4">
                Image Details
              </Dialog.Title>
              {selectedImage && (
                <div className="space-y-4">
                  <img
                    src={selectedImage.url}
                    alt={selectedImage.filename}
                    className="w-full rounded max-h-[60vh]"
                  />
                  <div>
                    <p className="text-white">
                      Name:{" "}
                      <span className="font-semibold text-sapphire-400">
                        {selectedImage.filename}
                      </span>
                    </p>
                    <p className="text-white break-all">
                      URL:{" "}
                      <span className="text-sm text-sapphire-300">
                        {selectedImage.url}
                      </span>
                    </p>
                  </div>
                  <button
                    onClick={handleDelete}
                    disabled={isDeleting}
                    className="bg-red-600 hover:bg-red-700 disabled:opacity-50 text-white font-bold py-2 px-4 rounded w-full transition"
                  >
                    {isDeleting ? "Deleting…" : "Delete Image"}
                  </button>
                </div>
              )}
              <button
                className="absolute top-4 right-4 text-sapphire-300 hover:text-sapphire-500"
                onClick={() => setShowDetailModal(false)}
              >
                <XMarkIcon className="w-6 h-6" />
              </button>
            </Dialog.Panel>
          </Transition.Child>
        </div>
      </Dialog>
    </Transition>
  );
};
