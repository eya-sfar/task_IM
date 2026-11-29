
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Search,
  Plus,
  Building2,
  MapPin,
  ArrowUpRight,
} from "lucide-react";

import { usePartners } from "../hooks/usePartners";
import PartnerForm from "../components/partners/PartnerForm";

export default function PartnersPage() {
  const {
    partners,
    pagination,
    loading,
    error,
    loadPartners,
  } = usePartners();

  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);

  const navigate = useNavigate();

  function handleSearch(value: string) {
    setSearch(value);
    loadPartners(value);
  }

  return (
    <div className="space-y-8">

      {/* Page heading */}
      <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
        <div>
          <p className="mb-2 text-xs font-semibold uppercase tracking-[0.2em] text-[#D96827]">
            Relationship management
          </p>

          <h1 className="text-3xl font-semibold tracking-tight text-[#29251F]">
            Partners
          </h1>

          <p className="mt-2 text-sm text-[#81796F]">
            Build and manage your LC's partnership network.
          </p>
        </div>

        <button
          onClick={() => setShowForm(true)}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#F07832] px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#D96827]"
        >
          <Plus size={18} />
          Add partner
        </button>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-[#EAE3D9] bg-white p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm text-[#81796F]">Total partners</p>
            <Building2 size={19} className="text-[#D96827]" />
          </div>

          <p className="mt-3 text-3xl font-semibold text-[#29251F]">
            {pagination?.total ?? partners.length}
          </p>

          <p className="mt-1 text-xs text-[#9A9186]">
            Registered in your network
          </p>
        </div>

        <div className="rounded-2xl border border-[#EAE3D9] bg-white p-5">
          <p className="text-sm text-[#81796F]">Active partners</p>

          <p className="mt-3 text-3xl font-semibold text-[#718568]">
            {partners.filter((partner) => partner.status === "active").length}
          </p>

          <p className="mt-1 text-xs text-[#9A9186]">
            Currently active
          </p>
        </div>

        <div className="rounded-2xl border border-[#EAE3D9] bg-white p-5">
          <p className="text-sm text-[#81796F]">Prospects</p>

          <p className="mt-3 text-3xl font-semibold text-[#D96827]">
            {partners.filter((partner) => partner.status === "prospect").length}
          </p>

          <p className="mt-1 text-xs text-[#9A9186]">
            Potential partnerships
          </p>
        </div>
      </div>

      {/* Search and list */}
      <section className="overflow-hidden rounded-2xl border border-[#EAE3D9] bg-white">

        <div className="flex flex-col justify-between gap-4 border-b border-[#EAE3D9] p-5 sm:flex-row sm:items-center">
          <div>
            <h2 className="font-semibold text-[#29251F]">
              Partner directory
            </h2>

            <p className="mt-1 text-xs text-[#81796F]">
              Explore the organizations in your network.
            </p>
          </div>

          <div className="relative w-full sm:max-w-xs">
            <Search
              size={17}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-[#9A9186]"
            />

            <input
              type="text"
              value={search}
              onChange={(e) => handleSearch(e.target.value)}
              placeholder="Search partners..."
              className="w-full rounded-xl border border-[#EAE3D9] bg-[#FFFDF9] py-3 pl-10 pr-4 text-sm outline-none transition focus:border-[#F07832]"
            />
          </div>
        </div>

        {/* Loading */}
        {loading && (
          <div className="p-12 text-center text-sm text-[#81796F]">
            Loading partners...
          </div>
        )}

        {/* Error */}
        {!loading && error && (
          <div className="p-8 text-center text-sm text-red-600">
            {error}
          </div>
        )}

        {/* Empty state */}
        {!loading && !error && partners.length === 0 && (
          <div className="p-12 text-center">
            <Building2
              size={32}
              className="mx-auto mb-4 text-[#D6C9BA]"
            />

            <h3 className="font-semibold text-[#29251F]">
              No partners found
            </h3>

            <p className="mt-2 text-sm text-[#81796F]">
              {search
                ? "Try another search term."
                : "Start building your network by adding your first partner."}
            </p>
          </div>
        )}

        {/* Partners table */}
        {!loading && !error && partners.length > 0 && (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[700px] text-left">
              <thead className="bg-[#FAF7F2]">
                <tr className="text-xs uppercase tracking-wider text-[#81796F]">
                  <th className="px-6 py-4 font-medium">
                    Partner
                  </th>

                  <th className="px-6 py-4 font-medium">
                    Industry
                  </th>

                  <th className="px-6 py-4 font-medium">
                    Location
                  </th>

                  <th className="px-6 py-4 font-medium">
                    Status
                  </th>

                  <th className="px-6 py-4 font-medium text-right">
                    Details
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-[#F0EBE4]">
                {partners.map((partner) => (
                  <tr
                    key={partner.id}
                    onClick={() =>
                      navigate(`/partners/${partner.id}`)
                    }
                    className="cursor-pointer transition hover:bg-[#FFFAF5]"
                  >
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#FCE7D9]">
                          <Building2
                            size={19}
                            className="text-[#D96827]"
                          />
                        </div>

                        <div>
                          <p className="font-medium text-[#29251F]">
                            {partner.name}
                          </p>

                          <p className="mt-1 text-xs text-[#9A9186]">
                            {partner.partner_type}
                          </p>
                        </div>
                      </div>
                    </td>

                    <td className="px-6 py-4 text-sm text-[#655D53]">
                      {partner.industry || "—"}
                    </td>

                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2 text-sm text-[#655D53]">
                        <MapPin
                          size={15}
                          className="shrink-0 text-[#9A9186]"
                        />

                        {[partner.city, partner.country]
                          .filter(Boolean)
                          .join(", ") || "—"}
                      </div>
                    </td>

                    <td className="px-6 py-4">
                      <span
                        className={`inline-flex rounded-full px-3 py-1 text-xs font-medium capitalize ${
                          partner.status === "active"
                            ? "bg-[#EAF0E6] text-[#718568]"
                            : partner.status === "prospect"
                              ? "bg-[#FFF0E5] text-[#D96827]"
                              : "bg-[#F0EBE4] text-[#81796F]"
                        }`}
                      >
                        {partner.status}
                      </span>
                    </td>

                    <td className="px-6 py-4 text-right">
                      <ArrowUpRight
                        size={18}
                        className="ml-auto text-[#9A9186]"
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Footer */}
        {!loading && !error && partners.length > 0 && (
          <div className="border-t border-[#EAE3D9] px-6 py-4">
            <p className="text-xs text-[#81796F]">
              Showing {partners.length} of {pagination?.total ?? partners.length} partners
            </p>
          </div>
        )}
      </section>

      {/* Reusable partner form */}
      {showForm && (
        <PartnerForm
          onClose={() => setShowForm(false)}
          onSaved={() => loadPartners(search)}
        />
      )}

    </div>
  );
}
