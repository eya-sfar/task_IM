
export type RelationshipType =
  | "employee"
  | "manager"
  | "external"
  | "other";

export interface Contact {
  id: number;
  partner_contact_id: number;
  full_name: string;
  job_title: string | null;
  email: string | null;
  phone: string | null;
  linkedin_url: string | null;
  relationship_type: RelationshipType;
  is_primary: boolean;
  notes: string | null;
}

export type ContactsResponse = Contact[];
export interface CreateContactInput {
  full_name: string;
  job_title?: string;
  email?: string;
  phone?: string;
  linkedin_url?: string;
  relationship_type: RelationshipType;
  is_primary: boolean;
  notes?: string;
}
