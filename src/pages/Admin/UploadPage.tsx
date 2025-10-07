import { useEffect, useState } from "react";
import {
  useGetImagesQuery,
  useDeleteImageMutation,
  useUploadImagesBulkMutation,
  Image,
} from "../../store/features/api/uploadApi";
import { DataError } from "@/components/atoms/DataError";
import { EmptyData } from "../../components/atoms/EmptyData";
import { toast } from "@/hooks/use-toast";
import { ImageDetailsModal } from "@/components/atoms/uploads/ImageDetailsModal";
import { UploadPageModal } from "@/components/atoms/uploads/UploadPageModal";
import { ButtonAdd } from "@/components/atoms/uploads/buttonAdd";

export const UploadPage = () => {
  const [page, setPage] = useState(1);
  const limit = 12;
  const {
    data,
    isLoading: isFetching,
    isError,
    isSuccess,
    refetch,
  } = useGetImagesQuery({ page, limit });

  const images = data?.images ?? [];
  const paging = data?.paging;
  const totalPages = paging?.totalPages ?? 1;

  const [uploadImagesBulk, { isLoading: isUploadingBulk }] =
    useUploadImagesBulkMutation();
  const [deleteImage, { isLoading: isDeleting }] = useDeleteImageMutation();

  const [showUploadModal, setShowUploadModal] = useState(false);
  const [showDetailModal, setShowDetailModal] = useState(false);

  const [queue, setQueue] = useState<File[]>([]);
  const [mode, setMode] = useState<"single" | "bulk">("single");

  const [selectedImage, setSelectedImage] = useState<Image | null>(null);

  useEffect(() => {
    if (paging && page > paging.totalPages) {
      setPage(Math.max(1, paging.totalPages));
    }
  }, [paging?.totalPages, page]); // eslint-disable-line react-hooks/exhaustive-deps

  // — Delete —
  const handleDelete = async () => {
    if (!selectedImage) return;
    try {
      await deleteImage(selectedImage.filename).unwrap();
      toast({
        className: "border-l-4 border-green-500",
        title: "✅ Success",
        description: "Image deleted successfully",
      });

      setShowDetailModal(false);
      await refetch(); // 👈 refresca lista
    } catch (err) {
      toast({
        className: "border-l-4 border-red-500 ",
        title: "❌ Error ",
        description: err?.data?.message || "Error deleting image",
      });
    }
  };
  const handleSendBulk = async () => {
    if (!queue.length) {
      toast({
        className: "border-l-4 border-yellow-500 ",
        title: "⚠️ Nothing to upload",
        description: "Please add one or more images.",
      });
      return;
    }
    try {
      const fd = new FormData();

      queue.forEach((f) => fd.append("images", f, f.name));

      const res = await uploadImagesBulk(fd).unwrap();

      const success = res?.counts?.success ?? res?.success?.length ?? 0;
      const failed = res?.counts?.failed ?? res?.failed?.length ?? 0;
      const total = res?.counts?.total ?? success + failed;

      toast({
        className: "border-l-4 border-green-500",
        title: "✅ Bulk upload completed",
        description: `Uploaded: ${success} • Failed: ${failed} / ${total}`,
      });

      if (failed > 0) {
        console.warn("Bulk failed files:", res?.failed);
      }

      setQueue([]);
      setShowUploadModal(false);
      await refetch();
    } catch (err) {
      toast({
        className: "border-l-4 border-red-500 ",
        title: "❌ Bulk error",
        description: err?.data?.message || "Error uploading bulk images",
      });
    }
  };

  if (isError) {
    return <DataError darkTheme={true} title={"Fail to show images"} />;
  }

  return (
    <div className="p-6 text-white">
      <ButtonAdd
        onAdd={() => {
          setMode("single");
          setQueue([]);
          setShowUploadModal(true);
        }}
      />

      {totalPages > 1 && (
        <div className="flex justify-start my-6 gap-2">
          {Array.from({ length: totalPages }).map((_, idx) => (
            <button
              key={idx}
              onClick={() => setPage(idx + 1)}
              className={`px-3 py-1 rounded font-medium ${
                page === idx + 1
                  ? "bg-sapphire-700 text-white"
                  : "bg-gray-700 hover:bg-gray-600"
              }`}
            >
              {idx + 1}
            </button>
          ))}
        </div>
      )}

      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
        {isFetching ? (
          Array.from({ length: limit }).map((_, i) => (
            <div
              key={i}
              className="aspect-[3/4] bg-gray-700 rounded animate-pulse"
            />
          ))
        ) : isSuccess && images.length === 0 ? (
          <div className="col-span-full">
            <div
              className="flex flex-col items-center justify-center min-h-[50vh] 
            p-8 rounded-2xl border-2 border-dashed border-sapphire-700/40 bg-gray-800/40"
            >
              <EmptyData title="No images to show" darkTheme />
            </div>
          </div>
        ) : (
          images.map((img) => (
            <div
              key={img.filename}
              onClick={() => {
                setSelectedImage(img);
                setShowDetailModal(true);
              }}
              className="aspect-[3/4] border-2 border-[#3948a4] bg-gray-800 p-2 rounded shadow cursor-pointer hover:opacity-80"
            >
              <img
                src={img.thumbUrl ?? img.url}
                alt={img.filename}
                className="w-full h-full object-cover rounded"
              />
            </div>
          ))
        )}
      </div>

      <UploadPageModal
        mode={mode}
        refetch={refetch}
        setShowUploadModal={setShowUploadModal}
        isSendingBulk={isUploadingBulk}
        showUploadModal={showUploadModal}
        setQueue={setQueue}
        queue={queue}
        handleSendBulk={handleSendBulk}
        setMode={setMode}
      />
      <ImageDetailsModal
        handleDelete={handleDelete}
        selectedImage={selectedImage}
        showDetailModal={showDetailModal}
        setShowDetailModal={setShowDetailModal}
        isDeleting={isDeleting}
      />
    </div>
  );
};
