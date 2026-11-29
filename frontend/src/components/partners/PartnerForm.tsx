
import { useState } from "react";
import type { FormEvent } from "react";
import { X } from "lucide-react";

import { partnerService } from "../../services/partnerService";
import type {
  CreatePartnerInput,
  Partner,
} from "../../types/partner";

interface PartnerFormProps {
  partner?: Partner | null;
  onClose: () => void;
  onSaved: () => void;
}

const initialForm: CreatePartnerInput = {
  name: "",
  partner_type: "company",
  industry: "",
  email: "",
  phone: "",
  website: "",
  address: "",
  city: "",
  country: "",
  description: "",
  status: "prospect",
};

export default function PartnerForm({
  partner = null,
  onClose,
  onSaved,
}: PartnerFormProps) {
  const [form, setForm] = useState<CreatePartnerInput>(() =>
    partner
      ? {
          name: partner.name,
          partner_type: partner.partner_type,
          industry: partner.industry ?? "",
          email: partner.email ?? "",
          phone: partner.phone ?? "",
          website: partner.website ?? "",
          address: partner.address ?? "",
          city: partner.city ?? "",
          country: partner.country ?? "",
          description: partner.description ?? "",
          status: partner.status,
        }
      : initialForm
  );

  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState("");

  function handleChange(
    field: keyof CreatePartnerInput,
    value: string
  ) {
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!form.name.trim()) {
      setFormError("Partner name is required.");
      return;
    }

    try {
      setSaving(true);
      setFormError("");

      const payload: CreatePartnerInput = {
        ...form,
        name: form.name.trim(),
        industry: form.industry?.trim() || undefined,
        email: form.email?.trim() || undefined,
        phone: form.phone?.trim() || undefined,
        website: form.website?.trim() || undefined,
        address: form.address?.trim() || undefined,
        city: form.city?.trim() || undefined,
        country: form.country?.trim() || undefined,
        description: form.description?.trim() || undefined,
      };

      if (partner) {
        await partnerService.updatePartner(partner.id, payload);
      } else {
        await partnerService.createPartner(payload);
      }

      onSaved();
      onClose();
    } catch (err: any) {
      console.error("Partner save failed:", err);

      setFormError(
        err.response?.data?.message ||
          "Unable to save partner. Please check the information."
      );
    } finally {
      setSaving(false);
    }
  }

  const inputClass =
    "w-full rounded-lg border border-[#EAE3D9] bg-white px-4 py-3 text-sm outline-none focus:border-[#F07832]";

  const labelClass =
    "mb-2 block text-sm font-medium text-[#655D53]";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#29251F]/40 p-4">
      <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-[#FFFDF9] shadow-xl">
        <div className="flex items-center justify-between border-b border-[#EAE3D9] px-6 py-5">
          <div>
            <h2 className="text-xl font-semibold text-[#29251F]">
              {partner ? "Edit partner" : "Add a new partner"}
            </h2>
            <p className="mt-1 text-sm text-[#81796F]">
              {partner
                ? "Update this partner's information."
                : "Introduce a new organization to your network."}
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

        <form onSubmit={handleSubmit} className="space-y-6 p-6">
          {/* Basic information */}
          <section className="space-y-4">
            <h3 className="font-semibold text-[#D96827]">
              Basic information
            </h3>

            <div>
              <label className={labelClass}>Partner name *</label>
              <input
                required
                value={form.name}
                onChange={(e) => handleChange("name", e.target.value)}
                placeholder="Enter organization name"
                className={inputClass}
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className={labelClass}>Partner type *</label>
                <select
                  value={form.partner_type}
                  onChange={(e) =>
                    handleChange("partner_type", e.target.value)
                  }
                  className={inputClass}
                >
                  <option value="company">Company</option>
                  <option value="organization">Organization</option>
                  <option value="individual">Individual</option>
                </select>
              </div>

              <div>
                <label className={labelClass}>Industry</label>
                <input
                  value={form.industry ?? ""}
                  onChange={(e) => handleChange("industry", e.target.value)}
                  placeholder="Technology, Education..."
                  className={inputClass}
                />
              </div>
            </div>
          </section>

          <div className="border-t border-[#EAE3D9]" />

          {/* Contact information */}
          <section className="space-y-4">
            <h3 className="font-semibold text-[#D96827]">
              Contact information
            </h3>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className={labelClass}>Email</label>
                <input
                  type="email"
                  value={form.email ?? ""}
                  onChange={(e) => handleChange("email", e.target.value)}
                  placeholder="contact@example.com"
                  className={inputClass}
                />
              </div>

              <div>
                <label className={labelClass}>Phone</label>
                <input
                  value={form.phone ?? ""}
                  onChange={(e) => handleChange("phone", e.target.value)}
                  placeholder="Phone number"
                  className={inputClass}
                />
              </div>
            </div>

            <div>
              <label className={labelClass}>Website</label>
              <input
                type="url"
                value={form.website ?? ""}
                onChange={(e) => handleChange("website", e.target.value)}
                placeholder="https://example.com"
                className={inputClass}
              />
            </div>
          </section>

          <div className="border-t border-[#EAE3D9]" />

          {/* Location */}
          <section className="space-y-4">
            <h3 className="font-semibold text-[#D96827]">Location</h3>

            <div>
              <label className={labelClass}>Address</label>
              <input
                value={form.address ?? ""}
                onChange={(e) => handleChange("address", e.target.value)}
                placeholder="Street and number"
                className={inputClass}
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <input
                value={form.city ?? ""}
                onChange={(e) => handleChange("city", e.target.value)}
                placeholder="City"
                className={inputClass}
              />

              <input
                value={form.country ?? ""}
                onChange={(e) => handleChange("country", e.target.value)}
                placeholder="Country"
                className={inputClass}
              />
            </div>
          </section>

          <div className="border-t border-[#EAE3D9]" />

          {/* Additional information */}
          <section className="space-y-4">
            <h3 className="font-semibold text-[#D96827]">
              Additional information
            </h3>

            <div>
              <label className={labelClass}>Status</label>
              <select
                value={form.status}
                onChange={(e) => handleChange("status", e.target.value)}
                className={inputClass}
              >
                <option value="prospect">Prospect</option>
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
              </select>
            </div>

            <div>
              <label className={labelClass}>Description</label>
              <textarea
                rows={3}
                value={form.description ?? ""}
                onChange={(e) => handleChange("description", e.target.value)}
                placeholder="Tell us about this partner..."
                className={`${inputClass} resize-none`}
              />
            </div>
          </section>

          {formError && (
            <div className="rounded-lg bg-red-50 p-3 text-sm text-red-600">
              {formError}
            </div>
          )}

          <div className="flex justify-end gap-3 border-t border-[#EAE3D9] pt-5">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-[#EAE3D9] px-5 py-3 text-sm font-medium text-[#655D53] hover:bg-[#F8F4ED]"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={saving}
              className="rounded-lg bg-[#F07832] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#D96827] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {saving
                ? "Saving..."
                : partner
                  ? "Save changes"
                  : "Create partner"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
