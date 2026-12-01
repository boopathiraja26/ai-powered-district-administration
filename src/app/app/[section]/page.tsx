import { Suspense } from "react";
import SectionWorkspace from "./workspace";

async function ResolvedSectionPage({
  params,
}: {
  params: Promise<{ section: string }>;
}) {
  const { section } = await params;
  return <SectionWorkspace section={section} />;
}

export default function SectionPage({
  params,
}: {
  params: Promise<{ section: string }>;
}) {
  return (
    <Suspense
      fallback={
        <main className="p-6 text-sm text-[#64748b]" aria-live="polite">
          Loading workspace...
        </main>
      }
    >
      <ResolvedSectionPage params={params} />
    </Suspense>
  );
}
