export default function DashboardPage() {
  return (
    <div className="space-y-8">
      <div>
        <p className="text-sm font-medium text-[#D96827]">
          YOUR PARTNERSHIP OVERVIEW
        </p>

        <h1 className="mt-2 text-3xl font-semibold tracking-tight text-[#29251F]">
          Good morning.
        </h1>

        <p className="mt-2 text-[#81796F]">
          Here's what's happening across your LC partnership network.
        </p>
      </div>

      <div className="rounded-2xl bg-[#F07832] p-8 text-white">
        <p className="text-sm font-medium text-orange-50">
          PARTNER NETWORK
        </p>

        <h2 className="mt-3 text-4xl font-bold">Welcome to Partner360</h2>

        <p className="mt-3 max-w-xl text-sm leading-6 text-orange-50">
          Your central space to discover partners, manage relationships,
          track collaborations and build stronger partnerships.
        </p>
      </div>

      <div>
        <h2 className="text-lg font-semibold text-[#29251F]">
          Your workspace
        </h2>

        <p className="mt-1 text-sm text-[#81796F]">
          Your partnership data and activity will appear here.
        </p>
      </div>
    </div>
  );
}