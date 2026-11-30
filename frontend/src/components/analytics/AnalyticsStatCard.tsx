
import type { ReactNode } from "react";

interface AnalyticsStatCardProps {
  title: string;
  value: number;
  description: string;
  icon: ReactNode;
}

export default function AnalyticsStatCard({
  title,
  value,
  description,
  icon,
}: AnalyticsStatCardProps) {
  return (
    <div className="rounded-2xl border border-[#F0EAE2] bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#FFF1E8] text-[#D96827]">
          {icon}
        </div>

        <span className="text-xs font-medium uppercase tracking-wider text-[#A49A8E]">
          {title}
        </span>
      </div>

      <p className="mt-5 text-3xl font-semibold tracking-tight text-[#29251F]">
        {value}
      </p>

      <p className="mt-1 text-sm text-[#81796F]">
        {description}
      </p>
    </div>
  );
}
