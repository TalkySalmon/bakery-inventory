"use client";

import { useEffect, useState, useCallback } from "react";
import { createClient } from "@/lib/supabase/client";
import { Check, ChevronDown } from "lucide-react";

type Location = { id: string; name: string };
type Product = { id: string; name: string; category: string };
type CountMap = Record<string, number | "">;

const CATEGORY_ORDER = [
  "bars", "brownies", "cake_slices", "cookies",
  "frozen_items", "frozen_take_bake", "mini_cakes", "other",
];

const CATEGORY_LABELS: Record<string, string> = {
  bars: "Bars",
  brownies: "Brownies",
  cake_slices: "Cake Slices",
  cookies: "Cookies",
  frozen_items: "Frozen Items",
  frozen_take_bake: "Frozen Take & Bake",
  mini_cakes: "Mini Cakes",
  other: "Other",
};

export default function CountsPage() {
  const supabase = createClient();
  const [locations, setLocations] = useState<Location[]>([]);
  const [selectedLocation, setSelectedLocation] = useState("");
  const [products, setProducts] = useState<Product[]>([]);
  const [counts, setCounts] = useState<CountMap>({});
  const [existingCounts, setExistingCounts] = useState<CountMap>({});
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [notes, setNotes] = useState("");

  useEffect(() => {
    async function load() {
      const [{ data: locs }, { data: prods }] = await Promise.all([
        supabase.from("locations").select("id, name").order("name"),
        supabase.from("products").select("id, name, category").eq("active", true).order("name"),
      ]);
      setLocations(locs ?? []);
      setProducts(prods ?? []);
      if (locs && locs.length > 0) setSelectedLocation(locs[0].id);
    }
    load();
  }, []);

  const loadTodayCounts = useCallback(async (locationId: string) => {
    const today = new Date().toISOString().split("T")[0];
    const { data } = await supabase
      .from("stock_counts")
      .select("product_id, quantity")
      .eq("location_id", locationId)
      .eq("count_date", today);

    const map: CountMap = {};
    (data ?? []).forEach((c) => { map[c.product_id] = c.quantity; });
    setExistingCounts(map);
    setCounts(map);
  }, [supabase]);

  useEffect(() => {
    if (selectedLocation) loadTodayCounts(selectedLocation);
  }, [selectedLocation, loadTodayCounts]);

  async function saveCount(productId: string, qty: number | "") {
    if (qty === "" || isNaN(Number(qty))) return;
    const { data: { user } } = await supabase.auth.getUser();
    const today = new Date().toISOString().split("T")[0];

    await supabase.from("stock_counts").upsert(
      {
        location_id: selectedLocation,
        product_id: productId,
        count_date: today,
        quantity: Number(qty),
        counted_by: user?.id,
        notes,
      },
      { onConflict: "location_id,product_id,count_date" }
    );

    // Also update the product_inventory table
    await supabase.from("product_inventory").upsert(
      { location_id: selectedLocation, product_id: productId, quantity: Number(qty) },
      { onConflict: "location_id,product_id" }
    );
  }

  async function saveAll() {
    setSaving(true);
    const entries = Object.entries(counts).filter(([, v]) => v !== "");
    await Promise.all(entries.map(([pid, qty]) => saveCount(pid, qty)));
    setSaving(false);
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
    await loadTodayCounts(selectedLocation);
  }

  const grouped = CATEGORY_ORDER.reduce<Record<string, Product[]>>((acc, cat) => {
    const items = products.filter((p) => p.category === cat);
    if (items.length) acc[cat] = items;
    return acc;
  }, {});

  const totalCounted = Object.values(counts).filter((v) => v !== "").length;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Daily Stock Count</h1>
        <p className="text-gray-500 text-sm mt-1">
          {new Date().toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" })}
        </p>
      </div>

      {/* Location selector */}
      <div>
        <label className="label">Location</label>
        <div className="relative">
          <select
            className="input appearance-none pr-10"
            value={selectedLocation}
            onChange={(e) => setSelectedLocation(e.target.value)}
          >
            {locations.map((l) => (
              <option key={l.id} value={l.id}>{l.name}</option>
            ))}
          </select>
          <ChevronDown size={16} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
        </div>
      </div>

      {/* Progress */}
      <div className="card p-4">
        <div className="flex justify-between text-sm mb-2">
          <span className="text-gray-600">Progress</span>
          <span className="font-medium">{totalCounted} / {products.length} items</span>
        </div>
        <div className="w-full bg-gray-100 rounded-full h-2">
          <div
            className="bg-brand-500 h-2 rounded-full transition-all"
            style={{ width: `${products.length ? (totalCounted / products.length) * 100 : 0}%` }}
          />
        </div>
      </div>

      {/* Product count form by category */}
      {Object.entries(grouped).map(([cat, items]) => (
        <div key={cat} className="card overflow-hidden">
          <div className="px-4 py-3 bg-gray-50 border-b border-gray-100">
            <h2 className="font-semibold text-gray-700">{CATEGORY_LABELS[cat] ?? cat}</h2>
          </div>
          <div className="divide-y divide-gray-50">
            {items.map((p) => (
              <div key={p.id} className="flex items-center gap-3 px-4 py-3">
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-gray-900 text-sm">{p.name}</p>
                  {existingCounts[p.id] !== undefined && (
                    <p className="text-xs text-gray-400">Last saved: {existingCounts[p.id]}</p>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  <input
                    type="number"
                    min="0"
                    className="w-20 text-center rounded-lg border border-gray-300 px-2 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
                    placeholder="0"
                    value={counts[p.id] ?? ""}
                    onChange={(e) => {
                      const v = e.target.value === "" ? "" : Number(e.target.value);
                      setCounts((prev) => ({ ...prev, [p.id]: v }));
                    }}
                    onBlur={(e) => {
                      const v = e.target.value;
                      if (v !== "") saveCount(p.id, Number(v));
                    }}
                  />
                  {counts[p.id] !== undefined && counts[p.id] !== "" && (
                    <Check size={16} className="text-green-500 shrink-0" />
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      ))}

      {/* Notes */}
      <div>
        <label className="label">Notes (optional)</label>
        <textarea
          className="input resize-none"
          rows={3}
          placeholder="Any notes about today's count…"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
        />
      </div>

      {/* Save button */}
      <button
        onClick={saveAll}
        disabled={saving || totalCounted === 0}
        className="btn-primary w-full py-3 text-base"
      >
        {saving ? "Saving…" : saved ? "✓ Saved!" : `Save All Counts (${totalCounted} items)`}
      </button>
    </div>
  );
}
