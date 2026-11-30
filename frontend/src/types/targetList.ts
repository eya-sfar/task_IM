
export type TargetListStatus = "active" | "completed" | "archived";

export type TargetListItemStatus =
  | "not_contacted"
  | "contacted"
  | "interested"
  | "not_interested"
  | "converted";

export type TargetListPriority = "low" | "medium" | "high";

export interface TargetList {
  id: number;
  department_id: number;
  created_by_user_id: number | null;
  name: string;
  objective: string | null;
  status: TargetListStatus;
  created_at: string;
  updated_at: string;
}

export interface TargetListItem {
  id: number;
  target_list_id: number;
  partner_id: number;
  partner_name: string;
  partner_status: string;
  status: TargetListItemStatus;
  priority: TargetListPriority;
  notes: string | null;
  added_at: string;
}

export interface CreateTargetListInput {
  name: string;
  objective?: string;
  created_by_user_id?: number | null;
}

export interface AddTargetListItemInput {
  partner_id: number;
  status?: TargetListItemStatus;
  priority?: TargetListPriority;
  notes?: string;
}

export interface UpdateTargetListItemInput {
  status?: TargetListItemStatus;
  priority?: TargetListPriority;
  notes?: string;
}

export interface TargetListResponse {
  target_list: TargetList;
}

export interface TargetListsResponse {
  target_lists: TargetList[];
}

export interface TargetListItemsResponse {
  items: TargetListItem[];
}