
import { useCallback, useEffect, useState } from "react";
import { contactService } from "../services/contactService";
import type { Contact } from "../types/contact";

export function useContacts(partnerId: number) {
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadContacts = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const result = await contactService.getContacts(partnerId);

      setContacts(result);
    } catch (err) {
      console.error("Error loading contacts:", err);
      setError("Unable to load contacts.");
      setContacts([]);
    } finally {
      setLoading(false);
    }
  }, [partnerId]);

  useEffect(() => {
    loadContacts();
  }, [loadContacts]);

  return {
    contacts,
    loading,
    error,
    loadContacts,
  };
}
