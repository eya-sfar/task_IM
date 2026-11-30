
import { useState } from "react";
import { X, ClipboardList } from "lucide-react";

import { targetListService } from "../../services/targetListService";

import type { Department } from "../../services/departmentService";
import type { TargetList } from "../../types/targetList";

interface TargetListFormProps {
  departments: Department[];
  departmentId: number;
  list?: TargetList;
  onClose: () => void;
  onSuccess: () => void;
}

export default function TargetListForm({
  departments,
  departmentId,
  list,
  onClose,
  onSuccess,
}: TargetListFormProps) {
  const isEditing = Boolean(list);

  const [name, setName] = useState(list?.name ?? "");
  const [objective, setObjective] = useState(list?.objective ?? "");
  const [selectedDepartment, setSelectedDepartment] = useState(
    departmentId.toString()
  );

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!name.trim()) {
      setError("List name is required.");
      return;
    }

    try {
      setSaving(true);
      setError(null);

      if (isEditing && list) {
        await targetListService.updateTargetList(list.id, {
          name: name.trim(),
          objective: objective.trim(),
        });
      } else {
        await targetListService.createTargetList(
          Number(selectedDepartment),
          {
            name: name.trim(),
            objective: objective.trim(),
          }
        );
      }

      onSuccess();
      onClose();
    } catch (err) {
      console.error("Error saving target list:", err);
      setError(
        isEditing
          ? "Unable to update target list. Please try again."
          : "Unable to create target list. Please try again."
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="w-full max-w-lg rounded-2xl bg-white shadow-xl">

        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#F0E9DF] px-6 py-5">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-[#FFF2E8] p-2">
              <ClipboardList size={20} className="text-[#D96827]" />
            </div>

            <div>
              <h2 className="font-semibold text-[#29251F]">
                {isEditing ? "Edit target list" : "Create target list"}
              </h2>

              <p className="text-sm text-stone-500">
                {isEditing
                  ? "Update your prospecting list information."
                  : "Organize your prospecting activities."}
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

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-5 p-6">

          <div>
            <label className="mb-2 block text-sm font-medium text-[#29251F]">
              List name *
            </label>

            <input
              type="text"
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="e.g. Technology companies - Q1"
              required
              className="w-full rounded-xl border border-[#EDE5DA] px-4 py-3 text-sm outline-none focus:border-[#F07832]"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-[#29251F]">
              Objective
            </label>

            <textarea
              value={objective}
              onChange={(event) => setObjective(event.target.value)}
              placeholder="Describe the purpose of this prospecting campaign..."
              rows={4}
              className="w-full resize-none rounded-xl border border-[#EDE5DA] px-4 py-3 text-sm outline-none focus:border-[#F07832]"
            />
          </div>

          {!isEditing && (
            <div>
              <label className="mb-2 block text-sm font-medium text-[#29251F]">
                Department *
              </label>

              <select
                value={selectedDepartment}
                onChange={(event) =>
                  setSelectedDepartment(event.target.value)
                }
                required
                className="w-full rounded-xl border border-[#EDE5DA] bg-white px-4 py-3 text-sm outline-none focus:border-[#F07832]"
              >
                {departments.map((department) => (
                  <option key={department.id} value={department.id}>
                    {department.name}
                  </option>
                ))}
              </select>
            </div>
          )}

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
              disabled={saving || !name.trim()}
              className="rounded-xl bg-[#F07832] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#D96827] disabled:opacity-50"
            >
              {saving
                ? "Saving..."
                : isEditing
                ? "Save changes"
                : "Create list"}
            </button>
          </div>

        </form>
      </div>
    </div>
  );
}
