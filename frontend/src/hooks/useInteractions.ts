
import { useCallback, useEffect, useState } from "react";

import { interactionService } from "../services/interactionService";

import type { Interaction } from "../types/interaction";

export function useInteractions(partnerId: number) {
  const [interactions, setInteractions] = useState<Interaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadInteractions = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const result = await interactionService.getInteractions(partnerId);

      setInteractions(result);
    } catch (err) {
      console.error("Error loading interactions:", err);
      setError("Unable to load interactions.");
    } finally {
      setLoading(false);
    }
  }, [partnerId]);

  useEffect(() => {
    loadInteractions();
  }, [loadInteractions]);

  return {
    interactions,
    loading,
    error,
    loadInteractions,
  };
}
