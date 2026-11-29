
import { useEffect, useState } from "react";
import { X } from "lucide-react";

import { interactionService } from "../../services/interactionService";
import { contactService } from "../../services/contactService";

import type {
  CreateInteractionInput,
  Interaction,
  InteractionUserOption,
  InteractionDepartmentOption,
  InteractionType,
} from "../../types/interaction";

import type { Contact } from "../../types/contact";

interface Props {
  partnerId: number;
  interaction?: Interaction | null;
  onClose: () => void;
  onSaved: () => void;
}

export default function InteractionForm({
  partnerId,
  interaction,
  onClose,
  onSaved,
}: Props) {
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [users, setUsers] = useState<InteractionUserOption[]>([]);
  const [departments, setDepartments] = useState<
    InteractionDepartmentOption[]
  >([]);

  const [loadingOptions, setLoadingOptions] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [form, setForm] = useState({
    partner_contact_id: interaction?.partner_contact_id?.toString() || "",
    performed_by_user_id:
      interaction?.performed_by_user_id?.toString() || "",
    department_id: interaction?.department_id?.toString() || "",
    interaction_type: interaction?.interaction_type || "email" as InteractionType,
    subject: interaction?.subject || "",
    interaction_date: interaction
      ? new Date(interaction.interaction_date).toISOString().slice(0, 16)
      : new Date().toISOString().slice(0, 16),
    notes: interaction?.notes || "",
    outcome: interaction?.outcome || "",
    next_follow_up: interaction?.next_follow_up || "",
  });

  // Synchronize the form when the selected interaction changes
  useEffect(() => {
    setForm({
      partner_contact_id:
        interaction?.partner_contact_id?.toString() || "",
      performed_by_user_id:
        interaction?.performed_by_user_id?.toString() || "",
      department_id: interaction?.department_id?.toString() || "",
      interaction_type: interaction?.interaction_type || "email",
      subject: interaction?.subject || "",
      interaction_date: interaction
        ? new Date(interaction.interaction_date)
            .toISOString()
            .slice(0, 16)
        : new Date().toISOString().slice(0, 16),
      notes: interaction?.notes || "",
      outcome: interaction?.outcome || "",
      next_follow_up: interaction?.next_follow_up || "",
    });
  }, [interaction]);

  // Load contacts, users and departments
  useEffect(() => {
    async function loadOptions() {
      try {
        setLoadingOptions(true);
        setError(null);

        const [contactsData, usersData, departmentsData] =
          await Promise.all([
            contactService.getContacts(partnerId),
            interactionService.getUsers(),
            interactionService.getDepartments(),
          ]);

        setContacts(contactsData);
        setUsers(usersData);
        setDepartments(departmentsData);
      } catch (err) {
        console.error("Error loading interaction options:", err);
        setError("Unable to load contacts, members or departments.");
      } finally {
        setLoadingOptions(false);
      }
    }

    loadOptions();
  }, [partnerId]);

  function handleChange(
    event: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >
  ) {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  }

  async function handleSubmit(
    event: React.FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();
    setError(null);

    if (
      !form.performed_by_user_id ||
      !form.department_id ||
      !form.subject.trim()
    ) {
      setError("Please complete all required fields.");
      return;
    }

    const data: CreateInteractionInput = {
      partner_contact_id: form.partner_contact_id
        ? Number(form.partner_contact_id)
        : null,
      performed_by_user_id: Number(form.performed_by_user_id),
      department_id: Number(form.department_id),
      interaction_type: form.interaction_type,
      subject: form.subject.trim(),
      interaction_date: new Date(form.interaction_date).toISOString(),
      notes: form.notes.trim() || undefined,
      outcome: form.outcome.trim() || undefined,
      next_follow_up: form.next_follow_up || null,
    };

    try {
      setSaving(true);

      if (interaction) {
        await interactionService.updateInteraction(
          interaction.id,
          data
        );
      } else {
        await interactionService.createInteraction(
          partnerId,
          data
        );
      }

      onSaved();
      onClose();
    } catch (err) {
      console.error("Error saving interaction:", err);
      setError(
        "Unable to save this interaction. Please check the information."
      );
    } finally {
      setSaving(false);
    }
  }

  if (loadingOptions) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
        <div className="rounded-2xl bg-white p-8 text-sm text-[#71675D]">
          Loading form...
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-[#FFFDF9] shadow-xl">

        {/* Header */}
        <div className="sticky top-0 flex items-center justify-between border-b border-[#EDE5DB] bg-[#FFFDF9] px-6 py-5">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#D96827]">
              Partner relationship
            </p>

            <h2 className="mt-1 text-xl font-semibold text-[#29251F]">
              {interaction
                ? "Edit interaction"
                : "Record an interaction"}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-2 text-[#71675D] hover:bg-[#F2ECE3]"
          >
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5 p-6">

          {error && (
            <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
              {error}
            </div>
          )}

          {/* Member and department */}
          <div className="grid gap-5 sm:grid-cols-2">

            <div>
              <label className="mb-2 block text-sm font-medium text-[#29251F]">
                AIESEC member *
              </label>

              <select
                name="performed_by_user_id"
                value={form.performed_by_user_id}
                onChange={handleChange}
                required
                className="w-full rounded-xl border border-[#E8DED2] bg-white px-3 py-3 text-sm outline-none focus:border-[#F07832]"
              >
                <option value="">Select a member</option>

                {users.map((user) => (
                  <option key={user.id} value={user.id}>
                    {user.full_name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-[#29251F]">
                Department *
              </label>

              <select
                name="department_id"
                value={form.department_id}
                onChange={handleChange}
                required
                className="w-full rounded-xl border border-[#E8DED2] bg-white px-3 py-3 text-sm outline-none focus:border-[#F07832]"
              >
                <option value="">Select a department</option>

                {departments.map((department) => (
                  <option key={department.id} value={department.id}>
                    {department.name}
                  </option>
                ))}
              </select>
            </div>

          </div>

          {/* Partner contact */}
          <div>
            <label className="mb-2 block text-sm font-medium text-[#29251F]">
              Partner contact
            </label>

            <select
              name="partner_contact_id"
              value={form.partner_contact_id}
              onChange={handleChange}
              className="w-full rounded-xl border border-[#E8DED2] bg-white px-3 py-3 text-sm outline-none focus:border-[#F07832]"
            >
              <option value="">No specific contact</option>

              {contacts.map((contact) => (
                <option
                  key={contact.partner_contact_id}
                  value={contact.partner_contact_id}
                >
                  {contact.full_name}
                  {contact.job_title
                    ? ` — ${contact.job_title}`
                    : ""}
                </option>
              ))}
            </select>
          </div>

          {/* Type and date */}
          <div className="grid gap-5 sm:grid-cols-2">

            <div>
              <label className="mb-2 block text-sm font-medium text-[#29251F]">
                Interaction type *
              </label>

              <select
                name="interaction_type"
                value={form.interaction_type}
                onChange={handleChange}
                className="w-full rounded-xl border border-[#E8DED2] bg-white px-3 py-3 text-sm outline-none focus:border-[#F07832]"
              >
                <option value="email">Email</option>
                <option value="phone_call">Phone call</option>
                <option value="meeting">Meeting</option>
                <option value="linkedin">LinkedIn</option>
                <option value="event">Event</option>
                <option value="other">Other</option>
              </select>
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-[#29251F]">
                Interaction date *
              </label>

              <input
                type="datetime-local"
                name="interaction_date"
                value={form.interaction_date}
                onChange={handleChange}
                required
                className="w-full rounded-xl border border-[#E8DED2] bg-white px-3 py-3 text-sm outline-none focus:border-[#F07832]"
              />
            </div>

          </div>

          {/* Subject */}
          <div>
            <label className="mb-2 block text-sm font-medium text-[#29251F]">
              Subject *
            </label>

            <input
              name="subject"
              value={form.subject}
              onChange={handleChange}
              required
              placeholder="e.g. Discussion about a potential partnership"
              className="w-full rounded-xl border border-[#E8DED2] bg-white px-3 py-3 text-sm outline-none focus:border-[#F07832]"
            />
          </div>

          {/* Notes */}
          <div>
            <label className="mb-2 block text-sm font-medium text-[#29251F]">
              Notes
            </label>

            <textarea
              name="notes"
              value={form.notes}
              onChange={handleChange}
              rows={3}
              placeholder="What was discussed?"
              className="w-full resize-y rounded-xl border border-[#E8DED2] bg-white px-3 py-3 text-sm outline-none focus:border-[#F07832]"
            />
          </div>

          {/* Outcome */}
          <div>
            <label className="mb-2 block text-sm font-medium text-[#29251F]">
              Outcome
            </label>

            <textarea
              name="outcome"
              value={form.outcome}
              onChange={handleChange}
              rows={2}
              placeholder="What was the result?"
              className="w-full resize-y rounded-xl border border-[#E8DED2] bg-white px-3 py-3 text-sm outline-none focus:border-[#F07832]"
            />
          </div>

          {/* Follow-up */}
          <div>
            <label className="mb-2 block text-sm font-medium text-[#29251F]">
              Next follow-up
            </label>

            <input
              type="date"
              name="next_follow_up"
              value={form.next_follow_up}
              onChange={handleChange}
              className="w-full rounded-xl border border-[#E8DED2] bg-white px-3 py-3 text-sm outline-none focus:border-[#F07832]"
            />
          </div>

          {/* Actions */}
          <div className="flex justify-end gap-3 border-t border-[#EDE5DB] pt-5">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-[#E8DED2] px-5 py-2.5 text-sm font-medium text-[#71675D] hover:bg-[#F2ECE3]"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={saving}
              className="rounded-xl bg-[#F07832] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#D96827] disabled:opacity-60"
            >
              {saving
                ? "Saving..."
                : interaction
                  ? "Save changes"
                  : "Save interaction"}
            </button>
          </div>

        </form>
      </div>
    </div>
  );
}
