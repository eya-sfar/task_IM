
import api from "./api";

import type {
  TargetList,
  TargetListItem,
  TargetListResponse,
  TargetListsResponse,
  TargetListItemsResponse,
  CreateTargetListInput,
  AddTargetListItemInput,
  UpdateTargetListItemInput,
  TargetListStatus,
} from "../types/targetList";

export const targetListService = {
  // Get all target lists for one department
  async getDepartmentTargetLists(
    departmentId: number
  ): Promise<TargetList[]> {
    const response = await api.get<TargetListsResponse>(
      `/departments/${departmentId}/target-lists`
    );

    return response.data.target_lists;
  },

  // Get one target list
  async getTargetList(targetListId: number): Promise<TargetList> {
    const response = await api.get<TargetListResponse>(
      `/target-lists/${targetListId}`
    );

    return response.data.target_list;
  },

  // Create a target list
  async createTargetList(
    departmentId: number,
    data: CreateTargetListInput
  ): Promise<TargetList> {
    const response = await api.post<TargetListResponse>(
      `/departments/${departmentId}/target-lists`,
      data
    );

    return response.data.target_list;
  },

  // Update target list information
  async updateTargetList(
    targetListId: number,
    data: Partial<CreateTargetListInput>
  ): Promise<TargetList> {
    const response = await api.put<TargetListResponse>(
      `/target-lists/${targetListId}`,
      data
    );

    return response.data.target_list;
  },

  // Update target list status
  async updateStatus(
    targetListId: number,
    status: TargetListStatus
  ): Promise<TargetList> {
    const response = await api.patch<TargetListResponse>(
      `/target-lists/${targetListId}/status`,
      { status }
    );

    return response.data.target_list;
  },

  // Get partners inside a target list
  async getTargetListItems(
    targetListId: number
  ): Promise<TargetListItem[]> {
    const response = await api.get<TargetListItemsResponse>(
      `/target-lists/${targetListId}/items`
    );

    return response.data.items;
  },

  // Add a partner to a target list
  async addPartner(
    targetListId: number,
    data: AddTargetListItemInput
  ): Promise<TargetListItem> {
    const response = await api.post<{ item: TargetListItem }>(
      `/target-lists/${targetListId}/items`,
      data
    );

    return response.data.item;
  },

  // Update a partner's prospecting status, priority or notes
  async updateItem(
    itemId: number,
    data: UpdateTargetListItemInput
  ): Promise<TargetListItem> {
    const response = await api.patch<{ item: TargetListItem }>(
      `/target-list-items/${itemId}`,
      data
    );

    return response.data.item;
  },

  // Remove a partner from a target list (does not delete the partner)
  async removePartner(
    targetListId: number,
    partnerId: number
  ): Promise<void> {
    await api.delete(
      `/target-lists/${targetListId}/items/${partnerId}`
    );
  },
};
