
import {
  Handshake,
  Plus,
  Search,
  RefreshCw,
} from "lucide-react";

import { useState } from "react";
import { useCollaborations } from "../hooks/useCollaborations";

import CollaborationForm from "../components/collaborations/CollaborationForm";

export default function CollaborationsPage() {
  const {
    collaborations,
    loading,
    error,
    loadCollaborations,
  } = useCollaborations();

  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);

  const filteredCollaborations = collaborations.filter((item) =>
    item.title.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-8">
      {/* Page heading */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-sm font-medium uppercase tracking-[0.18em] text-orange-600">
            Partner management
          </p>

          <h1 className="mt-2 text-3xl font-semibold tracking-tight text-[#29251F]">
            Collaborations
          </h1>

          <p className="mt-2 text-sm text-stone-500">
            Track your LC's ongoing and historical partnerships.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowForm(true)}
          className="inline-flex items-center gap-2 rounded-xl bg-[#F07832] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#D96827]"
        >
          <Plus size={18} />
          New collaboration
        </button>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-[#F0E9DF] bg-white p-5">
          <p className="text-sm text-stone-500">Total collaborations</p>
          <p className="mt-3 text-3xl font-semibold text-[#29251F]">
            {collaborations.length}
          </p>
        </div>

        <div className="rounded-2xl border border-[#F0E9DF] bg-white p-5">
          <p className="text-sm text-stone-500">Active</p>
          <p className="mt-3 text-3xl font-semibold text-[#F07832]">
            {collaborations.filter((item) => item.status === "active").length}
          </p>
        </div>

        <div className="rounded-2xl border border-[#F0E9DF] bg-white p-5">
          <p className="text-sm text-stone-500">Completed</p>
          <p className="mt-3 text-3xl font-semibold text-[#718568]">
            {collaborations.filter((item) => item.status === "completed").length}
          </p>
        </div>
      </div>

      {/* Search and refresh */}
      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search
            size={18}
            className="absolute left-4 top-1/2 -translate-y-1/2 text-stone-400"
          />

          <input
            type="text"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search collaborations..."
            className="w-full rounded-xl border border-[#EDE5DA] bg-white py-3 pl-11 pr-4 text-sm outline-none transition focus:border-[#F07832]"
          />
        </div>

        <button
          type="button"
          onClick={loadCollaborations}
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#EDE5DA] bg-white px-4 py-3 text-sm font-medium text-stone-600 transition hover:bg-[#FFF7F0]"
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>

      {/* Collaboration list */}
      <div className="overflow-hidden rounded-2xl border border-[#F0E9DF] bg-white">
        <div className="border-b border-[#F0E9DF] px-6 py-5">
          <h2 className="font-semibold text-[#29251F]">
            Collaboration directory
          </h2>
          <p className="mt-1 text-sm text-stone-500">
            {filteredCollaborations.length} result(s)
          </p>
        </div>

        {loading ? (
          <div className="p-10 text-center text-sm text-stone-500">
            Loading collaborations...
          </div>
        ) : error ? (
          <div className="p-10 text-center">
            <p className="text-sm text-red-600">{error}</p>
            <button
              onClick={loadCollaborations}
              className="mt-3 text-sm font-semibold text-[#F07832]"
            >
              Try again
            </button>
          </div>
        ) : filteredCollaborations.length === 0 ? (
          <div className="p-12 text-center">
            <Handshake
              size={32}
              className="mx-auto text-stone-300"
            />
            <p className="mt-4 font-medium text-[#29251F]">
              No collaborations found
            </p>
            <p className="mt-1 text-sm text-stone-500">
              Your LC's collaborations will appear here.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-[#F0E9DF]">
            {filteredCollaborations.map((item) => (
              <div
                key={item.id}
                className="flex flex-col justify-between gap-4 px-6 py-5 transition hover:bg-[#FFFCF8] sm:flex-row sm:items-center"
              >
                <div>
                  <h3 className="font-semibold text-[#29251F]">
                    {item.title}
                  </h3>

                  <p className="mt-1 text-sm text-stone-500">
                    {item.collaboration_type?.replaceAll("_", " ") || "Other"}
                  </p>

                  <p className="mt-2 text-xs text-stone-400">
                    Department #{item.department_id}
                    {" · "}
                    {item.start_date || "No start date"}
                  </p>
                </div>

                <span className="w-fit rounded-full bg-[#FFF2E8] px-3 py-1.5 text-xs font-semibold capitalize text-[#D96827]">
                  {item.status.replaceAll("_", " ")}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
            {showForm && (
        <CollaborationForm
            onClose={() => setShowForm(false)}
            onSuccess={() => {
            loadCollaborations();
            }}
        />
        )}
    </div>
  );
}
