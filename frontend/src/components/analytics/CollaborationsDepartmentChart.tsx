
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

import type { AnalyticsCountItem } from "../../types/analytics";

interface CollaborationsDepartmentChartProps {
  data: AnalyticsCountItem[];
}

export default function CollaborationsDepartmentChart({
  data,
}: CollaborationsDepartmentChartProps) {
  const hasData = data.some((item) => item.count > 0);

  return (
    <div className="rounded-2xl border border-[#F0EAE2] bg-white p-6 shadow-sm">
      <div>
        <h3 className="font-semibold text-[#29251F]">
          Collaborations by department
        </h3>

        <p className="mt-1 text-sm text-[#81796F]">
          Compare partnership activity across departments
        </p>
      </div>

      {!hasData ? (
        <div className="flex h-64 items-center justify-center text-sm text-[#81796F]">
          No department data available.
        </div>
      ) : (
        <div className="mt-4 h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={data}
              margin={{ top: 10, right: 10, left: -20, bottom: 5 }}
            >
              <CartesianGrid
                strokeDasharray="3 3"
                vertical={false}
                stroke="#F0EAE2"
              />

              <XAxis
                dataKey="name"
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
                contentStyle={{
                  borderRadius: "12px",
                  border: "1px solid #F0EAE2",
                }}
              />

              <Bar
                dataKey="count"
                name="Collaborations"
                fill="#F07832"
                radius={[6, 6, 0, 0]}
                barSize={42}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
}
