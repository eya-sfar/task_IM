interface PagePlaceholderProps {
  title: string;
  description: string;
}

export default function PagePlaceholder({
  title,
  description,
}: PagePlaceholderProps) {
  return (
    <div className="space-y-3">
      <p className="text-sm font-medium text-[#D96827]">
        PARTNER360 WORKSPACE
      </p>

      <h1 className="text-3xl font-semibold text-[#29251F]">
        {title}
      </h1>

      <p className="text-[#81796F]">{description}</p>

      <div className="mt-8 rounded-xl border border-dashed border-[#D9CFC1] p-10 text-center">
        <p className="font-medium text-[#655D53]">
          This section is being prepared.
        </p>
        <p className="mt-2 text-sm text-[#A39A8E]">
          We'll build this feature step by step.
        </p>
      </div>
    </div>
  );
}