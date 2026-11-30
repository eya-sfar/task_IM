
export interface AnalyticsCountItem {
  name: string;
  count: number;
}

export interface MonthlyInteraction {
  month: string;
  count: number;
}

export interface MemberActivity {
  user_id: number;
  name: string;
  count: number;
}

export interface AnalyticsOverview {
  total_partners: number;
  total_collaborations: number;
  active_collaborations: number;
  total_interactions: number;
}

export interface AnalyticsCollaborations {
  by_department: AnalyticsCountItem[];
  by_status: AnalyticsCountItem[];
  by_type: AnalyticsCountItem[];
}

export interface AnalyticsPartners {
  by_industry: AnalyticsCountItem[];
  by_status: AnalyticsCountItem[];
  by_type: AnalyticsCountItem[];
}

export interface AnalyticsInteractions {
  by_department: AnalyticsCountItem[];
  by_type: AnalyticsCountItem[];
  monthly: MonthlyInteraction[];
}

export interface AnalyticsFollowUps {
  overdue: number;
  today: number;
  upcoming_7_days: number;
}

export interface AnalyticsMemberActivity {
  members: MemberActivity[];
  unattributed: number;
}

export interface AnalyticsResponse {
  status: "success";
  overview: AnalyticsOverview;
  partners: AnalyticsPartners;
  collaborations: AnalyticsCollaborations;
  interactions: AnalyticsInteractions;
  follow_ups: AnalyticsFollowUps;
  member_activity: AnalyticsMemberActivity;
}
