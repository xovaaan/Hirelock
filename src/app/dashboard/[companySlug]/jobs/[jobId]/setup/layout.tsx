import Link from "next/link";
import SetupNavClient from "./SetupNavClient";

export default function SetupLayout({
  params,
  children,
}: {
  params: Promise<{ companySlug: string; jobId: string }>;
  children: React.ReactNode;
}) {
  return (
    <div className="flex h-full w-full bg-white font-sans">
      {/* Sub-navigation for Job Setup */}
      <aside className="w-56 border-r border-gray-100 bg-white flex flex-col shrink-0 overflow-y-auto">
        <SetupNavClient />
      </aside>

      {/* Main Content Area for Setup Tabs */}
      <main className="flex-1 overflow-y-auto bg-white p-8 lg:p-12">
        <div className="max-w-4xl mx-auto">
          {children}
        </div>
      </main>
    </div>
  );
}
