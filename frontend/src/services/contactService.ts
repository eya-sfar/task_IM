
import api from "./api";
import type {
  Contact,
  ContactsResponse,
  CreateContactInput,
} from "../types/contact";

export const contactService = {
  async getContacts(partnerId: number): Promise<ContactsResponse> {
    const response = await api.get<ContactsResponse>(
      `/partners/${partnerId}/contacts`
    );

    return response.data;
  },

  async createContact(
    partnerId: number,
    data: CreateContactInput
  ): Promise<void> {
    await api.post(`/partners/${partnerId}/contacts`, data);
  },

  async updateContact(
    contactId: number,
    data: Partial<CreateContactInput>
  ): Promise<void> {
    await api.put(`/contacts/${contactId}`, data);
  },

  async deleteContact(
    partnerId: number,
    contactId: number
  ): Promise<void> {
    await api.delete(
      `/partners/${partnerId}/contacts/${contactId}`
    );
  },
};
