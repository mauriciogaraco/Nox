import { Progress } from "@/components/ui/progress";
import { toast } from "@/hooks/use-toast";
import {
  GetImagesResponse,
  useUploadImageMutation,
} from "@/store/features/api/uploadApi";
import { Dialog, Transition } from "@headlessui/react";
import { XMarkIcon } from "@heroicons/react/24/outline";
import React, { Dispatch, Fragment, SetStateAction } from "react";

interface Props {
  showUploadModal: boolean;
  setShowUploadModal: (value: boolean) => void;
  handleSendBulk: () => Promise<void>;
  refetch: () => Promise<{ data?: GetImagesResponse }>; // opcionalmente tipado
  queue: File[];
  setQueue: Dispatch<SetStateAction<File[]>>;
  isSendingBulk: boolean;
  mode: "single" | "bulk";
  setMode: Dispatch<SetStateAction<"single" | "bulk">>;
}
export const UploadPageModal = ({
  showUploadModal,
  setShowUploadModal,
  handleSendBulk,
  mode,
  setMode,
  refetch,
  queue,
  setQueue,
  isSendingBulk,
}: Props) => {
  const MAX_FILES_PER_REQUEST = 10; // UI helper (el backend ya valida también)
  const ALLOWED_MIMES = ["image/jpeg", "image/png", "image/gif", "image/webp"];

  // — Handlers (SINGLE) —
  const handleFileDropSingle = async (
    event: React.DragEvent<HTMLDivElement>
  ) => {
    event.preventDefault();
    const file = event.dataTransfer.files?.[0];
    if (!file) return;

    // Validar tipo
    if (!ALLOWED_MIMES.includes(file.type)) {
      toast({
        className: "border-l-4 border-red-500 ",
        title: "❌ Error",
        description: "Unsupported file type.",
      });
      return;
    }

    const formData = new FormData();
    formData.append("image", file);

    try {
      await uploadImage(formData).unwrap();
      toast({
        className: "border-l-4 border-green-500",
        title: "✅ Success",
        description: "Image uploaded successfully",
      });
      await refetch(); // 👈 refresca listado
      setShowUploadModal(false);
    } catch (err) {
      toast({
        className: "border-l-4 border-red-500 ",
        title: "❌ Error ",
        description: err?.data?.message || "Error uploading image",
      });
    }
  };

  const [uploadImage, { isLoading: isUploadingSingle }] =
    useUploadImageMutation(); // POST /upload/create
  // — Handlers (BULK) —
  const filterFiles = (files: File[]) => {
    const filtered = files.filter((f) => ALLOWED_MIMES.includes(f.type));
    const rejected = files.length - filtered.length;
    if (rejected > 0) {
      toast({
        className: "border-l-4 border-yellow-500 ",
        title: "⚠️ Some files skipped",
        description: `${rejected} unsupported file(s) ignored.`,
      });
    }
    return filtered;
  };

  const handleRemoveFromQueue = (idx: number) => {
    setQueue((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleClearQueue = () => setQueue([]);

  const handlePickSingle = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!ALLOWED_MIMES.includes(file.type)) {
      toast({
        className: "border-l-4 border-red-500 ",
        title: "❌ Error",
        description: "Unsupported file type.",
      });
      return;
    }

    const formData = new FormData();
    formData.append("image", file);

    try {
      await uploadImage(formData).unwrap();
      toast({
        className: "border-l-4 border-green-500",
        title: "✅ Success",
        description: "Image uploaded successfully",
      });
      await refetch();
      setShowUploadModal(false);
    } catch (err) {
      toast({
        className: "border-l-4 border-red-500 ",
        title: "❌ Error ",
        description: err?.data?.message || "Error uploading image",
      });
    } finally {
      e.target.value = ""; // reset input
    }
  };

  // input file (bulk)
  const handleBulkPick = (e: React.ChangeEvent<HTMLInputElement>) => {
    const list = Array.from(e.target.files || []);
    if (!list.length) return;

    const filtered = filterFiles(list);
    setQueue((prev) => {
      const merged = [...prev, ...filtered];
      if (merged.length > MAX_FILES_PER_REQUEST) {
        toast({
          className: "border-l-4 border-yellow-500 ",
          title: "⚠️ Too many files",
          description: `Only the first ${MAX_FILES_PER_REQUEST} files will be kept.`,
        });
      }
      return merged.slice(0, MAX_FILES_PER_REQUEST);
    });

    e.target.value = ""; // reset input
  };

  // DnD (bulk)
  const handleBulkDrop = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    const list = Array.from(event.dataTransfer.files || []);
    if (!list.length) return;

    const filtered = filterFiles(list);
    setQueue((prev) => {
      const merged = [...prev, ...filtered];
      if (merged.length > MAX_FILES_PER_REQUEST) {
        toast({
          className: "border-l-4 border-yellow-500 ",
          title: "⚠️ Too many files",
          description: `Only the first ${MAX_FILES_PER_REQUEST} files will be kept.`,
        });
      }
      return merged.slice(0, MAX_FILES_PER_REQUEST);
    });
  };

  return (
    <Transition show={showUploadModal} as={Fragment}>
      <Dialog
        onClose={() => setShowUploadModal(false)}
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
            <Dialog.Panel className="w-full max-w-2xl rounded-lg bg-gray-800 p-6 shadow-xl relative">
              <Dialog.Title className="text-xl font-bold text-sapphire-300 mb-4">
                Upload Images
              </Dialog.Title>

              {/* Toggle Single / Bulk */}
              <div className="mb-4 flex gap-2">
                <button
                  type="button"
                  onClick={() => setMode("single")}
                  className={`px-3 py-1 rounded ${
                    mode === "single"
                      ? "bg-sapphire-600"
                      : "bg-gray-700 hover:bg-gray-600"
                  }`}
                >
                  Single
                </button>
                <button
                  type="button"
                  onClick={() => setMode("bulk")}
                  className={`px-3 py-1 rounded ${
                    mode === "bulk"
                      ? "bg-sapphire-600"
                      : "bg-gray-700 hover:bg-gray-600"
                  }`}
                >
                  Bulk
                </button>
              </div>

              {mode === "single" ? (
                <div className="space-y-4">
                  <div
                    className="border-2 border-dashed border-[#3948a4] rounded-lg p-8 text-center text-sapphire-400 hover:bg-gray-700 transition cursor-pointer"
                    onDrop={handleFileDropSingle}
                    onDragOver={(e) => e.preventDefault()}
                  >
                    {isUploadingSingle ? (
                      <Progress
                        value={queue.length}
                        color="#fcc204" // barra (amarillo)
                        trackColor="#fde68a" // pista (amarillo claro)
                      />
                    ) : (
                      <div>Drag &amp; drop an image here</div>
                    )}
                  </div>

                  <div className="text-center text-sm text-gray-300">or</div>

                  <div className="flex justify-center">
                    <label className="bg-sapphire-700 hover:bg-sapphire-600 px-4 py-2 rounded cursor-pointer">
                      Choose file
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={handlePickSingle}
                        disabled={isUploadingSingle}
                      />
                    </label>
                  </div>
                </div>
              ) : (
                <div className="space-y-4">
                  {/* Dropzone bulk */}
                  <div
                    className="border-2 border-dashed border-[#3948a4] rounded-lg p-8 text-center text-sapphire-400 hover:bg-gray-700 transition cursor-pointer"
                    onDrop={handleBulkDrop}
                    onDragOver={(e) => e.preventDefault()}
                  >
                    {isSendingBulk ? (
                      <Progress
                        value={queue.length}
                        color="#fcc204" // barra (amarillo)
                        trackColor="#fde68a" // pista (amarillo claro)
                      />
                    ) : (
                      <div>
                        Drag &amp; drop images here (max {MAX_FILES_PER_REQUEST}
                        ) {"/ max 20mb in total"}
                      </div>
                    )}
                  </div>

                  {/* Picker bulk */}
                  <div className="flex justify-center">
                    <label className="bg-sapphire-700 hover:bg-sapphire-600 px-4 py-2 rounded cursor-pointer">
                      Choose files
                      <input
                        type="file"
                        multiple
                        accept="image/*"
                        className="hidden"
                        onChange={handleBulkPick}
                        disabled={isSendingBulk}
                      />
                    </label>
                  </div>

                  {/* Queue summary */}
                  <div className="text-sm text-gray-300">
                    Selected: {queue.length} / {MAX_FILES_PER_REQUEST}
                  </div>

                  {/* Queue list */}
                  {queue.length > 0 && (
                    <div className="max-h-56 overflow-auto border border-gray-700 rounded p-2 space-y-2">
                      {queue.map((f, idx) => (
                        <div
                          key={`${f.name}-${idx}`}
                          className="flex items-center justify-between bg-gray-900 px-3 py-2 rounded"
                        >
                          <div className="truncate mr-2">
                            <div className="text-white truncate">{f.name}</div>
                            <div className="text-xs text-gray-400">
                              {(f.size / (1024 * 1024)).toFixed(2)} MB
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => handleRemoveFromQueue(idx)}
                            className="text-red-400 hover:text-red-300 text-sm"
                            disabled={isSendingBulk}
                          >
                            Remove
                          </button>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Actions */}
                  <div className="flex justify-between items-center pt-2">
                    <button
                      type="button"
                      onClick={handleClearQueue}
                      className="px-3 py-2 rounded bg-gray-700 hover:bg-gray-600 disabled:opacity-50"
                      disabled={isSendingBulk || queue.length === 0}
                    >
                      Clear
                    </button>
                    <button
                      type="button"
                      onClick={handleSendBulk}
                      className="px-4 py-2 rounded bg-yellow-400 text-black hover:bg-yellow-500 disabled:opacity-50"
                      disabled={isSendingBulk || queue.length === 0}
                    >
                      {isSendingBulk
                        ? "Uploading…"
                        : `Upload ${queue.length} file${
                            queue.length > 1 ? "s" : ""
                          }`}
                    </button>
                  </div>
                </div>
              )}

              <button
                className="absolute top-4 right-4 text-yellow-300 hover:text-yellow-500"
                onClick={() => setShowUploadModal(false)}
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
