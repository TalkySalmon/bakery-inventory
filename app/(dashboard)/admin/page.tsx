import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import AdminClient from "./AdminClient";

export default async function AdminPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const { data: profile } = await supabase.from("profiles").select("role").eq("id", user.id).single();

  if (profile?.role !== "manager") {
    return (
      <div className="text-center py-16">
        <p className="text-gray-500">You need manager access to view this page.</p>
      </div>
    );
  }

  const { data: staffRaw } = await supabase
    .from("profiles")
    .select("id, full_name, role, location_id, created_at, locations(name)")
    .order("created_at");

  const staff = (staffRaw ?? []) as Array<{
    id: string;
    full_name: string;
    role: string;
    location_id: string | null;
    created_at: string;
    locations: { name: string } | null;
  }>;

  const { data: locations } = await supabase.from("locations").select("id, name").order("name");

  return <AdminClient staff={staff} locations={locations ?? []} />;
}
