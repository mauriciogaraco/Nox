import React from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
  Legend,
} from "recharts";
import { format, parseISO, isValid } from "date-fns";

type RawPoint = {
  time?: string | Date;
  date?: string; // <-- lo que manda el back
  current: number | string;
  compare: number | string;
};

// normaliza y LOGUEA
const normalizeTrend = (arr: RawPoint[] = [], label: string) => {
  const norm = arr.map((p) => {
    const t = p.time ?? p.date ?? null;
    const cur = Number(p.current ?? 0);
    const cmp = Number(p.compare ?? 0);

    if (Number.isNaN(cur) || Number.isNaN(cmp)) {
      console.warn(`[${label}] NaN detectado`, { p });
    }
    return { time: t, current: cur, compare: cmp };
  });

  // estadísticas rápidas

  return norm;
};

// Acepta string | Date y es tolerante a null/undefined
const formatLabel = (d: string | Date | null | undefined) => {
  if (!d) return "";
  try {
    const date =
      typeof d === "string" ? parseISO(d) : d instanceof Date ? d : null;
    if (!date || !isValid(date)) return "";
    return format(date, "dd MMM");
  } catch {
    return "";
  }
};

const toISODateLong = (d: string | Date | null | undefined) => {
  if (!d) return "";
  try {
    const date =
      typeof d === "string" ? parseISO(d) : d instanceof Date ? d : null;
    if (!date || !isValid(date)) return "";
    return format(date, "dd MMM yyyy");
  } catch {
    return "";
  }
};

type TrendPoint = { time: string | Date; current: number; compare: number };

const CustomTooltip = ({
  active,
  payload,
  type,
}: {
  active?: boolean;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  payload?: any[];
  type: "Sales" | "Order";
}) => {
  if (!active || !payload || !payload[0]) return null;
  const p = payload[0].payload;
  const isOrder = type === "Order";
  return (
    <div className="bg-white text-black text-xs p-2 rounded-md shadow-md">
      <div className="flex items-center font-ArialRegular text-sm">
        <div className="bg-[#F5A623] rounded-full w-2 h-2 mr-2" />
        <h3>{p.tooltip.currentDate}</h3>
        <h3 className="font-ArialBold">
          : {isOrder ? "" : "$"}
          {p.tooltip.currentValue}
        </h3>
      </div>
      <div className="flex items-center font-ArialRegular text-sm">
        <div className="bg-[#6EE7B7] rounded-full w-2 h-2 mr-2" />
        <h3>{p.tooltip.compareDate}</h3>
        <h3 className="font-ArialBold">
          : {isOrder ? "" : "$"}
          {p.tooltip.compareValue}
        </h3>
      </div>
    </div>
  );
};

const SalesCompareCharts = ({
  salesTrend = [],
  ordersTrend = [],
}: {
  salesTrend: TrendPoint[];
  ordersTrend: TrendPoint[];
}) => {
  const salesNorm = normalizeTrend(
    salesTrend as unknown as RawPoint[],
    "sales"
  );
  const ordersNorm = normalizeTrend(
    ordersTrend as unknown as RawPoint[],
    "orders"
  );
  console.log("Sales trends" + salesTrend[0]?.compare);
  // No intentes "unión": el backend ya trae current/compare en el mismo punto temporal
  const salesData = salesNorm.map(({ time, current, compare }) => ({
    date: formatLabel(time),
    current,
    compare,
    tooltip: {
      currentDate: toISODateLong(time),
      compareDate: toISODateLong(time), // mismo eje temporal, dos series
      currentValue: current,
      compareValue: compare,
    },
  }));

  const ordersData = ordersNorm.map(({ time, current, compare }) => ({
    date: formatLabel(time),
    current,
    compare,
    tooltip: {
      currentDate: toISODateLong(time),
      compareDate: toISODateLong(time),
      currentValue: current,
      compareValue: compare,
    },
  }));

  const salesTickInterval =
    salesData.length > 0 ? Math.floor(salesData.length / 5) : 0;
  const ordersTickInterval =
    ordersData.length > 0 ? Math.floor(ordersData.length / 5) : 0;

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6">
      {/* Sales Chart */}
      <div className="p-4 border-2 border-[#FEC600] bg-black rounded-xl">
        <h4 className="text-md font-semibold mb-2 text-white">
          Sales Comparison
        </h4>
        <ResponsiveContainer width="100%" height={260}>
          <BarChart
            data={salesData}
            margin={{ top: 0, right: 0, bottom: 0, left: 0 }}
          >
            <CartesianGrid strokeDasharray="3 3" stroke="#444" />
            <XAxis dataKey="date" interval={salesTickInterval} stroke="#ccc" />
            <YAxis stroke="#ccc" />
            <Tooltip
              content={<CustomTooltip type="Sales" />}
              cursor={{ fill: "#333" }}
            />
            <Legend wrapperStyle={{ color: "white" }} />
            <Bar
              dataKey="current"
              fill="#F5A623"
              name="Current Period"
              radius={[4, 4, 0, 0]}
            />
            <Bar
              dataKey="compare"
              fill="#6EE7B7"
              name="Compared Period"
              radius={[4, 4, 0, 0]}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Orders Chart */}
      <div className="p-4 border-2 border-[#FEC600] bg-black rounded-xl">
        <h4 className="text-md font-semibold mb-2 text-white">
          Orders Comparison
        </h4>
        <ResponsiveContainer width="100%" height={260}>
          <BarChart
            data={ordersData}
            margin={{ top: 0, right: 0, bottom: 0, left: 0 }}
          >
            <CartesianGrid strokeDasharray="3 3" stroke="#444" />
            <XAxis dataKey="date" interval={ordersTickInterval} stroke="#ccc" />
            <YAxis stroke="#ccc" />
            <Tooltip
              content={<CustomTooltip type="Order" />}
              cursor={{ fill: "#333" }}
            />
            <Legend wrapperStyle={{ color: "white" }} />
            <Bar
              dataKey="current"
              fill="#F5A623"
              name="Current Period"
              radius={[4, 4, 0, 0]}
            />
            <Bar
              dataKey="compare"
              fill="#6EE7B7"
              name="Compared Period"
              radius={[4, 4, 0, 0]}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export default SalesCompareCharts;
// eslint-disable-next-line react-refresh/only-export-components
export { normalizeTrend, formatLabel, toISODateLong, CustomTooltip };
export type { RawPoint };
