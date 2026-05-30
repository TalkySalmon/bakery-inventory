import { createClient } from "@/lib/supabase/server";
import Link from "next/link";
import { getNextDeliveryDeadline, formatDate } from "@/lib/utils";
import { AlertTriangle, ClipboardList, ShoppingCart, Truck, Package } from "lucide-react";

export default async function DashboardPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  const [
    { data: profile },
    { count: lowStockCount },
    { data: todayCounts },
    { data: locations },
    { count: totalProducts },
  ] = await Promise.all([
    supabase.from("profiles").select("full_name, role").eq("id", user!.id).single(),
    supabase.from("ingredient_inventory")
      .select("*", { count: "exact", head: true })
      .lt("quantity", supabase.from("ingredients").select("reorder_level")),
    supabase.from("stock_counts")
      .select("location_id, counted_by")
      .eq("count_date", new Date().toISOString().split("T")[0]),
    supabase.from("locations").select("id, name, type").order("name"),
    supabase.from("products").select("*", { count: "exact", head: true }).eq("active", true),
  ]);

  // Count locations that have been counted today
  const countedLocationIds = new Set((todayCounts ?? []).map((c) => c.location_id));

  // Get low-stock ingredients
  const { data: lowStock } = await supabase
    .from("ingredient_inventory")
    .select(`quantity, ingredients(name, reorder_level, supplier)`)
    .filter("quantity", "lte", 0)
    .limit(5);

  const delivery = getNextDeliveryDeadline();
  const today = new Date().toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">
          Good {getGreeting()}, {profile?.full_name?.split(" ")[0] ?? "there"}!
        </h1>
        <p className="text-gray-500 text-sm mt-1">{today}</p>
      </div>

      {/* Delivery deadline alert */}
      {delivery.isUrgent && (
        <div className="rounded-xl border border-orange-200 bg-orange-50 p-4 flex items-start gap-3">
          <AlertTriangle className="text-orange-500 mt-0.5 shrink-0" size={20} />
          <div>
            <p className="font-semibold text-orange-800">{delivery.label}</p>
            <p className="text-sm text-orange-700 mt-0.5">
              {delivery.hoursUntil <= 0
                ? "Deadline has passed!"
                : `${delivery.hoursUntil} hours until the deadline — order now!`}
            </p>
            <Link href="/deliveries" className="text-sm font-medium text-orange-700 underline mt-1 inline-block">
              View delivery details →
            </Link>
          </div>
        </div>
      )}

      {/* Quick stats */}
      <div className="grid grid-cols-2 gap-3">
        <div className="card p-4">
          <p className="text-xs text-gray-500 uppercase tracking-wide">Today&apos;s Counts</p>
          <p className="text-2xl font-bold text-gray-900 mt-1">
            {countedLocationIds.size} / {(locations ?? []).length}
          </p>
          <p className="text-xs text-gray-500 mt-0.5">locations done</p>
        </div>

        <div className="card p-4">
          <p className="text-xs text-gray-500 uppercase tracking-wide">Active Products</p>
          <p className="text-2xl font-bold text-gray-900 mt-1">{totalProducts ?? 0}</p>
          <p className="text-xs text-gray-500 mt-0.5">in your menu</p>
        </div>
      </div>

      {/* Quick actions */}
      <div>
        <h2 className="text-sm font-semibold text-gray-700 uppercase tracking-wide mb-3">Quick Actions</h2>
        <div className="grid grid-cols-1 gap-2">
          <Link href="/counts" className="card p-4 flex items-center gap-4 hover:bg-gray-50 active:bg-gray-100 transition-colors">
            <div className="w-10 h-10 rounded-lg bg-blue-100 flex items-center justify-center">
              <ClipboardList className="text-blue-600" size={20} />
            </div>
            <div>
              <p className="font-semibold text-gray-900">Daily Stock Count</p>
              <p className="text-sm text-gray-500">Enter today&apos;s inventory counts</p>
            </div>
          </Link>

          <Link href="/shopping-list" className="card p-4 flex items-center gap-4 hover:bg-gray-50 active:bg-gray-100 transition-colors">
            <div className="w-10 h-10 rounded-lg bg-green-100 flex items-center justify-center">
              <ShoppingCart className="text-green-600" size={20} />
            </div>
            <div>
              <p className="font-semibold text-gray-900">Shopping List</p>
              <p className="text-sm text-gray-500">
                {(lowStockCount ?? 0) > 0
                  ? `${lowStockCount} items at or below reorder level`
                  : "Check what needs to be ordered"}
              </p>
            </div>
          </Link>

          <Link href="/deliveries" className="card p-4 flex items-center gap-4 hover:bg-gray-50 active:bg-gray-100 transition-colors">
            <div className="w-10 h-10 rounded-lg bg-orange-100 flex items-center justify-center">
              <Truck className="text-orange-600" size={20} />
            </div>
            <div>
              <p className="font-semibold text-gray-900">Delivery Schedule</p>
              <p className="text-sm text-gray-500">{delivery.label} — {delivery.hoursUntil}h away</p>
            </div>
          </Link>
        </div>
      </div>

      {/* Location count status */}
      <div>
        <h2 className="text-sm font-semibold text-gray-700 uppercase tracking-wide mb-3">Today&apos;s Count Status</h2>
        <div className="space-y-2">
          {(locations ?? []).map((loc) => (
            <div key={loc.id} className="card p-4 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Package size={16} className="text-gray-400" />
                <span className="font-medium text-gray-900">{loc.name}</span>
              </div>
              {countedLocationIds.has(loc.id) ? (
                <span className="badge-green">Counted ✓</span>
              ) : (
                <Link href={`/counts?location=${loc.id}`} className="badge-yellow">
                  Count now
                </Link>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function getGreeting() {
  const h = new Date().getHours();
  if (h < 12) return "morning";
  if (h < 17) return "afternoon";
  return "evening";
}
