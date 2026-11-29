export type PartnerType = "company" | "organization" | "individual";

export type PartnerStatus = "prospect" | "active" | "inactive";

export interface Partner {
  id: number;
  name: string;
  legal_name: string | null;
  partner_type: PartnerType;
  industry: string | null;
  email: string | null;
  phone: string | null;
  website: string | null;
  address: string | null;
  city: string | null;
  country: string | null;
  description: string | null;
  status: PartnerStatus;
  created_at: string;
  updated_at: string;
}

export interface PartnerPagination {
  page: number;
  pages: number;
  per_page: number;
  total: number;
}

export interface PartnersResponse {
  items: Partner[];
  pagination: PartnerPagination;
}

export interface CreatePartnerInput {
  name: string;
  partner_type: PartnerType;
  industry?: string;
  email?: string;
  phone?: string;
  website?: string;
  address?: string;
  city?: string;
  country?: string;
  description?: string;
  status: PartnerStatus;
}