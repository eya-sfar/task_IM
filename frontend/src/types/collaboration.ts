
export type CollaborationStatus =
  | "proposed"
  | "negotiating"
  | "active"
  | "completed"
  | "rejected"
  | "cancelled";

export type CollaborationType =
  | "sponsorship"
  | "strategic_partnership"
  | "event_partnership"
  | "in_kind"
  | "media_partnership"
  | "other";

export interface Collaboration {
  id: number;
  partner_id: number;
  department_id: number;
  created_by_user_id: number | null;
  creator_name_snapshot: string | null;
  title: string;
  collaboration_type: CollaborationType | null;
  status: CollaborationStatus;
  start_date: string | null;
  end_date: string | null;
  description: string | null;
  created_at: string;
  updated_at: string;
}

export interface CreateCollaborationInput {
  department_id: number;
  title: string;
  collaboration_type?: CollaborationType | null;
  status?: CollaborationStatus;
  start_date?: string | null;
  end_date?: string | null;
  description?: string | null;
}

export interface CollaborationListResponse {
  status: string;
  count: number;
  collaborations: Collaboration[];
}

export interface SingleCollaborationResponse {
  status: string;
  collaboration: Collaboration;
}
