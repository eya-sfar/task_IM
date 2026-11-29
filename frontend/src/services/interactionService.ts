
import api from "./api";

import type {
  Interaction,
  CreateInteractionInput,
  InteractionUserOption,
  InteractionDepartmentOption,
} from "../types/interaction";

export const interactionService = {

  // Get all interactions for one partner
  async getInteractions(partnerId: number): Promise<Interaction[]> {
    const response = await api.get<Interaction[]>(
      `/partners/${partnerId}/interactions`
    );

    return response.data;
  },

  // Create a new interaction
  async createInteraction(
    partnerId: number,
    data: CreateInteractionInput
  ): Promise<Interaction> {
    const response = await api.post<Interaction>(
      `/partners/${partnerId}/interactions`,
      data
    );

    return response.data;
  },

  // Update an existing interaction
  async updateInteraction(
    interactionId: number,
    data: Partial<CreateInteractionInput>
  ): Promise<Interaction> {
    const response = await api.put<Interaction>(
      `/interactions/${interactionId}`,
      data
    );

    return response.data;
  },

  // Get active AIESEC members
  async getUsers(): Promise<InteractionUserOption[]> {
    const response = await api.get<InteractionUserOption[]>("/users");

    return response.data;
  },

  // delete interaction
  async deleteInteraction(interactionId: number): Promise<void> {
  await api.delete(`/interactions/${interactionId}`);
    },

  // Get active departments
  async getDepartments(): Promise<InteractionDepartmentOption[]> {
    const response = await api.get<InteractionDepartmentOption[]>(
      "/departments"
    );

    return response.data;
  },
};
