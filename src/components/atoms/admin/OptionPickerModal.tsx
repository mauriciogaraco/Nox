import React, { useEffect, useState } from "react";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Card, CardContent } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { X, Search, Layers } from "lucide-react";
import {
  useBulkAddOptionValuesMutation,
  useGetOptionSourcesQuery,
} from "@/store/features/api/optionGroupApi";
import {
  OptionSourceOption,
  OptionSourceProduct,
} from "@/store/features/api/types/optionGroup";
import { toast } from "@/hooks/use-toast";

type TabKey = "options" | "products";

export type OptionPickerModalProps = {
  open: boolean;
  groupId: string;
  onClose: () => void;
  onConfirm?: (selection: { options: string[]; products: string[] }) => void;
  limits?: { name?: number; description?: number };
  pageSize?: number; // por defecto 10
};

const NAME_LIMIT_DEFAULT = 48;
const DESC_LIMIT_DEFAULT = 120;

function truncate(text: string | null | undefined, max: number): string {
  const t = (text ?? "").trim();
  return t.length <= max ? t : `${t.slice(0, max).trimEnd()}…`;
}

function priceUSD(n: number | null | undefined): string {
  const val = typeof n === "number" ? n : 0;
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(val);
}

export default function OptionPickerModal({
  open,
  onClose,
  onConfirm,
  limits,
  pageSize = 10,
  groupId,
}: OptionPickerModalProps) {
  const [tab, setTab] = useState<TabKey>("options");

  // búsqueda por pestaña
  const [qOptions, setQOptions] = useState<string>("");
  const [qProducts, setQProducts] = useState<string>("");

  // paginación por pestaña
  const [pageOptions, setPageOptions] = useState<number>(1);
  const [pageProducts, setPageProducts] = useState<number>(1);

  // selección por pestaña
  const [selectedOptions, setSelectedOptions] = useState<
    Record<string, boolean>
  >({});
  const [selectedProducts, setSelectedProducts] = useState<
    Record<string, boolean>
  >({});

  const nameLimit = limits?.name ?? NAME_LIMIT_DEFAULT;
  const descLimit = limits?.description ?? DESC_LIMIT_DEFAULT;

  // queries: IMPORTANTe -> mandar page/limit según backend
  const { isLoading: loadingOptions, data: optionSource } =
    useGetOptionSourcesQuery(
      {
        source: "options",
        q: qOptions,
        pageOptions,
        limitOptions: pageSize,
      },
      { skip: !open }
    );

  const { isLoading: loadingProducts, data: productSource } =
    useGetOptionSourcesQuery(
      {
        source: "products",
        q: qProducts,
        pageProducts,
        limitProducts: pageSize,
      },
      { skip: !open }
    );

  // reset al cerrar
  useEffect(() => {
    if (!open) {
      setTab("options");
      setQOptions("");
      setQProducts("");
      setPageOptions(1);
      setPageProducts(1);
      setSelectedOptions({});
      setSelectedProducts({});
    }
  }, [open]);

  // reset de paginación al cambiar búsqueda
  useEffect(() => {
    setPageOptions(1);
  }, [qOptions]);

  useEffect(() => {
    setPageProducts(1);
  }, [qProducts]);

  // datos
  const optionsList = optionSource?.options?.items ?? [];
  const optionsPg = optionSource?.options?.paging;
  const productsList = productSource?.products?.items ?? [];
  const productsPg = productSource?.products?.paging;

  // toggle selección (tipado correcto del setter)
  function toggleSelect(
    id: string,
    setter: React.Dispatch<React.SetStateAction<Record<string, boolean>>>
  ): void {
    setter((prev) => ({ ...prev, [id]: !prev[id] }));
  }

  // img de producto: imageLeft?.url
  function productImageUrl(p: OptionSourceProduct): string | null {
    const obj: { url?: string } | null | undefined = p.imageLeft as
      | { url?: string }
      | null
      | undefined;
    return obj?.url ?? null;
  }

  // cards (dark)
  function renderOptionCard(o: OptionSourceOption): JSX.Element {
    return (
      <Card
        key={o.id}
        className="overflow-hidden bg-slate-800 border-slate-700 text-slate-100"
      >
        <CardContent className="p-3 flex gap-3 items-start">
          {o.imageUrl ? (
            <img
              src={o.imageUrl}
              alt={o.name}
              className="w-16 h-16 rounded-lg object-cover border border-slate-700"
            />
          ) : (
            <div className="w-16 h-16 rounded-lg border border-slate-700 flex items-center justify-center text-slate-400 bg-slate-900">
              <Layers className="w-5 h-5" />
            </div>
          )}
          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <h4 className="font-semibold text-sm leading-tight text-slate-100">
                  {truncate(o.name, nameLimit)}
                </h4>
                <p className="text-xs text-slate-300">
                  {priceUSD(o.extraPrice)}
                </p>
              </div>
              <Checkbox
                checked={Boolean(selectedOptions[o.id])}
                onCheckedChange={() => toggleSelect(o.id, setSelectedOptions)}
              />
            </div>
            {o.description ? (
              <p className="text-xs mt-1 text-slate-300">
                {truncate(o.description, descLimit)}
              </p>
            ) : null}
          </div>
        </CardContent>
      </Card>
    );
  }

  function renderProductCard(p: OptionSourceProduct): JSX.Element {
    const imageUrl = productImageUrl(p);
    return (
      <Card
        key={p.id}
        className="overflow-hidden bg-slate-800 border-slate-700 text-slate-100"
      >
        <CardContent className="p-3 flex gap-3 items-start">
          {imageUrl ? (
            <img
              src={imageUrl}
              alt={p.name}
              className="w-16 h-16 rounded-lg object-cover border border-slate-700"
            />
          ) : (
            <div className="w-16 h-16 rounded-lg border border-slate-700 flex items-center justify-center text-slate-400 bg-slate-900">
              <Layers className="w-5 h-5" />
            </div>
          )}
          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <h4 className="font-semibold text-sm leading-tight text-slate-100">
                  {truncate(p.name, nameLimit)}
                </h4>
                <p className="text-xs text-slate-300">
                  {priceUSD(p.packOptionSurcharge)}
                </p>
              </div>
              <Checkbox
                checked={Boolean(selectedProducts[p.id])}
                onCheckedChange={() => toggleSelect(p.id, setSelectedProducts)}
              />
            </div>
            {p.description ? (
              <p className="text-xs mt-1 text-slate-300">
                {truncate(p.description, descLimit)}
              </p>
            ) : null}
          </div>
        </CardContent>
      </Card>
    );
  }
  function toastSuccess(title: string, description: string) {
    toast({
      className:
        "bg-white text-gray-800 border border-gray-200 shadow-lg rounded-lg p-4",
      title,
      description,
    });
  }
  function toastError(description: string) {
    toast({
      className:
        "bg-white text-gray-800 border border-gray-200 shadow-lg rounded-lg p-4",
      title: "❌ Error",
      description,
    });
  }
  const [bulkAddOptionValues, { isLoading: isAdding }] =
    useBulkAddOptionValuesMutation();

  async function handleConfirm(): Promise<void> {
    const selectedOptionIds = Object.keys(selectedOptions).filter(
      (k) => selectedOptions[k]
    );
    const selectedProductIds = Object.keys(selectedProducts).filter(
      (k) => selectedProducts[k]
    );
    const items = [
      ...selectedProductIds.map((id) => ({ type: "product", id })),
      ...selectedOptionIds.map((id) => ({ type: "optionValue", id })),
    ];

    // Si usas un groupId externo
    if (!groupId) {
      console.warn("Missing groupId");
      return;
    }

    try {
      const res = await bulkAddOptionValues({
        groupId: groupId,
        body: {
          // eslint-disable-next-line @typescript-eslint/ban-ts-comment
          //@ts-ignore
          items,
          skipExisting: true, // opcional según tu backend
        },
      }).unwrap();

      onConfirm?.({
        options: selectedOptionIds,
        products: selectedProductIds,
      });
      const desc = `Data succes ${res.createdCount ?? 0} of ${
        res.requestedCount
      } 
      and ${res.skippedCount} skipped on ${res.name}`;
      toastSuccess("✅ Success", desc);
      onClose();
    } catch (err) {
      toastError(err);
    }
  }

  if (!open) return null;
  const pageNext = () => {
    setPageProducts((p) => p + 1);
  };
  const pageOptionNext = () => {
    console.log("Next");
    setPageOptions((p) => p + 1);
  };
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      {/* backdrop */}
      <div className="absolute inset-0 bg-black/60" onClick={onClose} />

      {/* modal */}
      <div className="relative bg-slate-900 text-slate-100 w-full max-w-3xl rounded-2xl shadow-2xl border border-slate-700 p-4 md:p-6">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-lg font-semibold">Add options to group</h3>
          <Button
            variant="ghost"
            size="icon"
            onClick={onClose}
            aria-label="Close"
            className="text-slate-300 hover:text-white"
          >
            <X className="w-5 h-5" />
          </Button>
        </div>

        <Tabs value={tab} onValueChange={(v) => setTab(v as TabKey)}>
          <TabsList className="mb-3 bg-slate-800 border border-slate-700">
            <TabsTrigger
              value="options"
              className="data-[state=active]:bg-slate-700 data-[state=active]:text-white"
            >
              Options
            </TabsTrigger>
            <TabsTrigger
              value="products"
              className="data-[state=active]:bg-slate-700 data-[state=active]:text-white"
            >
              Products
            </TabsTrigger>
          </TabsList>

          {/* OPTIONS */}
          <TabsContent value="options" className="space-y-3">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <Input
                placeholder="Search options…"
                className="pl-9 bg-slate-800 border-slate-700 text-slate-100 placeholder:text-slate-400"
                value={qOptions}
                onChange={(e) => setQOptions(e.target.value)}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-[52vh] overflow-auto pr-1">
              {loadingOptions && (
                <div className="col-span-full text-sm text-slate-400">
                  Loading…
                </div>
              )}
              {!loadingOptions && optionsList.length === 0 && (
                <div className="col-span-full text-sm text-slate-400">
                  No options found
                </div>
              )}
              {optionsList.map(renderOptionCard)}
            </div>

            <div className="flex items-center justify-between pt-1">
              <div className="text-xs text-slate-400">
                {Object.values(selectedOptions).filter(Boolean).length} selected
              </div>
              <div className="flex items-center gap-2">
                <span className="text-xs text-slate-400">
                  Page {optionsPg?.page ?? 1} / {optionsPg?.totalPages ?? 1}
                </span>
                <Button
                  variant="secondary"
                  onClick={() => setPageOptions((p) => Math.max(1, p - 1))}
                  disabled={!optionsPg?.hasPrev}
                  className="bg-slate-800 border border-slate-700 text-slate-200 hover:bg-slate-700"
                >
                  Prev
                </Button>
                <Button
                  variant="secondary"
                  onClick={pageOptionNext}
                  disabled={!optionsPg?.hasNext}
                  className="bg-slate-800 border border-slate-700 text-slate-200 hover:bg-slate-700"
                >
                  Next
                </Button>
              </div>
            </div>
          </TabsContent>

          {/* PRODUCTS */}
          <TabsContent value="products" className="space-y-3">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <Input
                placeholder="Search products…"
                className="pl-9 bg-slate-800 border-slate-700 text-slate-100 placeholder:text-slate-400"
                value={qProducts}
                onChange={(e) => setQProducts(e.target.value)}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-[52vh] overflow-auto pr-1">
              {loadingProducts && (
                <div className="col-span-full text-sm text-slate-400">
                  Loading…
                </div>
              )}
              {!loadingProducts && productsList.length === 0 && (
                <div className="col-span-full text-sm text-slate-400">
                  No products found
                </div>
              )}
              {productsList.map(renderProductCard)}
            </div>

            <div className="flex items-center justify-between pt-1">
              <div className="text-xs text-slate-400">
                {Object.values(selectedProducts).filter(Boolean).length}{" "}
                selected
              </div>
              <div className="flex items-center gap-2">
                <span className="text-xs text-slate-400">
                  Page {productsPg?.page ?? 1} / {productsPg?.totalPages ?? 1}
                </span>
                <Button
                  variant="secondary"
                  onClick={() => setPageProducts((p) => Math.max(1, p - 1))}
                  disabled={!productsPg?.hasPrev}
                  className="bg-slate-800 border border-slate-700 text-slate-200 hover:bg-slate-700"
                >
                  Prev
                </Button>
                <Button
                  variant="secondary"
                  onClick={pageNext}
                  disabled={!productsPg?.hasNext}
                  className="bg-slate-800 border border-slate-700 text-slate-200 hover:bg-slate-700"
                >
                  Next
                </Button>
              </div>
            </div>
          </TabsContent>
        </Tabs>

        <div className="mt-4 flex items-center justify-end gap-2">
          <Button
            variant="ghost"
            onClick={onClose}
            className="text-slate-300 hover:text-white"
          >
            Cancel
          </Button>
          <Button
            onClick={handleConfirm}
            disabled={
              isAdding ||
              (Object.values(selectedOptions).every((v) => !v) &&
                Object.values(selectedProducts).every((v) => !v))
            }
            className="bg-indigo-600 hover:bg-indigo-500 disabled:opacity-60 disabled:cursor-not-allowed text-white"
          >
            {isAdding ? "Adding…" : "Add selected"}
          </Button>
        </div>
      </div>
    </div>
  );
}
