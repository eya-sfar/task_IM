
import { useState } from "react";
import type { FormEvent } from "react";
import { X } from "lucide-react";

import { contactService } from "../../services/contactService";
import type {
  CreateContactInput,
  RelationshipType,
} from "../../types/contact";

interface ContactFormProps {
  partnerId: number;
  onClose: () => void;
  onSaved: () => void;
}

export default function ContactForm({
  partnerId,
  onClose,
  onSaved,
}: ContactFormProps) {
  const [formData, setFormData] = useState<CreateContactInput>({
    full_name: "",
    job_title: "",
    email: "",
    phone: "",
    linkedin_url: "",
    relationship_type: "employee",
    is_primary: false,
    notes: "",
  });

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function handleChange(
    field: keyof CreateContactInput,
    value: string | boolean
  ) {
    setFormData((previous) => ({
      ...previous,
      [field]: value,
    }));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!formData.full_name.trim()) {
      setError("Contact name is required.");
      return;
    }

    try {
      setSaving(true);
      setError(null);

      const payload: CreateContactInput = {
        ...formData,
        full_name: formData.full_name.trim(),
        job_title: formData.job_title?.trim() || undefined,
        email: formData.email?.trim() || undefined,
        phone: formData.phone?.trim() || undefined,
        linkedin_url: formData.linkedin_url?.trim() || undefined,
        notes: formData.notes?.trim() || undefined,
      };

      await contactService.createContact(partnerId, payload);

      onSaved();
      onClose();
    } catch (err) {
      console.error("Error creating contact:", err);
      setError("Unable to create this contact. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl bg-[#FFFDF9] shadow-xl">

        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#EAE3D9] p-6">
          <div>
            <h2 className="text-xl font-semibold text-[#29251F]">
              Add a contact
            </h2>
            <p className="mt-1 text-sm text-[#81796F]">
              Add someone connected to this partner.
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-2 text-[#81796F] hover:bg-[#F2ECE3]"
          >
            <X size={20} />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-5 p-6">

          <div>
            <label className="mb-2 block text-sm font-medium text-[#29251F]">
              Full name *
            </label>
            <input
              required
              value={formData.full_name}
              onChange={(e) => handleChange("full_name", e.target.value)}
              placeholder="e.g. Sarah Ben Ali"
              className="w-full rounded-xl border border-[#EAE3D9] bg-white px-4 py-3 text-sm outline-none focus:border-[#F07832]"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-[#29251F]">
              Job title
            </label>
            <input
              value={formData.job_title || ""}
              onChange={(e) => handleChange("job_title", e.target.value)}
              placeholder="e.g. Marketing Manager"
              className="w-full rounded-xl border border-[#EAE3D9] bg-white px-4 py-3 text-sm outline-none focus:border-[#F07832]"
            />
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label className="mb-2 block text-sm font-medium text-[#29251F]">
                Email
              </label>
              <input
                type="email"
                value={formData.email || ""}
                onChange={(e) => handleChange("email", e.target.value)}
                placeholder="name@example.com"
                className="w-full rounded-xl border border-[#EAE3D9] bg-white px-4 py-3 text-sm outline-none focus:border-[#F07832]"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-[#29251F]">
                Phone
              </label>
              <input
                value={formData.phone || ""}
                onChange={(e) => handleChange("phone", e.target.value)}
                placeholder="+216 ..."
                className="w-full rounded-xl border border-[#EAE3D9] bg-white px-4 py-3 text-sm outline-none focus:border-[#F07832]"
              />
            </div>
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-[#29251F]">
              LinkedIn URL
            </label>
            <input
              type="url"
              value={formData.linkedin_url || ""}
              onChange={(e) => handleChange("linkedin_url", e.target.value)}
              placeholder="https://linkedin.com/in/..."
              className="w-full rounded-xl border border-[#EAE3D9] bg-white px-4 py-3 text-sm outline-none focus:border-[#F07832]"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-[#29251F]">
              Relationship with partner
            </label>
            <select
              value={formData.relationship_type}
              onChange={(e) =>
                handleChange(
                  "relationship_type",
                  e.target.value as RelationshipType
                )
              }
              className="w-full rounded-xl border border-[#EAE3D9] bg-white px-4 py-3 text-sm outline-none focus:border-[#F07832]"
            >
              <option value="employee">Employee</option>
              <option value="manager">Manager</option>
              <option value="external">External contact</option>
              <option value="other">Other</option>
            </select>
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-[#29251F]">
              Notes
            </label>
            <textarea
              rows={3}
              value={formData.notes || ""}
              onChange={(e) => handleChange("notes", e.target.value)}
              placeholder="Additional information about this contact..."
              className="w-full resize-none rounded-xl border border-[#EAE3D9] bg-white px-4 py-3 text-sm outline-none focus:border-[#F07832]"
            />
          </div>

          <label className="flex items-center gap-3 text-sm text-[#29251F]">
            <input
              type="checkbox"
              checked={formData.is_primary}
              onChange={(e) => handleChange("is_primary", e.target.checked)}
              className="h-4 w-4 accent-[#F07832]"
            />
            Set as primary contact
          </label>

          {error && (
            <p className="rounded-lg bg-red-50 p-3 text-sm text-red-600">
              {error}
            </p>
          )}

          {/* Actions */}
          <div className="flex justify-end gap-3 border-t border-[#EAE3D9] pt-5">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-[#EAE3D9] px-5 py-3 text-sm font-medium text-[#81796F] hover:bg-[#F2ECE3]"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={saving}
              className="rounded-xl bg-[#F07832] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#D96827] disabled:opacity-50"
            >
              {saving ? "Saving..." : "Save contact"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
