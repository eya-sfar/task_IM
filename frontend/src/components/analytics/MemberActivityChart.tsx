
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

import type { MemberActivity } from "../../types/analytics";

interface MemberActivityChartProps {
  data: MemberActivity[];
}

export default function MemberActivityChart({
  data,
}: MemberActivityChartProps) {
  const hasData = data.some((member) => member.count > 0);

  return (
    <div className="rounded-2xl border border-[#F0EAE2] bg-white p-6 shadow-sm">
      <div>
        <h3 className="font-semibold text-[#29251F]">
          Member activity
        </h3>

        <p className="mt-1 text-sm text-[#81796F]">
          Number of interactions recorded by each member
        </p>
      </div>

      {!data.length ? (
        <div className="flex h-64 items-center justify-center text-sm text-[#81796F]">
          No member activity available.
        </div>
      ) : !hasData ? (
        <div className="flex h-64 items-center justify-center text-sm text-[#81796F]">
          No interactions recorded yet.
        </div>
      ) : (
        <div className="mt-4 h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={data}
              layout="vertical"
              margin={{ top: 5, right: 20, left: 15, bottom: 5 }}
            >
              <CartesianGrid
                strokeDasharray="3 3"
                horizontal={false}
                stroke="#F0EAE2"
              />

              <XAxis
                type="number"
                allowDecimals={false}
                tick={{ fill: "#81796F", fontSize: 12 }}
                axisLine={false}
                tickLine={false}
              />

              <YAxis
                type="category"
                dataKey="name"
                width={110}
                tick={{ fill: "#81796F", fontSize: 11 }}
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
                name="Interactions"
                fill="#718568"
                radius={[0, 6, 6, 0]}
                barSize={24}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
}
