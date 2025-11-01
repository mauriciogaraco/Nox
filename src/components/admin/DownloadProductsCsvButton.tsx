// src/components/DownloadProductsCsvButton.tsx
import { useLazyGetProductsCsvQuery } from "@/store/features/api/googleSheetApi";
import React from "react";

type Props = {
  status?: "AVAILABLE" | "DISABLED" | "OUT_OF_STOCK";
  categoryId?: string;
  isOptionItem?: boolean;
  label?: string;
};

export default function DownloadProductsCsvButton({
  status,
  categoryId,
  isOptionItem,
  label = "Exportar CSV",
}: Props) {
  const [trigger, { isFetching }] = useLazyGetProductsCsvQuery();

  const onClick = async () => {
    const { data } = await trigger({ status, categoryId, isOptionItem });
    if (!data) return;
    const { blob, filename } = data;
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename; // usa el sugerido del backend
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  return (
    <button
      onClick={onClick}
      disabled={isFetching}
      className="px-4 py-2 rounded-md bg-indigo-600 text-white hover:bg-indigo-700 disabled:opacity-60"
    >
      {isFetching ? "Generando…" : label}
    </button>
  );
}
