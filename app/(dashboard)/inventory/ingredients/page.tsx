"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { Plus, Search, AlertTriangle } from "lucide-react";
import { SUPPLIERS } from "@/lib/utils";

type Ingredient = {
  id: string; name: string; supplier: string; unit: string;
  reorder_level: number; order_qty: number; scheduled_delivery: boolean;
};
type Location = { id: string; name: string };
type Inventory = Record<string, Record<string, number>>;

const SUPPLIER_LABELS: Record<string, string> = {
  costco: "Costco", meijer: "Meijer", restaurant_depot: "Restaurant Depot",
  gordons_webstaurant: "Gordon's / Webstaurant", other: "Other",
};

export default function IngredientsPage() {
  const supabase = createClient();
  const [ingredients, setIngredients] = useState<Ingredient[]>([]);
  const [locations, setLocations] = useState<Location[]>([]);
  const [inventory, setInventory] = useState<Inventory>({});
  const [search, setSearch] = useState("");
  const [role, setRole] = useState("staff");
  const [showAdd, setShowAdd] = useState(false);
  const [newIng, setNewIng] = useState({ name: "", supplier: "costco", unit: "units", reorder_level: 0, order_qty: 0 });
  const [saving, setSaving] = useState(false);

  async function loadData() {
    const [{ data: ings }, { data: locs }, { data: inv }, { data: { user } }] = await Promise.all([
      supabase.from("ingredients").select("*").order("supplier").order("name"),
      supabase.from("locations").select("id, name").order("name"),
      supabase.from("ingredient_inventory").select("ingredient_id, location_id, quantity"),
      supabase.auth.getUser(),
    ]);

    setIngredients(ings ?? []);
    setLocations(locs ?? []);

    const invMap: Inventory = {};
    (inv ?? []).forEach((i) => {
      if (!invMap[i.ingredient_id]) invMap[i.ingredient_id] = {};
      invMap[i.ingredient_id][i.location_id] = i.quantity;
    });
    setInventory(invMap);

    if (user) {
      const { data: profile } = await supabase.from("profiles").select("role").eq("id", user.id).single();
      setRole(profile?.role ?? "staff");
    }
  }

  useEffect(() => { loadData(); }, []);

  async function updateQty(ingId: string, locationId: string, qty: number) {
    setInventory((prev) => ({
      ...prev,
      [ingId]: { ...(prev[ingId] ?? {}), [locationId]: qty },
    }));
    await supabase.from("ingredient_inventory").upsert(
      { ingredient_id: ingId, location_id: locationId, quantity: qty },
      { onConflict: "ingredient_id,location_id" }
    );
  }

  async function addIngredient() {
    if (!newIng.name.trim()) return;
    setSaving(true);
    await supabase.from("ingredients").insert(newIng);
    await loadData();
    setNewIng({ name: "", supplier: "costco", unit: "units", reorder_level: 0, order_qty: 0 });
    setShowAdd(false);
    setSaving(false);
  }

  const filtered = ingredients.filter((i) =>
    i.name.toLowerCase().includes(search.toLowerCase())
  );

  const supplierOrder = ["costco", "meijer", "restaurant_depot", "gordons_webstaurant", "other"];
  const grouped = supplierOrder.reduce<Record<string, Ingredient[]>>((acc, s) => {
    const items = filtered.filter((i) => i.supplier === s);
    if (items.length) acc[s] = items;
    return acc;
  }, {});

  function isLow(ing: Ingredient): boolean {
    const totalQty = Object.values(inventory[ing.id] ?? {}).reduce((a, b) => a + b, 0);
    return ing.reorder_level > 0 && totalQty <= ing.reorder_level;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">Ingredients</h1>
        {role === "manager" && (
          <button onClick={() => setShowAdd(true)} className="btn-primary">
            <Plus size={16} /> Add
          </button>
        )}
      </div>

      {/* Add ingredient modal */}
      {showAdd && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 p-4">
          <div className="card w-full max-w-sm p-5 space-y-4">
            <h2 className="font-bold text-gray-900">Add Ingredient</h2>
            <div>
              <label className="label">Name</label>
              <input className="input" value={newIng.name} onChange={(e) => setNewIng((p) => ({ ...p, name: e.target.value }))} autoFocus />
            </div>
            <div>
              <label className="label">Supplier</label>
              <select className="input" value={newIng.supplier} onChange={(e) => setNewIng((p) => ({ ...p, supplier: e.target.value }))}>
                {SUPPLIERS.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
              </select>
            </div>
            <div className="grid grid-cols-3 gap-2">
              <div>
                <label className="label">Unit</label>
                <input className="input" value={newIng.unit} onChange={(e) => setNewIng((p) => ({ ...p, unit: e.target.value }))} placeholder="lbs" />
              </div>
              <div>
                <label className="label">Reorder at</label>
                <input type="number" className="input" value={newIng.reorder_level} onChange={(e) => setNewIng((p) => ({ ...p, reorder_level: Number(e.target.value) }))} />
              </div>
              <div>
                <label className="label">Order qty</label>
                <input type="number" className="input" value={newIng.order_qty} onChange={(e) => setNewIng((p) => ({ ...p, order_qty: Number(e.target.value) }))} />
              </div>
            </div>
            <div className="flex gap-2">
              <button className="btn-secondary flex-1" onClick={() => setShowAdd(false)}>Cancel</button>
              <button className="btn-primary flex-1" onClick={addIngredient} disabled={saving}>
                {saving ? "Saving…" : "Add"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Search */}
      <div className="relative">
        <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
        <input className="input pl-9" placeholder="Search ingredients…" value={search} onChange={(e) => setSearch(e.target.value)} />
      </div>

      {Object.entries(grouped).map(([supplier, items]) => (
        <div key={supplier} className="card overflow-hidden">
          <div className="px-4 py-3 bg-gray-50 border-b border-gray-100">
            <h2 className="font-semibold text-gray-700">{SUPPLIER_LABELS[supplier]}</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-100">
                  <th className="text-left px-4 py-2 font-medium text-gray-500">Ingredient</th>
                  <th className="text-center px-2 py-2 font-medium text-gray-500">Unit</th>
                  <th className="text-center px-2 py-2 font-medium text-gray-500">Reorder</th>
                  {locations.map((l) => (
                    <th key={l.id} className="text-center px-3 py-2 font-medium text-gray-500 whitespace-nowrap">
                      {l.name.split(" ").slice(0, 2).join(" ")}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {items.map((ing) => (
                  <tr key={ing.id} className={isLow(ing) ? "bg-red-50" : ""}>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <span className="font-medium text-gray-900">{ing.name}</span>
                        {isLow(ing) && <AlertTriangle size={14} className="text-red-500 shrink-0" />}
                      </div>
                    </td>
                    <td className="px-2 py-3 text-center text-gray-500">{ing.unit}</td>
                    <td className="px-2 py-3 text-center text-gray-500">{ing.reorder_level}</td>
                    {locations.map((l) => (
                      <td key={l.id} className="px-3 py-3 text-center">
                        <input
                          type="number"
                          min="0"
                          step="0.5"
                          className="w-16 text-center rounded-lg border border-gray-200 px-1 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
                          value={inventory[ing.id]?.[l.id] ?? ""}
                          placeholder="0"
                          onChange={(e) => {
                            setInventory((prev) => ({
                              ...prev,
                              [ing.id]: { ...(prev[ing.id] ?? {}), [l.id]: Number(e.target.value) },
                            }));
                          }}
                          onBlur={(e) => updateQty(ing.id, l.id, Number(e.target.value))}
                        />
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ))}
    </div>
  );
}
