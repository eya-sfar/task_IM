
import {
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  Legend,
} from "recharts";

import type { AnalyticsCountItem } from "../../types/analytics";

interface CollaborationsStatusChartProps {
  data: AnalyticsCountItem[];
}

const COLORS = [
  "#F07832",
  "#718568",
  "#E8B66D",
  "#8B8178",
  "#D96827",
  "#B8A99A",
];

const formatLabel = (value: string) =>
  value.replaceAll("_", " ").replace(/\b\w/g, (char) => char.toUpperCase());

export default function CollaborationsStatusChart({
  data,
}: CollaborationsStatusChartProps) {
  const hasData = data.some((item) => item.count > 0);

  return (
    <div className="rounded-2xl border border-[#F0EAE2] bg-white p-6 shadow-sm">
      <div>
        <h3 className="font-semibold text-[#29251F]">
          Collaborations by status
        </h3>
        <p className="mt-1 text-sm text-[#81796F]">
          Current distribution of collaboration statuses
        </p>
      </div>

      {!hasData ? (
        <div className="flex h-64 items-center justify-center text-sm text-[#81796F]">
          No collaboration data available.
        </div>
      ) : (
        <div className="mt-4 h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={data}
                dataKey="count"
                nameKey="name"
                cx="50%"
                cy="50%"
                innerRadius={62}
                outerRadius={90}
                paddingAngle={4}
              >
                {data.map((entry, index) => (
                  <Cell
                    key={entry.name}
                    fill={COLORS[index % COLORS.length]}
                  />
                ))}
              </Pie>

              <Tooltip
                formatter={(value, name) => [
                  value,
                  formatLabel(String(name)),
                ]}
              />

              <Legend formatter={(value) => formatLabel(String(value))} />
            </PieChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
}
