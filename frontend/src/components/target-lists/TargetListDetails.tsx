
import { useState } from "react";

import {
  ArrowLeft,
  Building2,
  ClipboardList,
  Plus,
  StickyNote,
  Save,
  ChevronDown,
  ChevronUp,
  Trash2,
  Pencil,
} from "lucide-react";

import type {
  TargetList,
  TargetListItem,
} from "../../types/targetList";

import type { Partner } from "../../types/partner";

import AddPartnerToListForm from "./AddPartnerToListForm";
import TargetListForm from "./TargetListForm";
import type { Department } from "../../services/departmentService";

interface TargetListDetailsProps {
  list: TargetList;
  items: TargetListItem[];
  loading: boolean;
  onBack: () => void;
  partners: Partner[];

  onAddPartner: (data: {
    partner_id: number;
    priority: "low" | "medium" | "high";
    notes: string;
  }) => Promise<void>;

  onUpdateItem: (
    itemId: number,
    data: {
      status?: TargetListItem["status"];
      priority?: TargetListItem["priority"];
      notes?: string;
    }
  ) => Promise<void>;

  onRemovePartner: (partnerId: number) => Promise<void>;

  onUpdateStatus: (
    status: "active" | "completed" | "archived"
  ) => Promise<unknown>;
  departments: Department[];
onEditSuccess: () => void;

}

export default function TargetListDetails({
  list,
  items,
  loading,
  onBack,
  partners,
  onAddPartner,
  onUpdateItem,
  onRemovePartner,
  onUpdateStatus,
    departments,
    onEditSuccess
}: TargetListDetailsProps) {
  const [showAddPartnerForm, setShowAddPartnerForm] = useState(false);
  const [expandedNotes, setExpandedNotes] = useState<number[]>([]);
  const [notesDrafts, setNotesDrafts] = useState<Record<number, string>>({});
  const [savingNotes, setSavingNotes] = useState<number | null>(null);
  const [notesError, setNotesError] = useState<number | null>(null);

  const [updatingStatus, setUpdatingStatus] = useState(false);
  const [statusError, setStatusError] = useState(false);
  const [showEditForm, setShowEditForm] = useState(false);

  const isArchived = list.status === "archived";
  const isActive = list.status === "active";

  const toggleNotes = (itemId: number) => {
    setExpandedNotes((current) =>
      current.includes(itemId)
        ? current.filter((id) => id !== itemId)
        : [...current, itemId]
    );
  };

  const handleStatusChange = async (
    status: "active" | "completed" | "archived"
  ) => {
    try {
      setUpdatingStatus(true);
      setStatusError(false);
      await onUpdateStatus(status);
    } catch (error) {
      console.error("Error updating target list status:", error);
      setStatusError(true);
    } finally {
      setUpdatingStatus(false);
    }
  };

  const saveNotes = async (item: TargetListItem) => {
    const notes = notesDrafts[item.id] ?? item.notes ?? "";

    try {
      setSavingNotes(item.id);
      setNotesError(null);

      await onUpdateItem(item.id, { notes });

      setNotesDrafts((current) => {
        const updated = { ...current };
        delete updated[item.id];
        return updated;
      });
    } catch (error) {
      console.error("Error saving prospecting notes:", error);
      setNotesError(item.id);
    } finally {
      setSavingNotes(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <button
          onClick={onBack}
          className="rounded-xl border border-[#EDE5DA] p-2.5 text-stone-600 hover:bg-stone-50"
        >
          <ArrowLeft size={20} />
        </button>

        <div>
          <div className="flex items-center gap-2 text-sm text-stone-500">
            <ClipboardList size={15} />
            <span>Target Lists</span>
            <span>/</span>
            <span>Details</span>
          </div>

          <h1 className="mt-1 text-2xl font-bold text-[#29251F]">
            {list.name}
            <button
                type="button"
                disabled={isArchived}
                onClick={() => setShowEditForm(true)}
                className="inline-flex items-center gap-2 rounded-xl border border-[#EDE5DA] px-3 py-2 text-sm font-medium text-stone-600 transition hover:bg-[#FFF7F0] disabled:cursor-not-allowed disabled:opacity-40"
                >
                <Pencil size={15} />
                Edit
                </button>
          </h1>
        </div>
      </div>

      {/* List information */}
      <div className="grid gap-4 md:grid-cols-3">
        <div className="rounded-2xl border border-[#F0E9DF] bg-white p-5">
          <p className="text-sm text-stone-500">Department</p>
          <p className="mt-2 font-semibold text-[#29251F]">
            Department #{list.department_id}
          </p>
        </div>

        <div className="rounded-2xl border border-[#F0E9DF] bg-white p-5">
          <label
            htmlFor="target-list-status"
            className="text-sm text-stone-500"
          >
            List status
          </label>

          <select
            id="target-list-status"
            value={list.status}
            disabled={updatingStatus}
            onChange={(e) =>
              void handleStatusChange(
                e.target.value as "active" | "completed" | "archived"
              )
            }
            className="mt-2 w-full rounded-xl border border-[#EDE5DA] bg-white px-3 py-2 text-sm font-medium capitalize text-[#D96827] outline-none focus:border-[#F07832] disabled:opacity-50"
          >
            <option value="active">Active</option>
            <option value="completed">Completed</option>
            <option value="archived">Archived</option>
          </select>

          {updatingStatus && (
            <p className="mt-2 text-xs text-stone-500">
              Updating status...
            </p>
          )}

          {statusError && (
            <p className="mt-2 text-xs text-red-600">
              Could not update the list status. Please try again.
            </p>
          )}
        </div>

        <div className="rounded-2xl border border-[#F0E9DF] bg-white p-5">
          <p className="text-sm text-stone-500">Partners</p>
          <p className="mt-2 text-2xl font-bold text-[#29251F]">
            {items.length}
          </p>
        </div>
      </div>

      {/* Objective */}
      {list.objective && (
        <div className="rounded-2xl border border-[#F0E9DF] bg-white p-5">
          <h3 className="font-semibold text-[#29251F]">Objective</h3>
          <p className="mt-2 text-sm leading-6 text-stone-600">
            {list.objective}
          </p>
        </div>
      )}

      {/* Partners section */}
      <div className="overflow-hidden rounded-2xl border border-[#F0E9DF] bg-white">
        {/* Section header */}
        <div className="flex items-center justify-between border-b border-[#F0E9DF] p-5">
          <div>
            <h2 className="font-semibold text-[#29251F]">
              Partners in this list
            </h2>
            <p className="mt-1 text-sm text-stone-500">
              Manage your prospecting targets.
            </p>
          </div>

          <button
            type="button"
            disabled={!isActive}
            onClick={() => setShowAddPartnerForm(true)}
            className="inline-flex items-center gap-2 rounded-xl bg-[#F07832] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#D96827] disabled:cursor-not-allowed disabled:opacity-40"
          >
            <Plus size={16} />
            Add partner
          </button>
        </div>

        {!isActive && (
          <div className="border-b border-[#F0E9DF] bg-[#FFFCF8] px-5 py-3 text-sm text-stone-500">
            {isArchived
              ? "This list is archived. Editing is disabled."
              : "This list is completed. You cannot add new partners."}
          </div>
        )}

        {/* Partners content */}
        {loading ? (
          <div className="p-10 text-center text-sm text-stone-500">
            Loading partners...
          </div>
        ) : items.length === 0 ? (
          <div className="flex flex-col items-center p-12 text-center">
            <Building2 size={32} className="text-stone-300" />

            <h3 className="mt-3 font-semibold text-[#29251F]">
              No partners yet
            </h3>

            <p className="mt-1 text-sm text-stone-500">
              Start by adding partners to this target list.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-[#F0E9DF]">
            {items.map((item) => {
              const isNotesExpanded = expandedNotes.includes(item.id);
              const currentNotes =
                notesDrafts[item.id] ?? item.notes ?? "";
              const hasUnsavedChanges =
                currentNotes !== (item.notes ?? "");

              return (
                <div key={item.id} className="space-y-4 p-5">
                  {/* Partner information */}
                  <div className="flex flex-wrap items-center justify-between gap-4">
                    <div className="flex items-center gap-3">
                      <div className="rounded-xl bg-[#FFF2E8] p-3">
                        <Building2 size={19} className="text-[#D96827]" />
                      </div>

                      <div>
                        <p className="font-semibold text-[#29251F]">
                          {item.partner_name}
                        </p>

                        <p className="text-xs capitalize text-stone-500">
                          Partner status: {item.partner_status}
                        </p>
                      </div>
                    </div>

                    {/* Prospecting controls */}
                    <div className="flex flex-wrap items-center gap-3">
                      <div>
                        <label
                          htmlFor={`status-${item.id}`}
                          className="mb-1 block text-xs font-medium text-stone-500"
                        >
                          Prospecting status
                        </label>

                        <select
                          id={`status-${item.id}`}
                          value={item.status}
                          disabled={isArchived}
                          onChange={(e) => {
                            void onUpdateItem(item.id, {
                              status: e.target.value as TargetListItem["status"],
                            });
                          }}
                          className="rounded-xl border border-[#EDE5DA] bg-white px-3 py-2 text-xs text-stone-700 outline-none focus:border-[#F07832] disabled:opacity-50"
                        >
                          <option value="not_contacted">Not contacted</option>
                          <option value="contacted">Contacted</option>
                          <option value="interested">Interested</option>
                          <option value="not_interested">Not interested</option>
                          <option value="converted">Converted</option>
                        </select>
                      </div>

                      <div>
                        <label
                          htmlFor={`priority-${item.id}`}
                          className="mb-1 block text-xs font-medium text-stone-500"
                        >
                          Priority
                        </label>

                        <select
                          id={`priority-${item.id}`}
                          value={item.priority}
                          disabled={isArchived}
                          onChange={(e) => {
                            void onUpdateItem(item.id, {
                              priority: e.target.value as TargetListItem["priority"],
                            });
                          }}
                          className="rounded-xl border border-[#EDE5DA] bg-white px-3 py-2 text-xs text-stone-700 outline-none focus:border-[#F07832] disabled:opacity-50"
                        >
                          <option value="low">Low</option>
                          <option value="medium">Medium</option>
                          <option value="high">High</option>
                        </select>
                      </div>
                    </div>
                  </div>

                  {/* Notes section */}
                  <div className="border-t border-[#F0E9DF] pt-3">
                    <button
                      type="button"
                      onClick={() => toggleNotes(item.id)}
                      className="flex w-full items-center justify-between text-sm font-medium text-stone-600 hover:text-[#D96827]"
                    >
                      <span className="flex items-center gap-2">
                        <StickyNote size={16} />
                        Prospecting notes
                        {item.notes && (
                          <span className="rounded-full bg-[#FFF2E8] px-2 py-0.5 text-xs text-[#D96827]">
                            Added
                          </span>
                        )}
                      </span>

                      {isNotesExpanded ? (
                        <ChevronUp size={17} />
                      ) : (
                        <ChevronDown size={17} />
                      )}
                    </button>

                    {isNotesExpanded && (
                      <div className="mt-3 space-y-3">
                        <textarea
                          value={currentNotes}
                          disabled={isArchived}
                          onChange={(e) =>
                            setNotesDrafts((current) => ({
                              ...current,
                              [item.id]: e.target.value,
                            }))
                          }
                          placeholder="Add information about this prospect, meeting results, next steps..."
                          rows={3}
                          className="w-full resize-y rounded-xl border border-[#EDE5DA] bg-[#FFFCF8] px-4 py-3 text-sm text-stone-700 outline-none transition focus:border-[#F07832] disabled:opacity-50"
                        />

                        {notesError === item.id && (
                          <p className="text-xs text-red-600">
                            Could not save notes. Please try again.
                          </p>
                        )}

                        <div className="flex justify-end">
                          <button
                            type="button"
                            disabled={
                              isArchived ||
                              !hasUnsavedChanges ||
                              savingNotes === item.id
                            }
                            onClick={() => void saveNotes(item)}
                            className="inline-flex items-center gap-2 rounded-xl bg-[#F07832] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#D96827] disabled:cursor-not-allowed disabled:opacity-50"
                          >
                            <Save size={14} />
                            {savingNotes === item.id
                              ? "Saving..."
                              : "Save notes"}
                          </button>
                        </div>
                      </div>
                    )}

                    <button
                      type="button"
                      disabled={isArchived}
                      onClick={async () => {
                        const confirmed = window.confirm(
                          `Remove ${item.partner_name} from this target list?`
                        );

                        if (confirmed) {
                          await onRemovePartner(item.partner_id);
                        }
                      }}
                      className="mt-3 inline-flex items-center gap-2 rounded-xl border border-red-200 px-3 py-2 text-xs font-medium text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      <Trash2 size={14} />
                      Remove
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Add partner modal */}
      {showAddPartnerForm && (
        <AddPartnerToListForm
          partners={partners}
          existingPartnerIds={items.map((item) => item.partner_id)}
          onClose={() => setShowAddPartnerForm(false)}
          onSubmit={onAddPartner}

        />
      )}
      {showEditForm && (
        <TargetListForm
            departments={departments}
            departmentId={list.department_id}
            list={list}
            onClose={() => setShowEditForm(false)}
            onSuccess={onEditSuccess}
        />
        )}
    </div>
  );
}
