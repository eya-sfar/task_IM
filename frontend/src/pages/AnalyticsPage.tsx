
import { RefreshCw, BarChart3 } from "lucide-react";

import { useAnalytics } from "../hooks/useAnalytics";

import AnalyticsStatGrid from "../components/analytics/AnalyticsStatGrid";
import CollaborationsStatusChart from "../components/analytics/CollaborationsStatusChart";
import CollaborationsDepartmentChart from "../components/analytics/CollaborationsDepartmentChart";
import MonthlyInteractionsChart from "../components/analytics/MonthlyInteractionsChart";
import MemberActivityChart from "../components/analytics/MemberActivityChart";
import FollowUpsOverview from "../components/analytics/FollowUpsOverview";

export default function AnalyticsPage() {
  const { analytics, loading, error, refresh } = useAnalytics();

  if (loading && !analytics) {
    return (
      <div className="flex min-h-96 items-center justify-center">
        <div className="text-center">
          <RefreshCw className="mx-auto animate-spin text-[#F07832]" size={28} />
          <p className="mt-3 text-sm text-[#81796F]">
            Loading analytics...
          </p>
        </div>
      </div>
    );
  }

  if (error && !analytics) {
    return (
      <div className="rounded-2xl border border-red-100 bg-red-50 p-6">
        <h2 className="font-semibold text-red-700">
          Unable to load analytics
        </h2>
        <p className="mt-2 text-sm text-red-600">{error}</p>

        <button
          onClick={() => void refresh()}
          className="mt-4 rounded-xl bg-[#D96827] px-4 py-2 text-sm font-medium text-white hover:bg-[#BD5720]"
        >
          Try again
        </button>
      </div>
    );
  }

  if (!analytics) return null;

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-sm font-medium text-[#D96827]">
            PARTNERSHIP INTELLIGENCE
          </p>

          <h1 className="mt-2 text-3xl font-semibold tracking-tight text-[#29251F]">
            Analytics
          </h1>

          <p className="mt-2 text-[#81796F]">
            Understand your partnership performance through data.
          </p>
        </div>

        <button
          onClick={() => void refresh()}
          disabled={loading}
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#F0EAE2] bg-white px-4 py-2.5 text-sm font-medium text-[#29251F] transition hover:bg-[#FFF8F2] disabled:opacity-50"
        >
          <RefreshCw
            size={16}
            className={loading ? "animate-spin" : ""}
          />
          Refresh data
        </button>
      </div>

      {error && (
        <div className="rounded-xl border border-red-100 bg-red-50 p-4 text-sm text-red-700">
          Refresh failed: {error}. Showing previously loaded data.
        </div>
      )}

      <AnalyticsStatGrid
        overview={analytics.overview}
        followUps={analytics.follow_ups}
      />

      <section className="space-y-4">
        <div className="flex items-center gap-2">
          <BarChart3 size={20} className="text-[#D96827]" />
          <h2 className="text-lg font-semibold text-[#29251F]">
            Collaboration performance
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
          <CollaborationsStatusChart
            data={analytics.collaborations.by_status}
          />

          <CollaborationsDepartmentChart
            data={analytics.collaborations.by_department}
          />
        </div>
      </section>

      <section className="space-y-4">
        <div className="flex items-center gap-2">
          <BarChart3 size={20} className="text-[#D96827]" />
          <h2 className="text-lg font-semibold text-[#29251F]">
            Interaction performance
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
          <MonthlyInteractionsChart
            data={analytics.interactions.monthly}
          />

          <MemberActivityChart
            data={analytics.member_activity.members}
          />
        </div>
      </section>

      <FollowUpsOverview data={analytics.follow_ups} />
    </div>
  );
}
