
import { useCallback, useEffect, useState } from "react";

import { targetListService } from "../services/targetListService";

import type {
  TargetList,
  TargetListItem,
  CreateTargetListInput,
  AddTargetListItemInput,
  UpdateTargetListItemInput,
  TargetListStatus,
} from "../types/targetList";

export function useTargetLists(departmentId: number | null) {
  const [targetLists, setTargetLists] = useState<TargetList[]>([]);
  const [selectedList, setSelectedList] = useState<TargetList | null>(null);
  const [items, setItems] = useState<TargetListItem[]>([]);

  const [loading, setLoading] = useState(false);
  const [itemsLoading, setItemsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchTargetLists = useCallback(async () => {
    if (departmentId === null) {
      setTargetLists([]);
      return;
    }

    try {
      setLoading(true);
      setError(null);

      const data =
        await targetListService.getDepartmentTargetLists(departmentId);

      setTargetLists(data);
    } catch (err) {
      console.error("Error fetching target lists:", err);
      setError("Impossible de charger les listes de prospection.");
    } finally {
      setLoading(false);
    }
  }, [departmentId]);

  const fetchItems = useCallback(async (targetListId: number) => {
    try {
      setItemsLoading(true);
      setError(null);

      const data =
        await targetListService.getTargetListItems(targetListId);

      setItems(data);
    } catch (err) {
      console.error("Error fetching target list items:", err);
      setError("Impossible de charger les partenaires de cette liste.");
    } finally {
      setItemsLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchTargetLists();
  }, [fetchTargetLists]);

  const selectList = useCallback(async (list: TargetList) => {
    setSelectedList(list);
    setItems([]);
    await fetchItems(list.id);
  }, [fetchItems]);
    const refreshTargetList = useCallback(async (targetListId: number) => {
    try {
        const updated = await targetListService.getTargetList(targetListId);

        // Update the directory
        setTargetLists((current) =>
        current.map((list) =>
            list.id === targetListId ? updated : list
        )
        );

        // Update the currently selected list
        setSelectedList((current) =>
        current?.id === targetListId ? updated : current
        );
    } catch (err) {
        console.error("Error refreshing target list:", err);
        setError("Impossible d'actualiser la liste de prospection.");
    }
    }, []);

  const createList = async (data: CreateTargetListInput) => {
    if (departmentId === null) {
      throw new Error("Aucun département sélectionné.");
    }

    const created = await targetListService.createTargetList(
      departmentId,
      data
    );

    await fetchTargetLists();
    setSelectedList(created);
    setItems([]);

    return created;
  };

  const updateListStatus = async (
    targetListId: number,
    status: TargetListStatus
  ) => {
    const updated = await targetListService.updateStatus(
      targetListId,
      status
    );

    setTargetLists((current) =>
      current.map((list) =>
        list.id === targetListId ? updated : list
      )
    );

    setSelectedList((current) =>
      current?.id === targetListId ? updated : current
    );

    return updated;
  };

  const addPartner = async (data: AddTargetListItemInput) => {
    if (!selectedList) {
      throw new Error("Aucune liste sélectionnée.");
    }

    const createdItem = await targetListService.addPartner(
      selectedList.id,
      data
    );

    setItems((current) => [...current, createdItem]);

    return createdItem;
  };

  const updateItem = async (
    itemId: number,
    data: UpdateTargetListItemInput
  ) => {
    const updated = await targetListService.updateItem(itemId, data);

    setItems((current) =>
      current.map((item) =>
        item.id === itemId ? updated : item
      )
    );

    return updated;
  };

  const removePartner = async (partnerId: number) => {
    if (!selectedList) {
      throw new Error("Aucune liste sélectionnée.");
    }

    await targetListService.removePartner(
      selectedList.id,
      partnerId
    );

    setItems((current) =>
      current.filter((item) => item.partner_id !== partnerId)
    );
  };
  const clearSelection = useCallback(() => {
  setSelectedList(null);
  setItems([]);
  setError(null);
    }, []);

  return {
    targetLists,
    selectedList,
    items,
    loading,
    itemsLoading,
    error,
    fetchTargetLists,
    fetchItems,
    selectList,
    clearSelection,
    createList,
    refreshTargetList,
    updateListStatus,
    addPartner,
    updateItem,
    removePartner,
  };
}
