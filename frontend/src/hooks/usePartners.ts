import { useCallback, useEffect, useState } from "react";
import { partnerService } from "../services/partnerService";
import type { Partner, PartnerPagination } from "../types/partner";

export function usePartners() {
  const [partners, setPartners] = useState<Partner[]>([]);
  const [pagination, setPagination] = useState<PartnerPagination | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadPartners = useCallback(async (search = "", page = 1) => {
    try {
      setLoading(true);
      setError(null);

      const result = await partnerService.getPartners(page, search);
      console.log("API RESULT:", result);
      console.log("PARTNER ITEMS:", result.items);

      setPartners(result.items);
      setPagination(result.pagination);
    } catch (err) {
      console.error("Error loading partners:", err);
      setError("Unable to load partners. Check that the backend is running.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadPartners();
  }, [loadPartners]);

  return {
    partners,
    pagination,
    loading,
    error,
    loadPartners,
  };
}