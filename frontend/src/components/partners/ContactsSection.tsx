
import { useState } from "react";

import {
  Mail,
  Phone,
  ExternalLink,
  UserRound,
  Star,
  Plus,
  Pencil,
  Trash2,
} from "lucide-react";

import { useContacts } from "../../hooks/useContacts";
import ContactForm from "./ContactForm";

interface ContactsSectionProps {
  partnerId: number;
}

export default function ContactsSection({
  partnerId,
}: ContactsSectionProps) {
  const {
    contacts,
    loading,
    error,
    loadContacts,
  } = useContacts(partnerId);

  const [showForm, setShowForm] = useState(false);

  if (loading) {
    return (
      <div className="py-12 text-center text-stone-500">
        Loading contacts...
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-xl bg-red-50 p-4 text-sm text-red-600">
        {error}
        <button
          onClick={loadContacts}
          className="ml-3 font-semibold underline"
        >
          Retry
        </button>
      </div>
    );
  }

  return (
    <section className="space-y-5">

      {/* Section header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-xl font-semibold text-[#29251F]">
            People & Contacts
          </h2>

          <p className="mt-1 text-sm text-stone-500">
            People connected to this partner.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <span className="rounded-full bg-orange-50 px-3 py-1 text-sm font-medium text-[#D96827]">
            {contacts.length} contacts
          </span>

          <button
            onClick={() => setShowForm(true)}
            className="inline-flex items-center gap-2 rounded-xl bg-[#F07832] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[#D96827]"
          >
            <Plus size={17} />
            Add contact
          </button>
        </div>
      </div>

      {/* Contacts list */}
      {contacts.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-stone-300 py-12 text-center">
          <UserRound className="mx-auto mb-3 text-stone-400" size={32} />

          <h3 className="font-medium text-[#29251F]">
            No contacts yet
          </h3>

          <p className="mt-1 text-sm text-stone-500">
            Add the first person associated with this partner.
          </p>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {contacts.map((contact) => (
            <article
              key={contact.partner_contact_id}
              className="rounded-2xl border border-[#F0EAE2] bg-white p-5 transition hover:border-[#F07832]"
            >
              {/* Contact identity */}
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#FFF0E5] text-[#D96827]">
                    <UserRound size={21} />
                  </div>

                  <div>
                    <h3 className="font-semibold text-[#29251F]">
                      {contact.full_name}
                    </h3>

                    <p className="text-sm text-stone-500">
                      {contact.job_title || "No job title"}
                    </p>
                  </div>
                </div>

                {contact.is_primary && (
                  <span className="flex shrink-0 items-center gap-1 rounded-full bg-orange-50 px-2 py-1 text-xs font-medium text-[#D96827]">
                    <Star size={12} />
                    Primary
                  </span>
                )}
              </div>

              {/* Contact information */}
              <div className="mt-5 space-y-3 border-t border-stone-100 pt-4">
                {contact.email && (
                  <div className="flex items-center gap-2 text-sm text-stone-600">
                    <Mail size={15} className="shrink-0 text-stone-400" />

                    <a
                      href={`mailto:${contact.email}`}
                      className="break-all hover:text-[#D96827]"
                    >
                      {contact.email}
                    </a>
                  </div>
                )}

                {contact.phone && (
                  <div className="flex items-center gap-2 text-sm text-stone-600">
                    <Phone size={15} className="shrink-0 text-stone-400" />

                    <a
                      href={`tel:${contact.phone}`}
                      className="hover:text-[#D96827]"
                    >
                      {contact.phone}
                    </a>
                  </div>
                )}

                {contact.linkedin_url && (
                  <div className="flex items-center gap-2 text-sm text-stone-600">
                    <ExternalLink size={15} className="text-stone-400" />

                    <a
                      href={contact.linkedin_url}
                      target="_blank"
                      rel="noreferrer"
                      className="hover:text-[#D96827]"
                    >
                      LinkedIn profile
                    </a>
                  </div>
                )}
              </div>

              {/* Relationship */}
              <div className="mt-4">
                <span className="rounded-md bg-stone-100 px-2 py-1 text-xs capitalize text-stone-600">
                  {contact.relationship_type}
                </span>
              </div>

              {/* Actions - next step */}
              <div className="mt-5 flex justify-end gap-2 border-t border-stone-100 pt-4">
                <button
                  disabled
                  title="Coming in the next step"
                  className="inline-flex items-center gap-1 rounded-lg border border-stone-200 px-3 py-2 text-xs text-stone-400"
                >
                  <Pencil size={14} />
                  Edit
                </button>

                <button
                  disabled
                  title="Coming in the next step"
                  className="inline-flex items-center gap-1 rounded-lg border border-stone-200 px-3 py-2 text-xs text-stone-400"
                >
                  <Trash2 size={14} />
                  Delete
                </button>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Add contact modal */}
      {showForm && (
        <ContactForm
          partnerId={partnerId}
          onClose={() => setShowForm(false)}
          onSaved={loadContacts}
        />
      )}
    </section>
  );
}
