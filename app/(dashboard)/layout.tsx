import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { Nav, BottomNav } from "@/components/nav";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const { data: profile } = await supabase
    .from("profiles")
    .select("full_name, role")
    .eq("id", user.id)
    .single();

  return (
    <div className="min-h-screen">
      <Nav
        userEmail={user.email ?? ""}
        userName={profile?.full_name ?? ""}
      />

      {/* Page content — pushed right on desktop, padded top on mobile */}
      <main className="lg:ml-64 pt-14 lg:pt-0 pb-16 lg:pb-0 min-h-screen">
        <div className="max-w-5xl mx-auto px-4 py-6">
          {children}
        </div>
      </main>

      <BottomNav />
    </div>
  );
}
