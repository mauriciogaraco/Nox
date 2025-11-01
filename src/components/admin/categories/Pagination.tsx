type Props = {
  current: number;
  totalPages: number;
  startIndex: number;
  endIndex: number;
  totalItems: number;
  onPrev: () => void;
  onNext: () => void;
};

export function Pagination({
  current,
  totalPages,
  startIndex,
  endIndex,
  totalItems,
  onPrev,
  onNext,
}: Props) {
  return (
    <div className="flex justify-between items-center mt-4 text-sm text-gray-400">
      <span>
        {totalItems > 0
          ? `${startIndex}-${endIndex} of ${totalItems} items`
          : "No items"}
      </span>
      <div className="flex items-center gap-2">
        <button
          onClick={onPrev}
          disabled={current === 1}
          className="w-8 h-8 flex items-center justify-center rounded border border-gray-600 disabled:opacity-50"
        >
          &lt;
        </button>
        <span className="px-2">{current}</span>
        <button
          onClick={onNext}
          disabled={current === totalPages || totalPages === 0}
          className="w-8 h-8 flex items-center justify-center rounded border border-gray-600 disabled:opacity-50"
        >
          &gt;
        </button>
        <span className="px-2">of</span>
        <span className="px-2">{totalPages}</span>
      </div>
    </div>
  );
}
