
import { useCallback, useEffect, useState } from "react";

import { collaborationService } from "../services/collaborationService";

import type {
  Collaboration,
  CreateCollaborationInput,
  CollaborationStatus,
} from "../types/collaboration";

export function useCollaborations(partnerId?: number) {
  const [collaborations, setCollaborations] = useState<Collaboration[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadCollaborations = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
        const data = partnerId
        ? await collaborationService.getPartnerCollaborations(partnerId)
        : await collaborationService.getAllCollaborations();

        setCollaborations(data);
    



      setCollaborations(data);
    } catch {
      setError("Unable to load collaborations.");
    } finally {
      setLoading(false);
    }
  }, [partnerId]);

  useEffect(() => {
    loadCollaborations();
  }, [loadCollaborations]);

  const createCollaboration = async (
    data: CreateCollaborationInput
  ) => {
    if (!partnerId) return;

    const newCollaboration =
      await collaborationService.createCollaboration(partnerId, data);

    await loadCollaborations();

    return newCollaboration;
  };

  const updateCollaboration = async (
    id: number,
    data: Partial<CreateCollaborationInput>
  ) => {
    const updated =
      await collaborationService.updateCollaboration(id, data);

    await loadCollaborations();

    return updated;
  };

  const updateStatus = async (
    id: number,
    status: CollaborationStatus
  ) => {
    const updated =
      await collaborationService.updateStatus(id, status);

    await loadCollaborations();

    return updated;
  };

  return {
    collaborations,
    loading,
    error,
    loadCollaborations,
    createCollaboration,
    updateCollaboration,
    updateStatus,
  };
}
