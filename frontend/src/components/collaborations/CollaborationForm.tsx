
import { useEffect, useState } from "react";
import { X } from "lucide-react";

import { usePartners } from "../../hooks/usePartners";
import { departmentService } from "../../services/departmentService";
import { collaborationService } from "../../services/collaborationService";

import type { Department } from "../../services/departmentService";
import type {
  Collaboration,
  CollaborationType,
  CollaborationStatus,
  CreateCollaborationInput,
} from "../../types/collaboration";

interface Props {
  onClose: () => void;
  onSuccess: (collaboration: Collaboration) => void;
  initialPartnerId?: number;
}

const inputClass =
  "w-full rounded-xl border border-[#EDE5DA] bg-white px-4 py-3 text-sm text-[#29251F] outline-none transition focus:border-[#F07832] focus:ring-2 focus:ring-[#F07832]/10";

export default function CollaborationForm({
  onClose,
  onSuccess,
  initialPartnerId,
}: Props) {
  const { partners, loading: partnersLoading } = usePartners();

  const [departments, setDepartments] = useState<Department[]>([]);
  const [loadingDepartments, setLoadingDepartments] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [partnerId, setPartnerId] = useState(
    initialPartnerId ? String(initialPartnerId) : ""
  );

  const [departmentId, setDepartmentId] = useState("");
  const [title, setTitle] = useState("");

  const [collaborationType, setCollaborationType] =
    useState<CollaborationType>("other");

  const [status, setStatus] = useState<CollaborationStatus>("proposed");

  const [description, setDescription] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");

  useEffect(() => {
    const loadDepartments = async () => {
      try {
        const data = await departmentService.getDepartments();
        setDepartments(data);
      } catch {
        setError("Unable to load departments.");
      } finally {
        setLoadingDepartments(false);
      }
    };

    loadDepartments();
  }, []);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);

    if (!partnerId || !departmentId || !title.trim()) {
      setError("Please complete all required fields.");
      return;
    }

    if (startDate && endDate && endDate < startDate) {
      setError("The end date cannot be before the start date.");
      return;
    }

    const data: CreateCollaborationInput = {
      department_id: Number(departmentId),
      title: title.trim(),
      collaboration_type: collaborationType,
      status,
      description: description.trim() || null,
      start_date: startDate || null,
      end_date: endDate || null,
    };

    setSubmitting(true);

    try {
      const collaboration = await collaborationService.createCollaboration(
        Number(partnerId),
        data
      );

      onSuccess(collaboration);
      onClose();
    } catch {
      setError("Unable to create the collaboration. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-[#FFFDF9] shadow-xl">
        <div className="flex items-center justify-between border-b border-[#F0E9DF] px-6 py-5">
          <div>
            <h2 className="text-lg font-bold text-[#29251F]">
              Add collaboration
            </h2>
            <p className="mt-1 text-sm text-stone-500">
              Create a new collaboration record.
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-2 text-stone-500 transition hover:bg-[#F2ECE3]"
            aria-label="Close"
          >
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5 p-6">
          {!initialPartnerId && (
            <div>
              <label className="mb-2 block text-sm font-medium text-[#29251F]">
                Partner *
              </label>

              <select
                required
                value={partnerId}
                onChange={(e) => setPartnerId(e.target.value)}
                className={inputClass}
                disabled={partnersLoading}
              >
                <option value="">
                  {partnersLoading ? "Loading partners..." : "Select a partner"}
                </option>

                {partners.map((partner) => (
                  <option key={partner.id} value={partner.id}>
                    {partner.name}
                  </option>
                ))}
              </select>
            </div>
          )}

          <div>
            <label className="mb-2 block text-sm font-medium text-[#29251F]">
              Department *
            </label>

            <select
              required
              value={departmentId}
              onChange={(e) => setDepartmentId(e.target.value)}
              className={inputClass}
              disabled={loadingDepartments}
            >
              <option value="">
                {loadingDepartments
                  ? "Loading departments..."
                  : "Select a department"}
              </option>

              {departments.map((department) => (
                <option key={department.id} value={department.id}>
                  {department.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-[#29251F]">
              Collaboration title *
            </label>

            <input
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className={inputClass}
              placeholder="e.g. University partnership"
            />
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label className="mb-2 block text-sm font-medium text-[#29251F]">
                Collaboration type
              </label>

              <select
                value={collaborationType}
                onChange={(e) =>
                  setCollaborationType(e.target.value as CollaborationType)
                }
                className={inputClass}
              >
                <option value="other">Other</option>
                <option value="sponsorship">Sponsorship</option>
                <option value="strategic_partnership">
                  Strategic partnership
                </option>
                <option value="event_partnership">Event partnership</option>
                <option value="in_kind">In-kind</option>
                <option value="media_partnership">Media partnership</option>
              </select>
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-[#29251F]">
                Status
              </label>

              <select
                value={status}
                onChange={(e) =>
                  setStatus(e.target.value as CollaborationStatus)
                }
                className={inputClass}
              >
                <option value="proposed">Proposed</option>
                <option value="negotiating">Negotiating</option>
                <option value="active">Active</option>
                <option value="completed">Completed</option>
                <option value="rejected">Rejected</option>
                <option value="cancelled">Cancelled</option>
              </select>
            </div>
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label className="mb-2 block text-sm font-medium text-[#29251F]">
                Start date
              </label>

              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className={inputClass}
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-[#29251F]">
                End date
              </label>

              <input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className={inputClass}
              />
            </div>
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-[#29251F]">
              Description
            </label>

            <textarea
              rows={4}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className={inputClass}
              placeholder="Add details about this collaboration..."
            />
          </div>

          {error && (
            <p className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-600">
              {error}
            </p>
          )}

          <div className="flex justify-end gap-3 border-t border-[#F0E9DF] pt-5">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-[#EDE5DA] px-5 py-2.5 text-sm font-semibold text-[#29251F] transition hover:bg-[#F2ECE3]"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={submitting || loadingDepartments || partnersLoading}
              className="rounded-xl bg-[#F07832] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#D96827] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {submitting ? "Creating..." : "Create collaboration"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
