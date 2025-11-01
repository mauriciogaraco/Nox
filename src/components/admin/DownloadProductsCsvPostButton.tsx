// src/components/DownloadProductsCsvPostButton.tsx

import { useExportCsvPostMutation } from "@/store/features/api/googleSheetApi";

type Props = {
  status?: "AVAILABLE" | "DISABLED" | "OUT_OF_STOCK";
  categoryId?: string;
  isOptionItem?: boolean;
  label?: string;
};

export function DownloadProductsCsvPostButton({
  status,
  categoryId,
  isOptionItem,
  label = "Exportar CSV (POST)",
}: Props) {
  const [download, { isLoading }] = useExportCsvPostMutation();

  const onClick = async () => {
    const { data } = await download({
      // eslint-disable-next-line @typescript-eslint/ban-ts-comment
      //@ts-ignore
      filters: { status, categoryId, isOptionItem },
    });
    if (!data) return;
    const { blob, filename } = data;
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  return (
    <button
      onClick={onClick}
      disabled={isLoading}
      className="px-4 py-2 rounded-md bg-emerald-600 text-white hover:bg-emerald-700 disabled:opacity-60"
    >
      {isLoading ? "Generating…" : label}
    </button>
  );
}
