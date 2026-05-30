"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { ShoppingCart, AlertTriangle, Check } from "lucide-react";

type Item = {
  id: string; name: string; supplier: string; unit: string;
  reorder_level: number; order_qty: number; on_hand: number;
};

const SUPPLIER_LABELS: Record<string, string> = {
  costco: "Costco", meijer: "Meijer", restaurant_depot: "Restaurant Depot",
  gordons_webstaurant: "Gordon's / Webstaurant", other: "Other",
};

const SUPPLIER_ORDER = ["costco", "meijer", "restaurant_depot", "gordons_webstaurant", "other"];

export default function ShoppingListPage() {
  const supabase = createClient();
  const [items, setItems] = useState<Item[]>([]);
  const [checked, setChecked] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(true);
  const [showAll, setShowAll] = useState(false);

  useEffect(() => {
    async function load() {
      const { data: ings } = await supabase
        .from("ingredients")
        .select("id, name, supplier, unit, reorder_level, order_qty")
        .eq("active", true)
        .order("name");

      const { data: inv } = await supabase
        .from("ingredient_inventory")
        .select("ingredient_id, quantity");

      // Sum quantities across all locations
      const qtyMap: Record<string, number> = {};
      (inv ?? []).forEach((i) => {
        qtyMap[i.ingredient_id] = (qtyMap[i.ingredient_id] ?? 0) + i.quantity;
      });

      const enriched = (ings ?? []).map((ing) => ({
        ...ing,
        on_hand: qtyMap[ing.id] ?? 0,
      }));

      setItems(enriched);
      setLoading(false);
    }
    load();
  }, []);

  const lowItems = items.filter((i) => i.reorder_level > 0 && i.on_hand <= i.reorder_level);
  const display = showAll ? items : lowItems;

  const grouped = SUPPLIER_ORDER.reduce<Record<string, Item[]>>((acc, s) => {
    const list = display.filter((i) => i.supplier === s);
    if (list.length) acc[s] = list;
    return acc;
  }, {});

  function toggleCheck(id: string) {
    setChecked((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Shopping List</h1>
        <p className="text-gray-500 text-sm mt-1">
          {lowItems.length > 0
            ? `${lowItems.length} ingredient${lowItems.length !== 1 ? "s" : ""} at or below reorder level`
            : "All ingredients are stocked up!"}
        </p>
      </div>

      {/* Toggle */}
      <div className="flex rounded-lg border border-gray-200 overflow-hidden">
        <button
          onClick={() => setShowAll(false)}
          className={`flex-1 py-2 text-sm font-medium transition-colors ${!showAll ? "bg-brand-600 text-white" : "bg-white text-gray-600"}`}
        >
          Needs Ordering ({lowItems.length})
        </button>
        <button
          onClick={() => setShowAll(true)}
          className={`flex-1 py-2 text-sm font-medium transition-colors ${showAll ? "bg-brand-600 text-white" : "bg-white text-gray-600"}`}
        >
          All Ingredients ({items.length})
        </button>
      </div>

      {loading ? (
        <div className="text-center py-12 text-gray-400">Loading…</div>
      ) : Object.keys(grouped).length === 0 ? (
        <div className="card p-8 text-center">
          <ShoppingCart size={40} className="mx-auto text-gray-300 mb-3" />
          <p className="text-gray-500">
            {showAll ? "No ingredients found." : "Nothing needs ordering right now — great job!"}
          </p>
        </div>
      ) : (
        Object.entries(grouped).map(([supplier, supplierItems]) => (
          <div key={supplier} className="card overflow-hidden">
            <div className="px-4 py-3 bg-gray-50 border-b border-gray-100 flex items-center justify-between">
              <h2 className="font-semibold text-gray-700">{SUPPLIER_LABELS[supplier]}</h2>
              <span className="badge-gray">{supplierItems.length} items</span>
            </div>
            <div className="divide-y divide-gray-50">
              {supplierItems.map((item) => {
                const isChecked = checked.has(item.id);
                const isLow = item.reorder_level > 0 && item.on_hand <= item.reorder_level;
                return (
                  <div
                    key={item.id}
                    className={`flex items-center gap-3 px-4 py-3 ${isChecked ? "opacity-50" : ""}`}
                    onClick={() => toggleCheck(item.id)}
                  >
                    <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center shrink-0 ${isChecked ? "bg-green-500 border-green-500" : "border-gray-300"}`}>
                      {isChecked && <Check size={12} className="text-white" />}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <p className={`font-medium text-gray-900 ${isChecked ? "line-through" : ""}`}>
                          {item.name}
                        </p>
                        {isLow && !isChecked && (
                          <AlertTriangle size={14} className="text-red-500 shrink-0" />
                        )}
                      </div>
                      <p className="text-xs text-gray-500">
                        On hand: {item.on_hand} {item.unit}
                        {item.reorder_level > 0 && ` · Reorder at: ${item.reorder_level}`}
                        {item.order_qty > 0 && ` · Order: ${item.order_qty}`}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ))
      )}

      {checked.size > 0 && (
        <div className="card p-4 bg-green-50 border-green-200">
          <p className="text-sm text-green-700 font-medium">
            {checked.size} item{checked.size !== 1 ? "s" : ""} checked off
          </p>
          <button
            onClick={() => setChecked(new Set())}
            className="text-sm text-green-600 underline mt-1"
          >
            Clear all checks
          </button>
        </div>
      )}
    </div>
  );
}
