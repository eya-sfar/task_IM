
import {
  CalendarDays,
  Mail,
  Phone,
  Users,
  CalendarCheck,
  MessageSquare,
  Clock,
  UserRound,
  Pencil,
} from "lucide-react";

import { useInteractions } from "../../hooks/useInteractions";
import type { Interaction, InteractionType } from "../../types/interaction";
import { useState } from "react";
import InteractionForm from "./InteractionForm";
import { interactionService } from "../../services/interactionService";

interface Props {
  partnerId: number;
}

const interactionIcons: Record<InteractionType, typeof Mail> = {
  email: Mail,
  phone_call: Phone,
  meeting: Users,
  linkedin: MessageSquare,
  event: CalendarCheck,
  other: MessageSquare,
};

const interactionLabels: Record<InteractionType, string> = {
  email: "Email",
  phone_call: "Phone call",
  meeting: "Meeting",
  linkedin: "LinkedIn",
  event: "Event",
  other: "Other",
};

function formatDate(value: string) {
  return new Date(value).toLocaleString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function InteractionsSection({ partnerId }: Props) {
  const {
    interactions,
    loading,
    error,
    loadInteractions,
  } = useInteractions(partnerId);

  const [showForm, setShowForm] = useState(false);
  const [selectedInteraction, setSelectedInteraction] =
    useState<Interaction | null>(null);

    const [deletingId, setDeletingId] = useState<number | null>(null);
    const [deleteError, setDeleteError] = useState<string | null>(null);
    const handleDelete = async (interactionId: number) => {
  const confirmed = window.confirm(
    "Are you sure you want to delete this interaction? This action cannot be undone."
  );

  if (!confirmed) return;

  try {
    setDeletingId(interactionId);
    setDeleteError(null);

    await interactionService.deleteInteraction(interactionId);

    await loadInteractions();
  } catch (error) {
    console.error("Error deleting interaction:", error);
    setDeleteError("Unable to delete this interaction. Please try again.");
  } finally {
    setDeletingId(null);
  }
};

  if (loading) {
    return (
      <div className="py-12 text-center text-[#8A8177]">
        Loading interactions...
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-xl border border-red-200 bg-red-50 p-5">
        <p className="text-sm text-red-700">{error}</p>

        <button
          onClick={loadInteractions}
          className="mt-3 text-sm font-semibold text-[#D96827] hover:underline"
        >
          Try again
        </button>
      </div>
    );
  }

  return (
    <section className="space-y-6">

      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-sm text-[#8A8177]">
            Relationship history
          </p>

          <h2 className="text-xl font-semibold text-[#29251F]">
            Interactions
          </h2>

          <p className="mt-1 text-sm text-[#8A8177]">
            {interactions.length} recorded interactions
          </p>
        </div>

        <button
          onClick={() => {
            setSelectedInteraction(null);
            setShowForm(true);
          }}
          className="rounded-xl bg-[#F07832] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#D96827]"
        >
          + Add interaction
        </button>
      </div>

      {/* Empty state */}
      {interactions.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#E8DED2] bg-[#FFFDF9] px-6 py-12 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#FFF0E5]">
            <MessageSquare className="h-6 w-6 text-[#D96827]" />
          </div>

          <h3 className="mt-4 font-semibold text-[#29251F]">
            No interactions yet
          </h3>

          <p className="mt-2 text-sm text-[#8A8177]">
            Start recording conversations with this partner.
          </p>
        </div>
      ) : (

        /* Timeline */
        <div className="relative space-y-6">

          {interactions.map((interaction, index) => {
            const Icon = interactionIcons[interaction.interaction_type];

            return (
              <div
                key={interaction.id}
                className="relative flex gap-4"
              >
                {/* Timeline line and icon */}
                <div className="relative flex flex-col items-center">
                  <div className="z-10 flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[#F3D5C0] bg-[#FFF0E5]">
                    <Icon className="h-5 w-5 text-[#D96827]" />
                  </div>

                  {index !== interactions.length - 1 && (
                    <div className="absolute top-11 h-full w-px bg-[#E8DED2]" />
                  )}
                </div>

                {/* Interaction card */}
                <div className="mb-1 min-w-0 flex-1 rounded-2xl border border-[#EDE5DB] bg-white p-5 transition hover:border-[#F3C5A5]">

                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <span className="rounded-full bg-[#FFF0E5] px-3 py-1 text-xs font-semibold text-[#D96827]">
                        {interactionLabels[interaction.interaction_type]}
                      </span>

                      <h3 className="mt-3 font-semibold text-[#29251F]">
                        {interaction.subject}
                      </h3>
                    </div>

                    {/* Date + Edit button */}
                    <div className="flex flex-wrap items-center gap-3">
                      <div className="flex items-center gap-1.5 text-xs text-[#8A8177]">
                        <CalendarDays className="h-4 w-4" />
                        {formatDate(interaction.interaction_date)}
                      </div>

                      <button
                        type="button"
                        onClick={() => {
                          setSelectedInteraction(interaction);
                          setShowForm(true);
                        }}
                        className="flex items-center gap-2 rounded-lg border border-[#E8DED2] px-3 py-2 text-xs font-medium text-[#71675D] transition hover:border-[#F07832] hover:text-[#D96827]"
                      >
                        <Pencil size={14} />
                        Edit
                      </button>
                    </div>
                  </div>
                  
                  <button
                    type="button"
                    onClick={() => handleDelete(interaction.id)}
                    disabled={deletingId === interaction.id}
                    className="flex items-center gap-2 rounded-lg border border-red-200 px-3 py-2 text-xs font-medium text-red-600 transition hover:border-red-400 hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                    {deletingId === interaction.id ? "Deleting..." : "Delete"}
                    </button>
                            {deleteError && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
            {deleteError}
        </div>
        )}

                  {/* People involved */}
                  <div className="mt-5 grid gap-4 sm:grid-cols-2">

                    <div className="flex items-center gap-3">
                      <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#F5EFE8]">
                        <UserRound className="h-4 w-4 text-[#71675D]" />
                      </div>

                      <div className="min-w-0">
                        <p className="text-xs text-[#8A8177]">
                          AIESEC member
                        </p>

                        <p className="truncate text-sm font-medium text-[#29251F]">
                          {interaction.performed_by?.full_name
                            || "Member not specified"}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#FFF0E5]">
                        <UserRound className="h-4 w-4 text-[#D96827]" />
                      </div>

                      <div className="min-w-0">
                        <p className="text-xs text-[#8A8177]">
                          Partner contact
                        </p>

                        <p className="truncate text-sm font-medium text-[#29251F]">
                          {interaction.contact?.full_name
                            || "No contact specified"}
                        </p>

                        {interaction.contact?.job_title && (
                          <p className="text-xs text-[#8A8177]">
                            {interaction.contact.job_title}
                          </p>
                        )}
                      </div>
                    </div>

                  </div>

                  {/* Notes */}
                  {interaction.notes && (
                    <div className="mt-5 border-t border-[#F0EAE2] pt-4">
                      <p className="text-sm leading-relaxed text-[#71675D]">
                        {interaction.notes}
                      </p>
                    </div>
                  )}

                  {/* Outcome and follow-up */}
                  {(interaction.outcome || interaction.next_follow_up) && (
                    <div className="mt-4 flex flex-wrap gap-4 border-t border-[#F0EAE2] pt-4">

                      {interaction.outcome && (
                        <div>
                          <p className="text-xs text-[#8A8177]">
                            Outcome
                          </p>

                          <p className="mt-1 text-sm font-medium text-[#29251F]">
                            {interaction.outcome}
                          </p>
                        </div>
                      )}

                      {interaction.next_follow_up && (
                        <div>
                          <p className="flex items-center gap-1 text-xs text-[#8A8177]">
                            <Clock className="h-3 w-3" />
                            Next follow-up
                          </p>

                          <p className="mt-1 text-sm font-medium text-[#D96827]">
                            {interaction.next_follow_up}
                          </p>
                        </div>
                      )}

                    </div>
                  )}

                  {/* Recorded by */}
                  {interaction.created_by && (
                    <p className="mt-4 text-xs text-[#A39A90]">
                      Recorded by {interaction.created_by.full_name}
                    </p>
                  )}

                </div>
              </div>
            );
          })}

        </div>
      )}

      {/* Create / Edit form */}
      {showForm && (
        <InteractionForm
          partnerId={partnerId}
          interaction={selectedInteraction}
          onClose={() => {
            setShowForm(false);
            setSelectedInteraction(null);
          }}
          onSaved={loadInteractions}
        />
      )}

    </section>
  );
}
