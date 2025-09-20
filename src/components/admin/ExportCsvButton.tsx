import * as React from "react";
import * as Popover from "@radix-ui/react-popover";
import * as RadioGroup from "@radix-ui/react-radio-group";
import { useExportCsvPostMutation } from "@/store/features/api/googleSheetApi";
import type {
  EntityType,
  StatusType,
} from "@/store/features/api/googleSheetApi";

type Props = {
  entity: EntityType; // "Product" | "Category"
  defaultStatus?: StatusType; // "ALL" | "AVAILABLE" | "DISABLED" | "OUT_OF_STOCK"
  categoryId?: string; // para Product
  isOptionItem?: boolean; // para Product
  sep?: "," | ";"; // separador CSV (default ';')
  label?: string;
  className?: string;
};

export default function ExportCsvButton({
  entity,
  defaultStatus = "ALL",
  categoryId,
  isOptionItem,
  sep = ";",
  label = "Export",
  className = "",
}: Props) {
  const [open, setOpen] = React.useState(false);
  const [status, setStatus] = React.useState<StatusType>(defaultStatus);
  const [download, { isLoading }] = useExportCsvPostMutation();

  type ExportCsvRequestBody = {
    entity: EntityType;
    status: StatusType;
    sep: "," | ";";
    isOptionItem?: boolean;
    categoryId?: string;
  };

  const onConfirm = async () => {
    const body: ExportCsvRequestBody = { entity, status, sep };
    if (entity === "Product") {
      if (typeof isOptionItem === "boolean") body.isOptionItem = isOptionItem;
      if (categoryId) body.categoryId = categoryId;
    }
    const { data } = await download(body);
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
    setOpen(false);
  };

  const StatusOption = ({
    value,
    label,
  }: {
    value: StatusType;
    label: string;
  }) => (
    <div className="flex items-center gap-2">
      <RadioGroup.Item
        className="h-4 w-4 rounded-full border border-gray-400 data-[state=checked]:border-sapphire-600 data-[state=checked]:ring-2 data-[state=checked]:ring-sapphire-400 flex items-center justify-center"
        value={value}
        id={`status-${value}`}
      >
        <RadioGroup.Indicator className="h-2 w-2 rounded-full bg-sapphire-600" />
      </RadioGroup.Item>
      <label htmlFor={`status-${value}`} className="text-sm text-gray-200">
        {label}
      </label>
    </div>
  );

  return (
    <Popover.Root open={open} onOpenChange={setOpen}>
      <Popover.Trigger asChild>
        <button
          className={`px-4 py-2 rounded-md bg-transparent text-white border border-gray-600 hover:bg-gray-800 disabled:opacity-60 ${className}`}
          disabled={isLoading}
        >
          {isLoading ? "Creating…" : label}
        </button>
      </Popover.Trigger>

      <Popover.Portal>
        <Popover.Content
          side="bottom"
          align="start"
          className="z-50 w-72 rounded-xl border border-gray-700 bg-gray-900 p-4 shadow-xl"
        >
          <div className="space-y-3">
            <div className="text-sm text-gray-300">
              <span className="font-medium">Type:</span> {entity}
            </div>

            <div>
              <div className="text-sm text-gray-400 mb-2">Status</div>
              <RadioGroup.Root
                className="grid grid-cols-2 gap-3"
                value={status}
                onValueChange={(v) => setStatus(v as StatusType)}
              >
                <StatusOption value="ALL" label="All" />
                <StatusOption value="AVAILABLE" label="Available" />
                <StatusOption value="DISABLED" label="Disabled" />
                <StatusOption value="OUT_OF_STOCK" label="Out of stock" />
              </RadioGroup.Root>
            </div>

            {entity === "Product" && (
              <div className="text-xs text-gray-400 space-y-1">
                {categoryId && (
                  <div>
                    <span className="font-medium text-gray-300">
                      CategoryId:
                    </span>{" "}
                    {categoryId}
                  </div>
                )}
              </div>
            )}

            <div className="flex justify-end gap-2 pt-2">
              <Popover.Close asChild>
                <button className="px-3 py-1.5 rounded-md bg-gray-800 text-gray-200 hover:bg-gray-700">
                  Cancelar
                </button>
              </Popover.Close>
              <button
                onClick={onConfirm}
                className="px-3 py-1.5 rounded-md bg-sapphire-600 text-white hover:bg-sapphire-700"
                disabled={isLoading}
              >
                OK
              </button>
            </div>
          </div>

          <Popover.Arrow className="fill-gray-900" />
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}
