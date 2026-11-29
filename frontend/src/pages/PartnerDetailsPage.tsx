
import { useEffect, useState } from "react";
import type { ReactNode } from "react";
import { useParams, Link } from "react-router-dom";
import InteractionsSection from "../components/partners/InteractionSection";
import {
  Building2,
  MapPin,
  Mail,
  Phone,
  Globe,
  ArrowLeft,
  Pencil,
  Users,
  MessageSquare,
  Handshake,
  LayoutDashboard,
} from "lucide-react";
import CollaborationsSection from "../components/collaborations/CollaborationSection";

import { partnerService } from "../services/partnerService";
import type { Partner } from "../types/partner";

import PartnerForm from "../components/partners/PartnerForm";
import ContactsSection from "../components/partners/ContactsSection";

type TabType =
  | "overview"
  | "contacts"
  | "interactions"
  | "collaborations";

export default function PartnerDetailsPage() {
  const { id } = useParams<{ id: string }>();

  const [partner, setPartner] = useState<Partner | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showEditForm, setShowEditForm] = useState(false);
  const [activeTab, setActiveTab] = useState<TabType>("overview");

  // Load partner information
  useEffect(() => {
    async function loadPartner() {
      try {
        if (!id || Number.isNaN(Number(id))) {
          throw new Error("Invalid partner ID.");
        }

        setLoading(true);
        setError(null);

        const result = await partnerService.getPartner(Number(id));
        setPartner(result);
      } catch (err) {
        console.error("Error loading partner:", err);
        setError("Unable to load this partner.");
      } finally {
        setLoading(false);
      }
    }

    loadPartner();
  }, [id]);

  // Refresh partner after editing
  async function refreshPartner() {
    if (!partner) return;

    try {
      const updatedPartner = await partnerService.getPartner(partner.id);
      setPartner(updatedPartner);
    } catch (err) {
      console.error("Error refreshing partner:", err);
      setError(
        "Partner was saved, but the updated information could not be loaded."
      );
    }
  }

  // Loading state
  if (loading) {
    return (
      <div className="p-8 text-[#81796F]">
        Loading partner...
      </div>
    );
  }

  // Error state
  if (error || !partner) {
    return (
      <div className="p-8">
        <p className="text-red-600">
          {error || "Partner not found."}
        </p>

        <Link
          to="/partners"
          className="mt-4 inline-block text-[#D96827]"
        >
          Back to partners
        </Link>
      </div>
    );
  }

  const tabs = [
    {
      id: "overview" as const,
      label: "Overview",
      icon: LayoutDashboard,
    },
    {
      id: "contacts" as const,
      label: "Contacts",
      icon: Users,
    },
    {
      id: "interactions" as const,
      label: "Interactions",
      icon: MessageSquare,
    },
    {
      id: "collaborations" as const,
      label: "Collaborations",
      icon: Handshake,
    },
  ];

  return (
    <div className="space-y-8">

      {/* Back navigation */}
      <Link
        to="/partners"
        className="inline-flex items-center gap-2 text-sm text-[#81796F] transition hover:text-[#D96827]"
      >
        <ArrowLeft size={16} />
        Back to partners
      </Link>

      {/* Partner header */}
      <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
        <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-[#FCE7D9]">
          <Building2 size={30} className="text-[#D96827]" />
        </div>

        <div className="flex-1">
          <h1 className="text-3xl font-semibold text-[#29251F]">
            {partner.name}
          </h1>

          <p className="mt-1 text-sm text-[#81796F]">
            {partner.industry || "No industry specified"}
            {" · "}
            {partner.city || "Unknown city"}
            {partner.country ? `, ${partner.country}` : ""}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <span className="w-fit rounded-full bg-[#FFF0E5] px-4 py-2 text-sm font-medium capitalize text-[#D96827]">
            {partner.status}
          </span>

          <button
            onClick={() => setShowEditForm(true)}
            className="inline-flex items-center gap-2 rounded-xl bg-[#F07832] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#D96827]"
          >
            <Pencil size={16} />
            Edit partner
          </button>
        </div>
      </div>

      {/* Navigation tabs */}
      <div className="border-b border-[#EAE3D9]">
        <div className="flex gap-2 overflow-x-auto">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;

            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex shrink-0 items-center gap-2 border-b-2 px-4 py-3 text-sm font-medium transition ${
                  isActive
                    ? "border-[#F07832] text-[#D96827]"
                    : "border-transparent text-[#81796F] hover:text-[#29251F]"
                }`}
              >
                <Icon size={17} />
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Tab content */}
      <div className="min-h-[300px]">

        {/* OVERVIEW */}
        {activeTab === "overview" && (
          <section className="rounded-2xl border border-[#EAE3D9] bg-white p-6">

            <div className="mb-6">
              <h2 className="text-lg font-semibold text-[#29251F]">
                Organization information
              </h2>

              <p className="mt-1 text-sm text-[#81796F]">
                Main information about this partner.
              </p>
            </div>

            <div className="grid gap-6 sm:grid-cols-2">
              <InfoItem
                icon={<Building2 size={18} />}
                label="Partner type"
                value={partner.partner_type}
              />

              <InfoItem
                icon={<Mail size={18} />}
                label="Email"
                value={partner.email}
              />

              <InfoItem
                icon={<Phone size={18} />}
                label="Phone"
                value={partner.phone}
              />

              <InfoItem
                icon={<Globe size={18} />}
                label="Website"
                value={partner.website}
              />

              <InfoItem
                icon={<MapPin size={18} />}
                label="Location"
                value={[
                  partner.address,
                  partner.city,
                  partner.country,
                ]
                  .filter(Boolean)
                  .join(", ")}
              />

              <InfoItem
                icon={<Building2 size={18} />}
                label="Legal name"
                value={partner.legal_name}
              />
            </div>

            {/* Description */}
            <div className="mt-8 border-t border-[#EAE3D9] pt-6">
              <h3 className="mb-2 text-sm font-semibold text-[#29251F]">
                Description
              </h3>

              <p className="text-sm leading-6 text-[#81796F]">
                {partner.description || "No description available yet."}
              </p>
            </div>
          </section>
        )}

        {/* CONTACTS */}
        {activeTab === "contacts" && (
          <ContactsSection partnerId={partner.id} />
        )}

        {/* INTERACTIONS - TO IMPLEMENT */}
       {activeTab === "interactions" && (
            <InteractionsSection partnerId={partner.id} />
            )}

        {/* COLLABORATIONS - TO IMPLEMENT */}
        {activeTab === "collaborations" && (
            <CollaborationsSection partnerId={partner.id} />
        )}
      </div>

      {/* Edit partner modal */}
      {showEditForm && (
        <PartnerForm
          partner={partner}
          onClose={() => setShowEditForm(false)}
          onSaved={refreshPartner}
        />
      )}

    </div>
  );
}

// Reusable information item
interface InfoItemProps {
  icon: ReactNode;
  label: string;
  value: string | null | undefined;
}

function InfoItem({ icon, label, value }: InfoItemProps) {
  return (
    <div className="flex items-start gap-3">
      <div className="rounded-lg bg-[#FFF5ED] p-2 text-[#D96827]">
        {icon}
      </div>

      <div>
        <p className="text-xs uppercase tracking-wide text-[#9A9186]">
          {label}
        </p>

        <p className="mt-1 text-sm font-medium text-[#29251F]">
          {value || "Not provided"}
        </p>
      </div>
    </div>
  );
}

// Temporary section for features not yet integrated
interface ComingSoonSectionProps {
  icon: ReactNode;
  title: string;
  description: string;
}

function ComingSoonSection({
  icon,
  title,
  description,
}: ComingSoonSectionProps) {
  return (
    <div className="flex min-h-[300px] flex-col items-center justify-center rounded-2xl border border-dashed border-[#EAE3D9] bg-white px-6 text-center">
      <div className="mb-4 rounded-2xl bg-[#FFF0E5] p-4 text-[#D96827]">
        {icon}
      </div>

      <h2 className="text-xl font-semibold text-[#29251F]">
        {title}
      </h2>

      <p className="mt-2 max-w-md text-sm leading-6 text-[#81796F]">
        {description}
      </p>

      <span className="mt-5 rounded-full bg-[#F5F0EA] px-3 py-1 text-xs font-medium text-[#81796F]">
        Coming soon
      </span>
    </div>
  );
}
