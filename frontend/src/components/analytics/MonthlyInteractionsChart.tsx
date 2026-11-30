
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

import type { MonthlyInteraction } from "../../types/analytics";

interface MonthlyInteractionsChartProps {
  data: MonthlyInteraction[];
}

const formatMonth = (month: string) => {
  const [year, monthNumber] = month.split("-").map(Number);

  return new Date(year, monthNumber - 1).toLocaleDateString("en-US", {
    month: "short",
    year: "2-digit",
  });
};

export default function MonthlyInteractionsChart({
  data,
}: MonthlyInteractionsChartProps) {
  const hasData = data.some((item) => item.count > 0);

  return (
    <div className="rounded-2xl border border-[#F0EAE2] bg-white p-6 shadow-sm">
      <div>
        <h3 className="font-semibold text-[#29251F]">
          Monthly interactions
        </h3>

        <p className="mt-1 text-sm text-[#81796F]">
          Track interaction activity over the last six months
        </p>
      </div>

      {!hasData ? (
        <div className="flex h-64 items-center justify-center text-sm text-[#81796F]">
          No interaction data available.
        </div>
      ) : (
        <div className="mt-4 h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart
              data={data}
              margin={{ top: 10, right: 15, left: -20, bottom: 5 }}
            >
              <CartesianGrid
                strokeDasharray="3 3"
                vertical={false}
                stroke="#F0EAE2"
              />

              <XAxis
                dataKey="month"
                tickFormatter={formatMonth}
                tick={{ fill: "#81796F", fontSize: 12 }}
                axisLine={false}
                tickLine={false}
              />

              <YAxis
                allowDecimals={false}
                tick={{ fill: "#81796F", fontSize: 12 }}
                axisLine={false}
                tickLine={false}
              />

              <Tooltip
                labelFormatter={(label) => formatMonth(String(label))}
                contentStyle={{
                  borderRadius: "12px",
                  border: "1px solid #F0EAE2",
                }}
              />

              <Line
                type="monotone"
                dataKey="count"
                name="Interactions"
                stroke="#F07832"
                strokeWidth={3}
                dot={{ r: 4, fill: "#F07832" }}
                activeDot={{ r: 7 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
}
