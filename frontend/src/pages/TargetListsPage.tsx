
import {
  Plus,
  Search,
  RefreshCw,
  ClipboardList,
  Users,
  Target,
  ArrowRight,
} from "lucide-react";

import { useEffect, useMemo, useState } from "react";

import TargetListForm from "../components/target-lists/TargetListForm";
import TargetListDetails from "../components/target-lists/TargetListDetails";

import { useTargetLists } from "../hooks/useTargetLists";
import { usePartners } from "../hooks/usePartners";
import { departmentService } from "../services/departmentService";

import type { Department } from "../services/departmentService";
import type { TargetList } from "../types/targetList";

export default function TargetListsPage() {
  const [departments, setDepartments] = useState<Department[]>([]);
  const [departmentId, setDepartmentId] = useState<number | null>(null);
  const [search, setSearch] = useState("");
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [departmentError, setDepartmentError] = useState<string | null>(null);

  const {
    targetLists,
    selectedList,
    items,
    itemsLoading,
    loading,
    error,
    fetchTargetLists,
    selectList,
    clearSelection,
    addPartner,
    updateItem,
    removePartner,
    updateListStatus,
    refreshTargetList,
  } = useTargetLists(departmentId);

  const { partners } = usePartners();

  // Load departments once when the page mounts
  useEffect(() => {
    const loadDepartments = async () => {
      try {
        setDepartmentError(null);

        const data = await departmentService.getDepartments();

        setDepartments(data);

        if (data.length > 0) {
          setDepartmentId(data[0].id);
        }
      } catch (err) {
        console.error("Error loading departments:", err);
        setDepartmentError("Impossible de charger les départements.");
      }
    };

    void loadDepartments();
  }, []);

  // Clear selected list when department changes
  useEffect(() => {
    clearSelection();
  }, [departmentId, clearSelection]);

  // Filter lists by search
  const filteredLists = useMemo(() => {
    return targetLists.filter((list) =>
      list.name.toLowerCase().includes(search.toLowerCase())
    );
  }, [targetLists, search]);

  const totalLists = targetLists.length;

  const activeLists = targetLists.filter(
    (list) => list.status === "active"
  ).length;

  const handleSelectList = (list: TargetList) => {
    void selectList(list);
  };

  // If a list is selected, display its details
  if (selectedList) {
    return (
      <div className="space-y-6">
        {error && (
          <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-600">
            {error}
          </div>
        )}

        <TargetListDetails
          list={selectedList}
          items={items}
          loading={itemsLoading}
          partners={partners}
          departments={departments}
          onEditSuccess={() => {
            void refreshTargetList(selectedList.id);
          }}
          onAddPartner={async (data) => {
            await addPartner(data);
          }}
          onUpdateItem={async (itemId, data) => {
            await updateItem(itemId, data);
          }}
          onRemovePartner={async (partnerId) => {
            await removePartner(partnerId);
          }}
          onUpdateStatus={async (status) => {
            await updateListStatus(selectedList.id, status);
          }}

          onBack={clearSelection}
        />
      </div>
    );
  }

  return (
    <div className="space-y-8">

      {/* Page heading */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-sm font-medium uppercase tracking-[0.18em] text-orange-600">
            Partner management
          </p>

          <h1 className="mt-2 text-3xl font-semibold tracking-tight text-[#29251F]">
            Target Lists
          </h1>

          <p className="mt-2 text-sm text-stone-500">
            Organize prospects and coordinate your department's outreach.
          </p>
        </div>

        <button
          type="button"
          disabled={departmentId === null}
          onClick={() => setShowCreateForm(true)}
          className="inline-flex items-center gap-2 rounded-xl bg-[#F07832] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#D96827] disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Plus size={18} />
          New target list
        </button>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">

        <div className="rounded-2xl border border-[#F0E9DF] bg-white p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm text-stone-500">Total lists</p>
            <ClipboardList size={20} className="text-[#F07832]" />
          </div>

          <p className="mt-3 text-3xl font-semibold text-[#29251F]">
            {totalLists}
          </p>
        </div>

        <div className="rounded-2xl border border-[#F0E9DF] bg-white p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm text-stone-500">Active lists</p>
            <Target size={20} className="text-[#718568]" />
          </div>

          <p className="mt-3 text-3xl font-semibold text-[#718568]">
            {activeLists}
          </p>
        </div>

        <div className="rounded-2xl border border-[#F0E9DF] bg-white p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm text-stone-500">Available partners</p>
            <Users size={20} className="text-[#D96827]" />
          </div>

          <p className="mt-3 text-3xl font-semibold text-[#29251F]">
            {partners.length}
          </p>
        </div>

      </div>

      {/* Department selector */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="font-semibold text-[#29251F]">
            Prospecting lists
          </h2>

          <p className="mt-1 text-sm text-stone-500">
            Select a department to view its lists.
          </p>
        </div>

        <select
          value={departmentId ?? ""}
          onChange={(event) =>
            setDepartmentId(
              event.target.value ? Number(event.target.value) : null
            )
          }
          disabled={departments.length === 0}
          className="rounded-xl border border-[#EDE5DA] bg-white px-4 py-3 text-sm outline-none focus:border-[#F07832] disabled:opacity-50"
        >
          {departments.length === 0 && (
            <option value="">No departments available</option>
          )}

          {departments.map((department) => (
            <option key={department.id} value={department.id}>
              {department.name}
            </option>
          ))}
        </select>
      </div>

      {departmentError && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-600">
          {departmentError}
        </div>
      )}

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
            placeholder="Search target lists..."
            className="w-full rounded-xl border border-[#EDE5DA] bg-white py-3 pl-11 pr-4 text-sm outline-none transition focus:border-[#F07832]"
          />
        </div>

        <button
          type="button"
          onClick={() => void fetchTargetLists()}
          disabled={departmentId === null || loading}
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#EDE5DA] bg-white px-4 py-3 text-sm font-medium text-stone-600 transition hover:bg-[#FFF7F0] disabled:opacity-50"
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>

      {/* Target lists directory */}
      <div className="overflow-hidden rounded-2xl border border-[#F0E9DF] bg-white">

        <div className="border-b border-[#F0E9DF] px-6 py-5">
          <h2 className="font-semibold text-[#29251F]">
            Target list directory
          </h2>

          <p className="mt-1 text-sm text-stone-500">
            {filteredLists.length} result(s)
          </p>
        </div>

        {loading ? (
          <div className="p-10 text-center text-sm text-stone-500">
            Loading target lists...
          </div>
        ) : error ? (
          <div className="p-10 text-center">
            <p className="text-sm text-red-600">{error}</p>

            <button
              onClick={() => void fetchTargetLists()}
              className="mt-3 text-sm font-semibold text-[#F07832]"
            >
              Try again
            </button>
          </div>
        ) : departmentId === null ? (
          <div className="p-10 text-center text-sm text-stone-500">
            Select a department to view its target lists.
          </div>
        ) : filteredLists.length === 0 ? (
          <div className="p-12 text-center">
            <ClipboardList
              size={32}
              className="mx-auto text-stone-300"
            />

            <p className="mt-4 font-medium text-[#29251F]">
              No target lists found
            </p>

            <p className="mt-1 text-sm text-stone-500">
              Create your first prospecting list to get started.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-[#F0E9DF]">
            {filteredLists.map((list) => (
              <button
                key={list.id}
                type="button"
                onClick={() => handleSelectList(list)}
                className="flex w-full flex-col justify-between gap-4 px-6 py-5 text-left transition hover:bg-[#FFFCF8] sm:flex-row sm:items-center"
              >
                <div>
                  <h3 className="font-semibold text-[#29251F]">
                    {list.name}
                  </h3>

                  <p className="mt-1 text-sm text-stone-500">
                    {list.objective || "No objective specified"}
                  </p>

                  <p className="mt-2 text-xs text-stone-400">
                    Created on{" "}
                    {new Date(list.created_at).toLocaleDateString()}
                  </p>
                </div>

                <div className="flex items-center gap-3">
                  <span
                    className={`rounded-full px-3 py-1.5 text-xs font-semibold capitalize ${
                      list.status === "active"
                        ? "bg-[#EEF4EA] text-[#718568]"
                        : list.status === "completed"
                        ? "bg-[#FFF2E8] text-[#D96827]"
                        : "bg-stone-100 text-stone-500"
                    }`}
                  >
                    {list.status}
                  </span>

                  <ArrowRight size={18} className="text-stone-400" />
                </div>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Create target list modal */}
      {showCreateForm && departmentId !== null && (
        <TargetListForm
          departments={departments}
          departmentId={departmentId}
          onClose={() => setShowCreateForm(false)}
          onSuccess={() => {
            void fetchTargetLists();
          }}
        />
      )}

    </div>
  );
}
