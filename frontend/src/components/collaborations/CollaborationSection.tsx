
import { Handshake, RefreshCw } from "lucide-react";
import { useCollaborations } from "../../hooks/useCollaborations";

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

  if (loading) {
    return (
      <div className="py-10 text-center text-sm text-stone-500">
        Loading collaborations...
      </div>
    );
  }

  if (error) {
    return (
      <div className="py-10 text-center">
        <p className="text-sm text-red-600">{error}</p>
        <button
          onClick={loadCollaborations}
          className="mt-3 inline-flex items-center gap-2 text-sm font-semibold text-[#F07832]"
        >
          <RefreshCw size={15} />
          Try again
        </button>
      </div>
    );
  }

  if (collaborations.length === 0) {
    return (
      <div className="rounded-2xl border border-[#F0E9DF] bg-white p-10 text-center">
        <Handshake size={32} className="mx-auto text-stone-300" />
        <h3 className="mt-4 font-semibold text-[#29251F]">
          No collaborations yet
        </h3>
        <p className="mt-2 text-sm text-stone-500">
          Collaborations with this partner will appear here.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="font-semibold text-[#29251F]">
            Partner collaborations
          </h3>
          <p className="mt-1 text-sm text-stone-500">
            {collaborations.length} collaboration(s)
          </p>
        </div>

        <button
          onClick={loadCollaborations}
          className="rounded-lg border border-[#EDE5DA] p-2 text-stone-500 hover:bg-[#FFF7F0]"
          title="Refresh"
        >
          <RefreshCw size={16} />
        </button>
      </div>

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
    </div>
  );
}
