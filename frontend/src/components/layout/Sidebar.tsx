import { NavLink } from "react-router-dom";
import {
  LayoutDashboard,
  Building2,
  Users,
  Target,
  Handshake,
  FileSpreadsheet,
  ChartNoAxesCombined,
  Settings,
} from "lucide-react";

import type { NavItem } from "../../types/navigation";

const navItems: NavItem[] = [
  { label: "Overview", path: "/", icon: LayoutDashboard },
  { label: "Partners", path: "/partners", icon: Building2 },
  { label: "Contacts", path: "/contacts", icon: Users },
  { label: "Target Lists", path: "/target-lists", icon: Target },
  { label: "Collaborations", path: "/collaborations", icon: Handshake },
  { label: "Imports", path: "/imports", icon: FileSpreadsheet },
  { label: "Analytics", path: "/analytics", icon: ChartNoAxesCombined },
];

export default function Sidebar() {
  return (
    <aside className="flex h-screen w-64 flex-col border-r border-[#EAE3D9] bg-[#F8F4ED] px-5 py-6">
      {/* Logo */}
      <div className="mb-10 flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#F07832] text-xl font-bold text-white">
          P
        </div>

        <div>
          <h1 className="text-lg font-bold tracking-tight text-[#29251F]">
            Partner360
          </h1>
          <p className="text-xs text-[#8A8176]">LC workspace</p>
        </div>
      </div>

      {/* Navigation */}
      <div className="mb-3 text-xs font-semibold uppercase tracking-wider text-[#A39A8E]">
        Workspace
      </div>

      <nav className="flex flex-1 flex-col gap-1">
        {navItems.map((item) => {
          const Icon = item.icon;

          return (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.path === "/"}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-lg px-3 py-3 text-sm transition-colors ${
                  isActive
                    ? "bg-[#FCE7D9] font-semibold text-[#D96827]"
                    : "text-[#655D53] hover:bg-[#EFE8DE]"
                }`
              }
            >
              <Icon size={19} strokeWidth={1.8} />
              <span>{item.label}</span>
            </NavLink>
          );
        })}
      </nav>

      {/* Settings */}
      <NavLink
        to="/settings"
        className={({ isActive }) =>
          `flex items-center gap-3 rounded-lg px-3 py-3 text-sm transition-colors ${
            isActive
              ? "bg-[#FCE7D9] font-semibold text-[#D96827]"
              : "text-[#655D53] hover:bg-[#EFE8DE]"
          }`
        }
      >
        <Settings size={19} strokeWidth={1.8} />
        <span>Settings</span>
      </NavLink>

      {/* Workspace identity */}
      <div className="mt-5 border-t border-[#EAE3D9] pt-5">
        <p className="text-xs text-[#A39A8E]">YOUR WORKSPACE</p>
        <p className="mt-1 text-sm font-semibold text-[#29251F]">
          AIESEC LC BARDO 
        </p>
      </div>
    </aside>
  );
}