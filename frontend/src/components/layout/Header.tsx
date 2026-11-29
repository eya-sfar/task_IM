import { useLocation } from "react-router-dom";
import { ChevronRight } from "lucide-react";

const pageTitles: Record<string, string> = {
  "/": "Overview",
  "/partners": "Partners",
  "/contacts": "Contacts",
  "/target-lists": "Target Lists",
  "/collaborations": "Collaborations",
  "/imports": "Imports",
  "/analytics": "Analytics",
  "/settings": "Settings",
};

export default function Header() {
  const location = useLocation();

  const currentPage = pageTitles[location.pathname] ?? "Partner360";

  return (
    <header className="flex h-20 items-center justify-between border-b border-[#EAE3D9] bg-[#FFFDF9] px-8">
      <div>
        <div className="flex items-center gap-2 text-xs text-[#A39A8E]">
          <span>Workspace</span>
          <ChevronRight size={14} />
          <span className="text-[#D96827]">{currentPage}</span>
        </div>

        <h2 className="mt-1 text-xl font-semibold text-[#29251F]">
          {currentPage}
        </h2>
      </div>

      <div className="flex items-center gap-3">
        <div className="text-right">
          <p className="text-sm font-semibold text-[#29251F]">LC Member</p>
          <p className="text-xs text-[#8A8176]">Workspace account</p>
        </div>

        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#FCE7D9] font-semibold text-[#D96827]">
          LC
        </div>
      </div>
    </header>
  );
}