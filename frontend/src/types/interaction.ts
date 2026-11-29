
export type InteractionType =
  | "email"
  | "phone_call"
  | "meeting"
  | "linkedin"
  | "event"
  | "other";

export interface InteractionUser {
  id: number;
  full_name: string;
}

export interface InteractionContact {
  id: number;
  full_name: string;
  job_title: string | null;
  email: string | null;
}

export interface InteractionPartner {
  id: number;
  name: string;
}

export interface Interaction {
  id: number;
  partner_id: number;
  partner: InteractionPartner | null;

  partner_contact_id: number | null;
  contact: InteractionContact | null;

  department_id: number;

  performed_by_user_id: number | null;
  performed_by: InteractionUser | null;

  created_by_user_id: number | null;
  created_by: InteractionUser | null;
  actor_name_snapshot: string | null;

  interaction_type: InteractionType;
  subject: string;
  notes: string | null;

  interaction_date: string;
  next_follow_up: string | null;
  outcome: string | null;
  created_at: string;
}

export interface CreateInteractionInput {
  partner_contact_id?: number | null;
  department_id: number;
  performed_by_user_id: number;
  created_by_user_id?: number | null;
  interaction_type: InteractionType;
  subject: string;
  notes?: string;
  interaction_date?: string;
  next_follow_up?: string | null;
  outcome?: string;
}

export interface InteractionUserOption {
  id: number;
  full_name: string;
  email: string;
  department_id: number;
  role: string;
}

export interface InteractionDepartmentOption {
  id: number;
  name: string;
}
