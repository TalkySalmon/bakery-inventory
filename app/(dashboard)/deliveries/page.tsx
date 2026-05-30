"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { Truck, Clock, AlertTriangle } from "lucide-react";
import { getNextDeliveryDeadline } from "@/lib/utils";

type Ingredient = {
  id: string; name: string; supplier: string; unit: string;
  reorder_level: number; scheduled_delivery: boolean; on_hand: number;
};

const SUPPLIER_LABELS: Record<string, string> = {
  costco: "Costco", meijer: "Meijer", restaurant_depot: "Restaurant Depot",
  gordons_webstaurant: "Gordon's / Webstaurant", other: "Other",
};

export default function DeliveriesPage() {
  const supabase = createClient();
  const [items, setItems] = useState<Ingredient[]>([]);
  const [loading, setLoading] = useState(true);
  const deadline = getNextDeliveryDeadline();

  useEffect(() => {
    async function load() {
      const [{ data: ings }, { data: inv }] = await Promise.all([
        supabase.from("ingredients").select("id, name, supplier, unit, reorder_level, scheduled_delivery").eq("active", true).order("supplier").order("name"),
        supabase.from("ingredient_inventory").select("ingredient_id, quantity"),
      ]);

      const qtyMap: Record<string, number> = {};
      (inv ?? []).forEach((i) => {
        qtyMap[i.ingredient_id] = (qtyMap[i.ingredient_id] ?? 0) + i.quantity;
      });

      setItems((ings ?? []).map((i) => ({ ...i, on_hand: qtyMap[i.id] ?? 0 })));
      setLoading(false);
    }
    load();
  }, []);

  async function toggleScheduled(id: string, current: boolean) {
    await supabase.from("ingredients").update({ scheduled_delivery: !current }).eq("id", id);
    setItems((prev) => prev.map((i) => i.id === id ? { ...i, scheduled_delivery: !current } : i));
  }

  const scheduledItems = items.filter((i) => i.scheduled_delivery);
  const lowScheduled = scheduledItems.filter((i) => i.reorder_level > 0 && i.on_hand <= i.reorder_level);

  // Group by supplier
  const SUPPLIER_ORDER = ["costco", "meijer", "restaurant_depot", "gordons_webstaurant", "other"];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Delivery Deadlines</h1>
        <p className="text-gray-500 text-sm mt-1">Mondays & Thursdays, must arrive by noon</p>
      </div>

      {/* Countdown card */}
      <div className={`card p-5 ${deadline.isUrgent ? "border-orange-300 bg-orange-50" : "bg-white"}`}>
        <div className="flex items-start gap-3">
          <div className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${deadline.isUrgent ? "bg-orange-100" : "bg-blue-100"}`}>
            {deadline.isUrgent ? (
              <AlertTriangle className="text-orange-500" size={20} />
            ) : (
              <Clock className="text-blue-500" size={20} />
            )}
          </div>
          <div>
            <p className="font-semibold text-gray-900">{deadline.label}</p>
            <p className={`text-2xl font-bold mt-1 ${deadline.isUrgent ? "text-orange-600" : "text-gray-900"}`}>
              {deadline.hoursUntil <= 0
                ? "Deadline passed"
                : deadline.hoursUntil < 48
                  ? `${deadline.hoursUntil} hours`
                  : `${Math.floor(deadline.hoursUntil / 24)} days`}
            </p>
            <p className="text-sm text-gray-500 mt-1">until the deadline</p>
          </div>
        </div>

        {lowScheduled.length > 0 && (
          <div className="mt-4 pt-4 border-t border-orange-200">
            <p className="text-sm font-semibold text-orange-800 mb-2">
              {lowScheduled.length} scheduled item{lowScheduled.length !== 1 ? "s" : ""} low in stock:
            </p>
            {lowScheduled.map((i) => (
              <div key={i.id} className="flex items-center justify-between text-sm py-1">
                <span className="text-orange-800">{i.name}</span>
                <span className="text-orange-600 font-medium">{i.on_hand} {i.unit} left</span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Scheduled ingredients */}
      <div>
        <h2 className="text-sm font-semibold text-gray-700 uppercase tracking-wide mb-3">
          Items on Mon/Thu Delivery ({scheduledItems.length})
        </h2>

        {scheduledItems.length === 0 ? (
          <div className="card p-6 text-center text-gray-400">
            <Truck size={32} className="mx-auto mb-2" />
            <p>No items marked for scheduled delivery yet.</p>
            <p className="text-sm mt-1">Mark ingredients below to add them.</p>
          </div>
        ) : (
          <div className="card overflow-hidden">
            <div className="divide-y divide-gray-50">
              {SUPPLIER_ORDER.flatMap((s) => {
                const group = scheduledItems.filter((i) => i.supplier === s);
                if (!group.length) return [];
                return [
                  <div key={`header-${s}`} className="px-4 py-2 bg-gray-50 text-xs font-semibold text-gray-500 uppercase tracking-wide">
                    {SUPPLIER_LABELS[s]}
                  </div>,
                  ...group.map((i) => (
                    <div key={i.id} className="flex items-center gap-3 px-4 py-3">
                      <div className="flex-1">
                        <p className="font-medium text-gray-900 text-sm">{i.name}</p>
                        <p className="text-xs text-gray-500">
                          On hand: {i.on_hand} {i.unit}
                          {i.reorder_level > 0 && ` · Reorder at: ${i.reorder_level}`}
                        </p>
                      </div>
                      {i.reorder_level > 0 && i.on_hand <= i.reorder_level && (
                        <span className="badge-red">Low</span>
                      )}
                      <button
                        onClick={() => toggleScheduled(i.id, i.scheduled_delivery)}
                        className="text-xs text-red-600 hover:text-red-800 underline shrink-0"
                      >
                        Remove
                      </button>
                    </div>
                  ))
                ];
              })}
            </div>
          </div>
        )}
      </div>

      {/* All ingredients — toggle scheduled delivery */}
      <div>
        <h2 className="text-sm font-semibold text-gray-700 uppercase tracking-wide mb-3">
          All Ingredients — Mark for Scheduled Delivery
        </h2>
        <div className="card overflow-hidden">
          <div className="divide-y divide-gray-50">
            {items.filter((i) => !i.scheduled_delivery).map((i) => (
              <div key={i.id} className="flex items-center gap-3 px-4 py-3">
                <div className="flex-1">
                  <p className="font-medium text-gray-900 text-sm">{i.name}</p>
                  <p className="text-xs text-gray-500">{SUPPLIER_LABELS[i.supplier]}</p>
                </div>
                <button
                  onClick={() => toggleScheduled(i.id, i.scheduled_delivery)}
                  className="text-xs text-brand-600 hover:text-brand-800 underline shrink-0"
                >
                  + Add to Mon/Thu
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
