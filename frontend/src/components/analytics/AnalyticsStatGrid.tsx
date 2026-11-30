
import {
  Building2,
  Handshake,
  MessagesSquare,
  CalendarClock,
} from "lucide-react";

import AnalyticsStatCard from "./AnalyticsStatCard";
import type { AnalyticsOverview, AnalyticsFollowUps } from "../../types/analytics";

interface AnalyticsStatGridProps {
  overview: AnalyticsOverview;
  followUps: AnalyticsFollowUps;
}

export default function AnalyticsStatGrid({
  overview,
  followUps,
}: AnalyticsStatGridProps) {
  const stats = [
    {
      title: "Partner network",
      value: overview.total_partners,
      description: "Partners in your network",
      icon: <Building2 size={20} />,
    },
    {
      title: "Collaborations",
      value: overview.total_collaborations,
      description: `${overview.active_collaborations} currently active`,
      icon: <Handshake size={20} />,
    },
    {
      title: "Interactions",
      value: overview.total_interactions,
      description: "Recorded interactions",
      icon: <MessagesSquare size={20} />,
    },
    {
      title: "Overdue follow-ups",
      value: followUps.overdue,
      description: `${followUps.today} due today`,
      icon: <CalendarClock size={20} />,
    },
  ];

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {stats.map((stat) => (
        <AnalyticsStatCard
          key={stat.title}
          title={stat.title}
          value={stat.value}
          description={stat.description}
          icon={stat.icon}
        />
      ))}
    </div>
  );
}
