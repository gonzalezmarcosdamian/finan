export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-background">
      <main className="pb-20 md:pb-0 md:pl-64">
        <div className="container mx-auto max-w-4xl px-4 py-6">{children}</div>
      </main>
    </div>
  );
}
