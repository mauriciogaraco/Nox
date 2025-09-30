import { useState, useEffect, useMemo, useRef } from "react";
import { ChevronDown } from "lucide-react";
import { addDays, format, isSameDay, startOfDay, subYears } from "date-fns";
import Presets from "./ui/Presets";
import Calendar from "./ui/Calendar";

export type DateRange = {
  sales?: unknown;
  startDate: Date;
  endDate: Date;
};

export type CompareType = "previous_period" | "previous_year";

export interface PresetOption {
  label: string;
  getValue: () => DateRange;
}

interface DateRangeSelectorProps {
  onUpdate?: (
    rangeText: string,
    compareText: string,
    selectedRange: DateRange,
    compareRange: DateRange
  ) => void;
}

/** Helpers */
// eslint-disable-next-line react-refresh/only-export-components
export function computeCompareRange(
  selectedRange: DateRange,
  compareType: CompareType
): DateRange {
  const { startDate, endDate } = selectedRange;

  if (compareType === "previous_year") {
    return {
      startDate: subYears(startDate, 1),
      endDate: subYears(endDate, 1),
    };
  }

  // Caso "Today": un día y empieza a medianoche
  const sod = startOfDay(startDate);
  const isDayPreset =
    isSameDay(startDate, endDate) && startDate.getTime() === sod.getTime();

  if (isDayPreset) {
    const compareEnd = sod; // hoy 00:00
    const compareStart = addDays(sod, -1); // ayer 00:00
    return { startDate: compareStart, endDate: compareEnd };
  }

  // Caso general: periodo previo con igual duración (horaria)
  const duration = endDate.getTime() - startDate.getTime(); // [start,end)
  const compareEnd = new Date(startDate); // termina justo antes de start
  const compareStart = new Date(compareEnd.getTime() - duration);
  return { startDate: compareStart, endDate: compareEnd };
}

// eslint-disable-next-line react-refresh/only-export-components
export function formatRangeText(range: DateRange, fmt = "MMM d, yyyy") {
  const a = format(range.startDate, fmt);
  const b = format(range.endDate, fmt);
  return a === b ? a : `${a} - ${b}`;
}

export default function DateRangeSelector({
  onUpdate,
}: DateRangeSelectorProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<"presets" | "custom">("presets");
  const [selectedRange, setSelectedRange] = useState<DateRange>({
    startDate: startOfDay(new Date()),
    endDate: new Date(),
  });
  const [compareType, setCompareType] =
    useState<CompareType>("previous_period");

  const [selectedDates, setSelectedDates] = useState<{
    from: Date | null;
    to: Date | null;
  }>({
    from: null,
    to: null,
  });

  // 1) derive compareRange (no state)
  const compareRange = useMemo(
    () => computeCompareRange(selectedRange, compareType),
    [selectedRange, compareType]
  );
  // console.log("Compare Range:", compareRange);
  // console.log("selectedRange", selectedRange);
  // 2) memo texts
  const { rangeText, compareText } = useMemo(() => {
    const formatStr = "MMM d, yyyy";
    const s = format(selectedRange.startDate, formatStr);
    const e = format(selectedRange.endDate, formatStr);
    const r = s === e ? s : `${s} - ${e}`;

    const cs = format(compareRange.startDate, formatStr);
    const ce = format(compareRange.endDate, formatStr);
    const c = cs === ce ? cs : `${cs} - ${ce}`;

    return { rangeText: r, compareText: c };
  }, [selectedRange, compareRange]);

  // (Opcional) estabiliza la referencia de onUpdate si el padre no usa useCallback
  const onUpdateRef = useRef<typeof onUpdate>();
  useEffect(() => {
    onUpdateRef.current = onUpdate;
  }, [onUpdate]);

  // 3) notifica cambios sin setState aquí
  useEffect(() => {
    onUpdateRef.current?.(rangeText, compareText, selectedRange, compareRange);
  }, [rangeText, compareText, selectedRange, compareRange]);

  const handleUpdate = () => {
    if (selectedDates.from && selectedDates.to) {
      setSelectedRange({
        startDate: selectedDates.from,
        endDate: selectedDates.to,
      });
    } else if (selectedDates.from) {
      setSelectedRange({
        startDate: selectedDates.from,
        endDate: selectedDates.from,
      });
    }
    setIsOpen(false);
  };

  return (
    <div className="relative w-full max-w-md">
      <button
        className="w-full border border-gray-300 rounded px-3 py-2 text-left bg-white flex flex-col text-sm"
        onClick={() => setIsOpen((v) => !v)}
      >
        <div className="flex justify-between items-center">
          <span className="text-gray-600 font-semibold">{rangeText}</span>
          <ChevronDown
            className={`h-5 w-5 text-gray-600 transition-transform ${
              isOpen ? "rotate-180" : ""
            }`}
          />
        </div>
        {compareText && (
          <span className="text-xs text-gray-800 font-semibold">
            vs.{" "}
            {compareType === "previous_year"
              ? "Previous year"
              : "Previous period"}{" "}
            ({compareText})
          </span>
        )}
      </button>

      {isOpen && (
        <div className="absolute top-full left-0 w-full mt-1 bg-white border border-gray-200 rounded shadow-lg z-10 p-4">
          <h3 className="text-center text-sm font-medium text-gray-700 mb-4">
            SELECT A DATE RANGE
          </h3>
          <div className="flex border-b mb-4">
            <button
              className={`flex-1 text-center py-2 text-sm font-medium ${
                activeTab === "presets"
                  ? "text-sapphire-900 border-b-2 border-sapphire-700"
                  : "text-gray-500"
              }`}
              onClick={() => setActiveTab("presets")}
            >
              Presets
            </button>
            <button
              className={`flex-1 text-center py-2 text-sm font-medium ${
                activeTab === "custom"
                  ? "text-sapphire-900 border-b-2 border-sapphire-700"
                  : "text-gray-500"
              }`}
              onClick={() => setActiveTab("custom")}
            >
              Custom
            </button>
          </div>

          {activeTab === "presets" ? (
            <Presets
              selectedRange={selectedRange}
              onSelect={setSelectedRange}
            />
          ) : (
            <Calendar
              selectedDates={selectedDates}
              onDateSelect={(from, to) => setSelectedDates({ from, to })}
            />
          )}

          <div className="mt-6">
            <h4 className="text-center text-xs text-gray-500 mb-2 font-semibold">
              COMPARE TO
            </h4>
            <div className="flex gap-2">
              {(["previous_period", "previous_year"] as CompareType[]).map(
                (type) => (
                  <button
                    key={type}
                    className={`flex-1 text-center font-semibold py-1.5 text-sm border rounded ${
                      compareType === type
                        ? "bg-white border-sapphire-800 text-gray-700"
                        : "border-gray-300 text-gray-500"
                    }`}
                    onClick={() => setCompareType(type)}
                  >
                    {compareType === type && (
                      <span className="inline-block w-2 h-2 bg-sapphire-800 rounded-full mr-1" />
                    )}
                    {type === "previous_period"
                      ? "Previous period"
                      : "Previous year"}
                  </button>
                )
              )}
            </div>
          </div>

          <div className="mt-4 flex gap-2">
            {activeTab === "custom" && (
              <button
                className="flex-1 py-2 text-sm border border-gray-300 rounded text-gray-700 hover:bg-slate-100 font-semibold"
                onClick={() => setSelectedDates({ from: null, to: null })}
              >
                Reset
              </button>
            )}
            <button
              className="flex-1 font-semibold py-2 text-sm bg-sapphire-800 text-white rounded hover:bg-sapphire-900"
              onClick={handleUpdate}
            >
              Update
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
