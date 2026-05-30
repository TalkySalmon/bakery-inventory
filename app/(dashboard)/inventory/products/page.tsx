"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { ChevronDown, Plus, Search } from "lucide-react";

type Product = { id: string; name: string; category: string; active: boolean };
type Location = { id: string; name: string };
type Inventory = Record<string, Record<string, number>>;

const CATEGORY_LABELS: Record<string, string> = {
  bars: "Bars", brownies: "Brownies", cake_slices: "Cake Slices",
  cookies: "Cookies", frozen_items: "Frozen Items", frozen_take_bake: "Frozen Take & Bake",
  mini_cakes: "Mini Cakes", other: "Other",
};

const CATEGORIES = Object.keys(CATEGORY_LABELS);

export default function ProductsPage() {
  const supabase = createClient();
  const [products, setProducts] = useState<Product[]>([]);
  const [locations, setLocations] = useState<Location[]>([]);
  const [inventory, setInventory] = useState<Inventory>({});
  const [search, setSearch] = useState("");
  const [role, setRole] = useState("staff");
  const [showAdd, setShowAdd] = useState(false);
  const [newProduct, setNewProduct] = useState({ name: "", category: "cookies" });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    async function load() {
      const [{ data: prods }, { data: locs }, { data: inv }, { data: { user } }] = await Promise.all([
        supabase.from("products").select("id, name, category, active").order("category").order("name"),
        supabase.from("locations").select("id, name").order("name"),
        supabase.from("product_inventory").select("product_id, location_id, quantity"),
        supabase.auth.getUser(),
      ]);

      setProducts(prods ?? []);
      setLocations(locs ?? []);

      const invMap: Inventory = {};
      (inv ?? []).forEach((i) => {
        if (!invMap[i.product_id]) invMap[i.product_id] = {};
        invMap[i.product_id][i.location_id] = i.quantity;
      });
      setInventory(invMap);

      if (user) {
        const { data: profile } = await supabase.from("profiles").select("role").eq("id", user.id).single();
        setRole(profile?.role ?? "staff");
      }
    }
    load();
  }, []);

  async function updateQty(productId: string, locationId: string, qty: number) {
    setInventory((prev) => ({
      ...prev,
      [productId]: { ...(prev[productId] ?? {}), [locationId]: qty },
    }));
    await supabase.from("product_inventory").upsert(
      { product_id: productId, location_id: locationId, quantity: qty },
      { onConflict: "product_id,location_id" }
    );
  }

  async function addProduct() {
    if (!newProduct.name.trim()) return;
    setSaving(true);
    await supabase.from("products").insert({ name: newProduct.name, category: newProduct.category });
    const { data } = await supabase.from("products").select("id, name, category, active").order("name");
    setProducts(data ?? []);
    setNewProduct({ name: "", category: "cookies" });
    setShowAdd(false);
    setSaving(false);
  }

  const filtered = products.filter((p) =>
    p.active && p.name.toLowerCase().includes(search.toLowerCase())
  );

  const grouped = CATEGORIES.reduce<Record<string, Product[]>>((acc, cat) => {
    const items = filtered.filter((p) => p.category === cat);
    if (items.length) acc[cat] = items;
    return acc;
  }, {});

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">Products</h1>
        {role === "manager" && (
          <button onClick={() => setShowAdd(true)} className="btn-primary">
            <Plus size={16} /> Add
          </button>
        )}
      </div>

      {/* Add product modal */}
      {showAdd && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 p-4">
          <div className="card w-full max-w-sm p-5 space-y-4">
            <h2 className="font-bold text-gray-900">Add Product</h2>
            <div>
              <label className="label">Product name</label>
              <input
                className="input"
                value={newProduct.name}
                onChange={(e) => setNewProduct((p) => ({ ...p, name: e.target.value }))}
                placeholder="e.g. Lemon Bar"
                autoFocus
              />
            </div>
            <div>
              <label className="label">Category</label>
              <div className="relative">
                <select
                  className="input appearance-none pr-10"
                  value={newProduct.category}
                  onChange={(e) => setNewProduct((p) => ({ ...p, category: e.target.value }))}
                >
                  {CATEGORIES.map((c) => (
                    <option key={c} value={c}>{CATEGORY_LABELS[c]}</option>
                  ))}
                </select>
                <ChevronDown size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
              </div>
            </div>
            <div className="flex gap-2">
              <button className="btn-secondary flex-1" onClick={() => setShowAdd(false)}>Cancel</button>
              <button className="btn-primary flex-1" onClick={addProduct} disabled={saving}>
                {saving ? "Saving…" : "Add Product"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Search */}
      <div className="relative">
        <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
        <input
          className="input pl-9"
          placeholder="Search products…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {/* Products grouped by category */}
      {Object.entries(grouped).map(([cat, items]) => (
        <div key={cat} className="card overflow-hidden">
          <div className="px-4 py-3 bg-gray-50 border-b border-gray-100">
            <h2 className="font-semibold text-gray-700">{CATEGORY_LABELS[cat]}</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-100">
                  <th className="text-left px-4 py-2 font-medium text-gray-500">Product</th>
                  {locations.map((l) => (
                    <th key={l.id} className="text-center px-3 py-2 font-medium text-gray-500 whitespace-nowrap">
                      {l.name.split(" ").slice(0, 2).join(" ")}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {items.map((p) => (
                  <tr key={p.id}>
                    <td className="px-4 py-3 font-medium text-gray-900">{p.name}</td>
                    {locations.map((l) => (
                      <td key={l.id} className="px-3 py-3 text-center">
                        <input
                          type="number"
                          min="0"
                          className="w-16 text-center rounded-lg border border-gray-200 px-1 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
                          value={inventory[p.id]?.[l.id] ?? ""}
                          placeholder="0"
                          onChange={(e) => {
                            const v = Number(e.target.value);
                            setInventory((prev) => ({
                              ...prev,
                              [p.id]: { ...(prev[p.id] ?? {}), [l.id]: v },
                            }));
                          }}
                          onBlur={(e) => updateQty(p.id, l.id, Number(e.target.value))}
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
