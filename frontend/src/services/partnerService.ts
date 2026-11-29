import api from "./api";
import type {
  Partner,
  PartnersResponse,
  CreatePartnerInput,
} from "../types/partner";

export const partnerService = {
  async getPartners(page = 1, search = ""): Promise<PartnersResponse> {
    const response = await api.get<PartnersResponse>("/partners", {
      params: { page, search },
    });

    return response.data;
  },

  async getPartner(id: number): Promise<Partner> {
    const response = await api.get<Partner>(`/partners/${id}`);
    return response.data;
  },

  async createPartner(data: CreatePartnerInput): Promise<void> {
    await api.post("/partners", data);
  },

  async updatePartner(
    id: number,
    data: Partial<CreatePartnerInput>
  ): Promise<void> {
    await api.put(`/partners/${id}`, data);
  },

  async archivePartner(id: number): Promise<void> {
    await api.delete(`/partners/${id}`);
  },
};