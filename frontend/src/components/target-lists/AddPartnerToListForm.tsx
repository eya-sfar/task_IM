
import { useState } from "react";
import { X, Building2, Plus } from "lucide-react";

import type { Partner } from "../../types/partner";

interface AddPartnerToListFormProps {
  partners: Partner[];
  existingPartnerIds: number[];
  onClose: () => void;
  onSubmit: (data: {
    partner_id: number;
    priority: "low" | "medium" | "high";
    notes: string;
  }) => Promise<void>;
}

export default function AddPartnerToListForm({
  partners,
  existingPartnerIds,
  onClose,
  onSubmit,
}: AddPartnerToListFormProps) {
  const [partnerId, setPartnerId] = useState("");
  const [priority, setPriority] = useState<"low" | "medium" | "high">("medium");
  const [notes, setNotes] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const availablePartners = partners.filter(
    (partner) =>
      !existingPartnerIds.includes(partner.id) 
  );

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!partnerId) {
      setError("Please select a partner.");
      return;
    }

    try {
      setSaving(true);
      setError(null);

      await onSubmit({
        partner_id: Number(partnerId),
        priority,
        notes: notes.trim(),
      });

      onClose();
    } catch (err) {
      console.error("Error adding partner:", err);
      setError("Unable to add this partner. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="w-full max-w-lg rounded-2xl bg-white shadow-xl">

        <div className="flex items-center justify-between border-b border-[#F0E9DF] px-6 py-5">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-[#FFF2E8] p-2">
              <Building2 size={20} className="text-[#D96827]" />
            </div>

            <div>
              <h2 className="font-semibold text-[#29251F]">
                Add partner
              </h2>
              <p className="text-sm text-stone-500">
                Add an existing partner to this prospecting list.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-2 text-stone-400 hover:bg-stone-100"
          >
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5 p-6">

          <div>
            <label className="mb-2 block text-sm font-medium text-[#29251F]">
              Partner *
            </label>

            <select
              value={partnerId}
              onChange={(event) => setPartnerId(event.target.value)}
              required
              className="w-full rounded-xl border border-[#EDE5DA] bg-white px-4 py-3 text-sm outline-none focus:border-[#F07832]"
            >
              <option value="">Select a partner</option>

              {availablePartners.map((partner) => (
                <option key={partner.id} value={partner.id}>
                  {partner.name}
                </option>
              ))}
            </select>

            {availablePartners.length === 0 && (
              <p className="mt-2 text-xs text-stone-500">
                All available partners are already in this list.
              </p>
            )}
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-[#29251F]">
              Prospecting priority
            </label>

            <select
              value={priority}
              onChange={(event) =>
                setPriority(event.target.value as "low" | "medium" | "high")
              }
              className="w-full rounded-xl border border-[#EDE5DA] bg-white px-4 py-3 text-sm outline-none focus:border-[#F07832]"
            >
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
            </select>
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-[#29251F]">
              Notes
            </label>

            <textarea
              value={notes}
              onChange={(event) => setNotes(event.target.value)}
              rows={3}
              placeholder="Why is this partner relevant to this campaign?"
              className="w-full resize-none rounded-xl border border-[#EDE5DA] px-4 py-3 text-sm outline-none focus:border-[#F07832]"
            />
          </div>

          {error && (
            <p className="rounded-xl bg-red-50 p-3 text-sm text-red-600">
              {error}
            </p>
          )}

          <div className="flex justify-end gap-3 border-t border-[#F0E9DF] pt-5">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-[#EDE5DA] px-4 py-2.5 text-sm font-medium text-stone-600 hover:bg-stone-50"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={saving || !partnerId || availablePartners.length === 0}
              className="inline-flex items-center gap-2 rounded-xl bg-[#F07832] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#D96827] disabled:opacity-50"
            >
              <Plus size={16} />
              {saving ? "Adding..." : "Add partner"}
            </button>
          </div>

        </form>
      </div>
    </div>
  );
}
