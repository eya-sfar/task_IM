
import {
  AlertCircle,
  CalendarCheck,
  CalendarClock,
} from "lucide-react";

import type { AnalyticsFollowUps } from "../../types/analytics";

interface FollowUpsOverviewProps {
  data: AnalyticsFollowUps;
}

export default function FollowUpsOverview({
  data,
}: FollowUpsOverviewProps) {
  const items = [
    {
      label: "Overdue",
      value: data.overdue,
      description: "Follow-ups that need attention",
      icon: <AlertCircle size={20} />,
      color: "text-red-600",
      background: "bg-red-50",
    },
    {
      label: "Due today",
      value: data.today,
      description: "Follow-ups scheduled for today",
      icon: <CalendarCheck size={20} />,
      color: "text-[#D96827]",
      background: "bg-[#FFF1E8]",
    },
    {
      label: "Next 7 days",
      value: data.upcoming_7_days,
      description: "Upcoming follow-ups",
      icon: <CalendarClock size={20} />,
      color: "text-[#718568]",
      background: "bg-[#EEF2EB]",
    },
  ];

  return (
    <div className="rounded-2xl border border-[#F0EAE2] bg-white p-6 shadow-sm">
      <div>
        <h3 className="font-semibold text-[#29251F]">
          Follow-up overview
        </h3>

        <p className="mt-1 text-sm text-[#81796F]">
          Keep track of your upcoming partner actions
        </p>
      </div>

      <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-3">
        {items.map((item) => (
          <div
            key={item.label}
            className="rounded-xl border border-[#F0EAE2] p-4"
          >
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-[#81796F]">
                {item.label}
              </span>

              <div
                className={`flex h-9 w-9 items-center justify-center rounded-lg ${item.background} ${item.color}`}
              >
                {item.icon}
              </div>
            </div>

            <p className={`mt-3 text-3xl font-semibold ${item.color}`}>
              {item.value}
            </p>

            <p className="mt-1 text-xs text-[#81796F]">
              {item.description}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}
