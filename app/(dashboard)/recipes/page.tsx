"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { BookOpen, Plus, Trash2, ChevronDown, ChevronRight } from "lucide-react";

type Product = { id: string; name: string; category: string };
type Ingredient = { id: string; name: string; unit: string };
type RecipeIngredient = { id: string; ingredient_id: string; quantity: number; unit: string; ingredients: { name: string } };
type Recipe = { id: string; product_id: string; yield_quantity: number; yield_unit: string; notes: string };

export default function RecipesPage() {
  const supabase = createClient();
  const [products, setProducts] = useState<Product[]>([]);
  const [ingredients, setIngredients] = useState<Ingredient[]>([]);
  const [recipes, setRecipes] = useState<Recipe[]>([]);
  const [recipeIngredients, setRecipeIngredients] = useState<Record<string, RecipeIngredient[]>>({});
  const [expanded, setExpanded] = useState<Set<string>>(new Set());
  const [showAdd, setShowAdd] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState("");
  const [role, setRole] = useState("staff");
  const [addingLine, setAddingLine] = useState<{ recipeId: string; ingId: string; qty: number; unit: string } | null>(null);
  const [saving, setSaving] = useState(false);

  async function loadData() {
    const [{ data: prods }, { data: ings }, { data: recs }, { data: recIngs }, { data: { user } }] = await Promise.all([
      supabase.from("products").select("id, name, category").eq("active", true).order("name"),
      supabase.from("ingredients").select("id, name, unit").order("name"),
      supabase.from("recipes").select("*"),
      supabase.from("recipe_ingredients").select("*, ingredients(name)"),
      supabase.auth.getUser(),
    ]);

    setProducts(prods ?? []);
    setIngredients(ings ?? []);
    setRecipes(recs ?? []);

    const riMap: Record<string, RecipeIngredient[]> = {};
    (recIngs ?? []).forEach((ri) => {
      if (!riMap[ri.recipe_id]) riMap[ri.recipe_id] = [];
      riMap[ri.recipe_id].push(ri as RecipeIngredient);
    });
    setRecipeIngredients(riMap);

    if (user) {
      const { data: profile } = await supabase.from("profiles").select("role").eq("id", user.id).single();
      setRole(profile?.role ?? "staff");
    }
  }

  useEffect(() => { loadData(); }, []);

  const productsWithRecipe = new Set(recipes.map((r) => r.product_id));

  async function createRecipe() {
    if (!selectedProduct) return;
    setSaving(true);
    await supabase.from("recipes").insert({ product_id: selectedProduct, yield_quantity: 1, yield_unit: "batch" });
    await loadData();
    setShowAdd(false);
    setSelectedProduct("");
    setSaving(false);
  }

  async function deleteRecipeIngredient(id: string) {
    await supabase.from("recipe_ingredients").delete().eq("id", id);
    await loadData();
  }

  async function addIngredientLine(recipeId: string) {
    if (!addingLine || !addingLine.ingId) return;
    setSaving(true);
    await supabase.from("recipe_ingredients").insert({
      recipe_id: recipeId,
      ingredient_id: addingLine.ingId,
      quantity: addingLine.qty,
      unit: addingLine.unit,
    });
    setAddingLine(null);
    await loadData();
    setSaving(false);
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Recipes</h1>
          <p className="text-gray-500 text-sm mt-1">Link products to ingredients they use</p>
        </div>
        {role === "manager" && (
          <button onClick={() => setShowAdd(true)} className="btn-primary">
            <Plus size={16} /> Add Recipe
          </button>
        )}
      </div>

      {/* Add recipe modal */}
      {showAdd && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 p-4">
          <div className="card w-full max-w-sm p-5 space-y-4">
            <h2 className="font-bold text-gray-900">New Recipe</h2>
            <div>
              <label className="label">Product</label>
              <select className="input" value={selectedProduct} onChange={(e) => setSelectedProduct(e.target.value)}>
                <option value="">Select a product…</option>
                {products.filter((p) => !productsWithRecipe.has(p.id)).map((p) => (
                  <option key={p.id} value={p.id}>{p.name}</option>
                ))}
              </select>
            </div>
            <div className="flex gap-2">
              <button className="btn-secondary flex-1" onClick={() => setShowAdd(false)}>Cancel</button>
              <button className="btn-primary flex-1" onClick={createRecipe} disabled={!selectedProduct || saving}>
                Create
              </button>
            </div>
          </div>
        </div>
      )}

      {recipes.length === 0 ? (
        <div className="card p-8 text-center">
          <BookOpen size={40} className="mx-auto text-gray-300 mb-3" />
          <p className="text-gray-500">No recipes yet.</p>
          {role === "manager" && <p className="text-sm text-gray-400 mt-1">Add a recipe to link a product to its ingredients.</p>}
        </div>
      ) : (
        <div className="space-y-3">
          {recipes.map((recipe) => {
            const product = products.find((p) => p.id === recipe.product_id);
            const lines = recipeIngredients[recipe.id] ?? [];
            const isOpen = expanded.has(recipe.id);

            return (
              <div key={recipe.id} className="card overflow-hidden">
                <button
                  className="w-full flex items-center gap-3 px-4 py-4 hover:bg-gray-50"
                  onClick={() => setExpanded((prev) => {
                    const next = new Set(prev);
                    isOpen ? next.delete(recipe.id) : next.add(recipe.id);
                    return next;
                  })}
                >
                  {isOpen ? <ChevronDown size={18} className="text-gray-400" /> : <ChevronRight size={18} className="text-gray-400" />}
                  <div className="flex-1 text-left">
                    <p className="font-semibold text-gray-900">{product?.name ?? "Unknown product"}</p>
                    <p className="text-xs text-gray-500">{lines.length} ingredient{lines.length !== 1 ? "s" : ""}</p>
                  </div>
                </button>

                {isOpen && (
                  <div className="border-t border-gray-100">
                    {lines.map((line) => (
                      <div key={line.id} className="flex items-center gap-3 px-4 py-2.5">
                        <div className="flex-1">
                          <span className="text-sm text-gray-900">{line.ingredients?.name}</span>
                        </div>
                        <span className="text-sm text-gray-500">{line.quantity} {line.unit}</span>
                        {role === "manager" && (
                          <button onClick={() => deleteRecipeIngredient(line.id)} className="text-red-400 hover:text-red-600 p-1">
                            <Trash2 size={14} />
                          </button>
                        )}
                      </div>
                    ))}

                    {role === "manager" && (
                      <div className="px-4 py-3 border-t border-gray-50 bg-gray-50">
                        {addingLine?.recipeId === recipe.id ? (
                          <div className="flex gap-2 items-end">
                            <div className="flex-1">
                              <select
                                className="input text-sm"
                                value={addingLine.ingId}
                                onChange={(e) => setAddingLine({ ...addingLine, ingId: e.target.value })}
                              >
                                <option value="">Pick ingredient…</option>
                                {ingredients.map((i) => <option key={i.id} value={i.id}>{i.name}</option>)}
                              </select>
                            </div>
                            <input
                              type="number"
                              className="input w-20 text-sm"
                              placeholder="Qty"
                              value={addingLine.qty || ""}
                              onChange={(e) => setAddingLine({ ...addingLine, qty: Number(e.target.value) })}
                            />
                            <input
                              className="input w-20 text-sm"
                              placeholder="Unit"
                              value={addingLine.unit}
                              onChange={(e) => setAddingLine({ ...addingLine, unit: e.target.value })}
                            />
                            <button className="btn-primary text-sm py-2" onClick={() => addIngredientLine(recipe.id)} disabled={saving}>Add</button>
                            <button className="btn-secondary text-sm py-2" onClick={() => setAddingLine(null)}>✕</button>
                          </div>
                        ) : (
                          <button
                            className="text-sm text-brand-600 hover:text-brand-800 font-medium"
                            onClick={() => setAddingLine({ recipeId: recipe.id, ingId: "", qty: 0, unit: "cups" })}
                          >
                            + Add ingredient
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
