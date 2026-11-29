
import api from "./api";

import type {
  Collaboration,
  CollaborationListResponse,
  SingleCollaborationResponse,
  CreateCollaborationInput,
  CollaborationStatus,
} from "../types/collaboration";

export const collaborationService = {
  // Get all collaborations for one partner
  async getPartnerCollaborations(
    partnerId: number
  ): Promise<Collaboration[]> {
    const response = await api.get<CollaborationListResponse>(
      `/partners/${partnerId}/collaborations`
    );

    return response.data.collaborations;
  },

  // Get one collaboration
  async getCollaboration(
    collaborationId: number
  ): Promise<Collaboration> {
    const response = await api.get<SingleCollaborationResponse>(
      `/collaborations/${collaborationId}`
    );

    return response.data.collaboration;
  },

  // Create a collaboration
  async createCollaboration(
    partnerId: number,
    data: CreateCollaborationInput
  ): Promise<Collaboration> {
    const response = await api.post<SingleCollaborationResponse>(
      `/partners/${partnerId}/collaborations`,
      data
    );

    return response.data.collaboration;
  },

  // Update collaboration information
  async updateCollaboration(
    collaborationId: number,
    data: Partial<CreateCollaborationInput>
  ): Promise<Collaboration> {
    const response = await api.put<SingleCollaborationResponse>(
      `/collaborations/${collaborationId}`,
      data
    );

    return response.data.collaboration;
  },

  // Update collaboration status
  async updateStatus(
    collaborationId: number,
    status: CollaborationStatus
  ): Promise<Collaboration> {
    const response = await api.patch<SingleCollaborationResponse>(
      `/collaborations/${collaborationId}/status`,
      { status }
    );

    return response.data.collaboration;
  },
  async getAllCollaborations(): Promise<Collaboration[]> {
  const response = await api.get<CollaborationListResponse>(
    "/collaborations"
  );

  return response.data.collaborations;
},
};
