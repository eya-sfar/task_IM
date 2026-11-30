
import { useState } from "react";
import {
  Handshake,
  RefreshCw,
  Plus,
} from "lucide-react";

import { useCollaborations } from "../../hooks/useCollaborations";
import CollaborationForm from "./CollaborationForm";

interface Props {
  partnerId: number;
}

export default function CollaborationsSection({ partnerId }: Props) {
  const {
    collaborations,
    loading,
    error,
    loadCollaborations,
  } = useCollaborations(partnerId);

  const [showForm, setShowForm] = useState(false);

  return (
    <div className="space-y-5">
      {/* Section header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h3 className="font-semibold text-[#29251F]">
            Partner collaborations
          </h3>

          <p className="mt-1 text-sm text-stone-500">
            {collaborations.length} collaboration(s)
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => void loadCollaborations()}
            disabled={loading}
            className="rounded-lg border border-[#EDE5DA] p-2 text-stone-500 transition hover:bg-[#FFF7F0] disabled:opacity-50"
            title="Refresh collaborations"
          >
            <RefreshCw
              size={16}
              className={loading ? "animate-spin" : ""}
            />
          </button>

          <button
            type="button"
            onClick={() => setShowForm(true)}
            className="inline-flex items-center gap-2 rounded-xl bg-[#F07832] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#D96827]"
          >
            <Plus size={16} />
            Add collaboration
          </button>
        </div>
      </div>

      {/* Loading state */}
      {loading && (
        <div className="py-10 text-center text-sm text-stone-500">
          Loading collaborations...
        </div>
      )}

      {/* Error state */}
      {!loading && error && (
        <div className="rounded-xl border border-red-100 bg-red-50 p-5 text-center">
          <p className="text-sm text-red-600">{error}</p>

          <button
            type="button"
            onClick={() => void loadCollaborations()}
            className="mt-3 inline-flex items-center gap-2 text-sm font-semibold text-[#F07832]"
          >
            <RefreshCw size={15} />
            Try again
          </button>
        </div>
      )}

      {/* Empty state */}
      {!loading && !error && collaborations.length === 0 && (
        <div className="rounded-2xl border border-[#F0E9DF] bg-white p-10 text-center">
          <Handshake
            size={32}
            className="mx-auto text-stone-300"
          />

          <h3 className="mt-4 font-semibold text-[#29251F]">
            No collaborations yet
          </h3>

          <p className="mt-2 text-sm text-stone-500">
            Start tracking your work with this partner by adding a collaboration.
          </p>

          <button
            type="button"
            onClick={() => setShowForm(true)}
            className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#F07832] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#D96827]"
          >
            <Plus size={16} />
            Add first collaboration
          </button>
        </div>
      )}

      {/* Collaborations list */}
      {!loading && !error && collaborations.length > 0 && (
        <div className="space-y-3">
          {collaborations.map((item) => (
            <article
              key={item.id}
              className="rounded-xl border border-[#F0E9DF] bg-white p-5"
            >
              <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                <div>
                  <h4 className="font-semibold text-[#29251F]">
                    {item.title}
                  </h4>

                  <p className="mt-1 text-sm capitalize text-stone-500">
                    {item.collaboration_type?.replaceAll("_", " ") || "Other"}
                  </p>
                </div>

                <span className="w-fit rounded-full bg-[#FFF2E8] px-3 py-1.5 text-xs font-semibold capitalize text-[#D96827]">
                  {item.status.replaceAll("_", " ")}
                </span>
              </div>

              {item.description && (
                <p className="mt-3 text-sm leading-6 text-stone-600">
                  {item.description}
                </p>
              )}

              <div className="mt-4 flex flex-wrap gap-x-6 gap-y-2 border-t border-[#F0E9DF] pt-3 text-xs text-stone-500">
                <span>
                  Start: {item.start_date || "Not defined"}
                </span>

                <span>
                  End: {item.end_date || "Not defined"}
                </span>

                <span>
                  Department #{item.department_id}
                </span>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Add collaboration modal */}
      {showForm && (
        <CollaborationForm
          initialPartnerId={partnerId}
          onClose={() => setShowForm(false)}
          onSuccess={() => {
            void loadCollaborations();
          }}
        />
      )}
    </div>
  );
}
