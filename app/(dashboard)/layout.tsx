import { Header } from "@/components/layout/Header";
import { Sidebar } from "@/components/layout/Sidebar";
import { BottomNav } from "@/components/layout/BottomNav";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-background">
      <Sidebar />
      <div className="flex flex-col md:pl-64">
        <Header />
        <main className="flex-1 pb-20 md:pb-0">
          <div className="container mx-auto max-w-4xl px-4 py-6">{children}</div>
        </main>
      </div>
      <BottomNav />
    </div>
  );
}
