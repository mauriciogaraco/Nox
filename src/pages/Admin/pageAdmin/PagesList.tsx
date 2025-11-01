// src/components/PagesList.tsx
import React, { useState, useMemo } from "react";
import { format } from "date-fns";
import { Search } from "lucide-react";
import { useNavigate } from "react-router-dom";
import {
  useDeletePageMutation,
  useGetPagesQuery,
} from "@/store/features/api/pageApi";
import { DataError } from "@/components/atoms/DataError";
import { EmptyData } from "@/components/atoms/EmptyData";
import ConfirmDialog from "@/components/atoms/admin/ConfirmModal";
import { toast } from "@/hooks/use-toast";

const ITEMS_PER_PAGE = 20;

export default function PagesList() {
  const [search, setSearch] = useState("");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("asc");
  const [page, setPage] = useState(1);
  const [open, setopen] = useState(false);
  const [idToDelete, setidToDelete] = useState(null);
  const navigate = useNavigate();

  const apiSort = useMemo<"oldest" | "newest">(
    () => (sortOrder === "asc" ? "oldest" : "newest"),
    [sortOrder]
  );

  const {
    data: apiResponse,
    isLoading,
    isError,
    isSuccess,
  } = useGetPagesQuery({
    search: search || undefined,
    sort: apiSort,
    page,
    limit: ITEMS_PER_PAGE,
  });
  const [deletePage, { isLoading: isDeleting }] = useDeletePageMutation();
  // 4) Si hubo error, lo mostramos
  if (isError) {
    return <DataError title={"Error to show pages"} darkTheme={true} />;
  }

  if (isSuccess && apiResponse.data.length === 0) {
    return <EmptyData darkTheme={true} title="No pages to show" />;
  }

  // 5) Extraemos data y meta de la respuesta
  const pages = apiResponse?.data; // Array<Page>
  const totalItems = apiResponse?.meta.total; // Total de registros
  const totalPages = Math.ceil(totalItems / ITEMS_PER_PAGE);

  const handleDelete = async () => {
    const id = idToDelete;
    if (!id) return;
    try {
      await deletePage(id).unwrap();
      toast({
        className: "border-l-4 border-green-500",
        title: "✅ Page Delete",
        description: "The was deleted successfully.",
      });
    } catch (err) {
      const msg =
        err?.data?.message ||
        err?.message ||
        "Was an error to Delete this page";
      toast({
        className: "border-l-4 border-red-500 ",
        title: "❌ Fail",
        description: msg,
      });
    } finally {
      setopen(false);
      setidToDelete(null);
    }
  };
  const handleOpen = (id: number) => {
    setopen(true);
    setidToDelete(id);
  };
  return (
    <div className="p-6 text-white">
      {/* === FILTRO Y ORDEN === */}
      <div className="flex justify-end items-center mb-4 gap-2">
        <div className="relative w-1/2">
          <span className="absolute inset-y-0 left-3 flex items-center">
            <Search className="h-5 w-5 text-gray-400" />
          </span>
          <input
            type="text"
            placeholder="Search pages..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1); // Reiniciamos a página 1 cada vez que cambia el search
            }}
            className="w-full pl-10 pr-4 py-2 bg-transparent border border-gray-600 rounded-lg placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-sapphire-800"
          />
        </div>
        <button
          onClick={() => {
            setSortOrder((prev) => (prev === "asc" ? "desc" : "asc"));
            setPage(1); // Reiniciamos a página 1 al cambiar el orden
          }}
          className="px-4 py-2 bg-sapphire-600 font-ArialRegular hover:bg-sapphire-700 rounded-lg"
        >
          Sort: {sortOrder === "asc" ? "Oldest" : "Newest"}
        </button>
      </div>

      {/* === TABLA DE RESULTADOS === */}
      <div className="w-full overflow-x-auto rounded-lg border border-gray-700/70 shadow-sm">
        <table className="w-full text-left text-sm">
          <thead className="bg-gray-800/80 text-gray-300 uppercase text-xs">
            <tr>
              <th className="p-3 font-ArialBold tracking-wide">Title</th>
              <th className="p-3 text-right font-ArialBold tracking-wide">
                Published by
              </th>
            </tr>
          </thead>

          <tbody>
            {isLoading
              ? Array.from({ length: 5 }).map((_, i) => (
                  <tr key={i} className="border-b border-gray-800">
                    <td className="p-3">
                      <div className="h-4 bg-gray-700/80 rounded w-1/3 mb-2 animate-pulse" />
                      <div className="h-3 bg-gray-700/60 rounded w-1/4 animate-pulse" />
                    </td>
                    <td className="p-2 text-right whitespace-nowrap">
                      <div className="h-4 bg-gray-700/80 rounded w-1/4 mb-2 ml-auto animate-pulse" />
                      <div className="h-3 bg-gray-700/60 rounded w-1/5 ml-auto animate-pulse" />
                    </td>
                  </tr>
                ))
              : pages.map((p) => {
                  const disabledTrash = isDeleting || p.slug === "banner";
                  return (
                    <tr
                      key={p.id}
                      className="group border-b border-gray-800 transition-colors duration-150 hover:bg-gray-800/60 focus-within:bg-gray-800/60"
                    >
                      <td className="p-2 align-top">
                        {/* Título clickable con mejor hover/focus */}
                        <button
                          type="button"
                          onClick={() => navigate(`/${p.slug}`)}
                          className="text-sapphire-300 hover:text-sapphire-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sapphire-500/60 rounded transition-colors duration-150 font-medium"
                          title={`Open “${p.title}”`}
                        >
                          {p.title}
                        </button>

                        {/* Acciones visibles en hover del row y focus dentro */}
                        <div className="flex gap-4 mt-1 text-sm text-sapphire-300 opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 transition-opacity duration-150">
                          <button
                            className="hover:underline hover:text-sapphire-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sapphire-500/60 rounded font-ArialRegular transition-colors duration-150"
                            onClick={() => navigate(`/${p.slug}`)}
                          >
                            View
                          </button>

                          <button
                            className="hover:underline hover:text-sapphire-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sapphire-500/60 rounded font-ArialRegular transition-colors duration-150"
                            onClick={() =>
                              navigate(`/dashboard/pages/editor/${p.slug}`)
                            }
                          >
                            Quick Edit
                          </button>

                          <button
                            disabled={disabledTrash}
                            onClick={() => handleOpen(p.id)}
                            className={[
                              "font-ArialBold rounded transition-colors duration-150",
                              "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500/60",
                              disabledTrash
                                ? "text-gray-500 cursor-not-allowed pointer-events-none"
                                : "text-red-400 hover:text-red-300 hover:underline",
                            ].join(" ")}
                            title={
                              disabledTrash
                                ? "This page cannot be deleted"
                                : "Move to trash"
                            }
                            aria-disabled={disabledTrash}
                          >
                            Trash
                          </button>
                        </div>
                      </td>

                      <td className="p-3 text-right text-gray-400 whitespace-nowrap">
                        <div className="text-gray-300">{p.author}</div>
                        <div className="text-xs text-gray-400/80">
                          {format(new Date(p.createdAt), "yyyy/MM/dd · h:mm a")}
                        </div>
                      </td>
                    </tr>
                  );
                })}
          </tbody>
        </table>
      </div>

      <ConfirmDialog
        darkTheme={true}
        loading={isDeleting}
        onOpenChange={setopen}
        open={open}
        description={"This action cannot be undone."}
        onConfirm={handleDelete}
        title="Do you Want to Delete this page ?"
      />
      {/* === PAGER === */}
      <div className="mt-6 flex justify-center gap-2">
        {Array.from({ length: totalPages }, (_, i) => i + 1).map((n) => (
          <button
            key={n}
            onClick={() => setPage(n)}
            className={`px-3 py-1 rounded-full text-sm font-medium ${
              n === page
                ? "bg-blue-600 text-white"
                : "bg-gray-700 text-gray-300 hover:bg-gray-600"
            }`}
          >
            {n}
          </button>
        ))}
      </div>
    </div>
  );
}
