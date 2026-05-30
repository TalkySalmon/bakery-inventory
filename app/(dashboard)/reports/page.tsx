"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { BarChart2, TrendingUp, Send } from "lucide-react";

type TopProduct = { product_name: string; total: number; location_name: string };
type TopIngredient = { ingredient_name: string; total: number };

export default function ReportsPage() {
  const supabase = createClient();
  const [topProducts, setTopProducts] = useState<TopProduct[]>([]);
  const [loading, setLoading] = useState(true);
  const [days, setDays] = useState(7);
  const [sendingReport, setSendingReport] = useState(false);
  const [reportSent, setReportSent] = useState(false);

  useEffect(() => {
    async function load() {
      setLoading(true);
      const since = new Date();
      since.setDate(since.getDate() - days);

      const { data } = await supabase
        .from("stock_counts")
        .select(`
          quantity,
          products(name),
          locations(name)
        `)
        .gte("count_date", since.toISOString().split("T")[0])
        .order("quantity", { ascending: false });

      // Aggregate by product
      const productMap: Record<string, { total: number; location: string }> = {};
      (data ?? []).forEach((row: any) => {
        const name = row.products?.name ?? "Unknown";
        const loc = row.locations?.name ?? "";
        if (!productMap[name]) productMap[name] = { total: 0, location: loc };
        productMap[name].total += row.quantity;
      });

      const sorted = Object.entries(productMap)
        .map(([product_name, v]) => ({ product_name, total: v.total, location_name: v.location }))
        .sort((a, b) => b.total - a.total)
        .slice(0, 20);

      setTopProducts(sorted);
      setLoading(false);
    }
    load();
  }, [days]);

  async function triggerMorningReport() {
    setSendingReport(true);
    const res = await fetch("/api/morning-report", { method: "POST" });
    setSendingReport(false);
    if (res.ok) {
      setReportSent(true);
      setTimeout(() => setReportSent(false), 5000);
    } else {
      alert("Failed to send report. Check that your email settings are configured.");
    }
  }

  const maxQty = Math.max(...topProducts.map((p) => p.total), 1);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Reports</h1>
        <p className="text-gray-500 text-sm mt-1">Sales and usage insights</p>
      </div>

      {/* Morning delivery report */}
      <div className="card p-5">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-lg bg-blue-100 flex items-center justify-center shrink-0">
            <Send className="text-blue-600" size={20} />
          </div>
          <div className="flex-1">
            <p className="font-semibold text-gray-900">Morning Delivery Report</p>
            <p className="text-sm text-gray-500 mt-0.5">
              Email a summary of current stock levels to your delivery driver.
            </p>
            <button
              onClick={triggerMorningReport}
              disabled={sendingReport}
              className="btn-primary mt-3"
            >
              {sendingReport ? "Sending…" : reportSent ? "✓ Report sent!" : "Send Now"}
            </button>
          </div>
        </div>
      </div>

      {/* Time period selector */}
      <div>
        <label className="label">Time period</label>
        <div className="flex gap-2">
          {[7, 14, 30].map((d) => (
            <button
              key={d}
              onClick={() => setDays(d)}
              className={`px-4 py-2 rounded-lg text-sm font-medium border transition-colors ${days === d ? "bg-brand-600 text-white border-brand-600" : "bg-white text-gray-700 border-gray-300 hover:bg-gray-50"}`}
            >
              {d} days
            </button>
          ))}
        </div>
      </div>

      {/* Top products */}
      <div>
        <div className="flex items-center gap-2 mb-3">
          <TrendingUp size={18} className="text-brand-600" />
          <h2 className="text-sm font-semibold text-gray-700 uppercase tracking-wide">
            Top Products (last {days} days)
          </h2>
        </div>

        {loading ? (
          <div className="text-center py-8 text-gray-400">Loading…</div>
        ) : topProducts.length === 0 ? (
          <div className="card p-8 text-center text-gray-400">
            <BarChart2 size={40} className="mx-auto mb-2" />
            <p>No count data yet for this period.</p>
            <p className="text-sm mt-1">Start doing daily counts and data will appear here.</p>
          </div>
        ) : (
          <div className="card overflow-hidden">
            <div className="divide-y divide-gray-50">
              {topProducts.map((p, i) => (
                <div key={p.product_name} className="px-4 py-3">
                  <div className="flex items-center justify-between mb-1.5">
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-gray-400 w-5 text-right">{i + 1}.</span>
                      <span className="font-medium text-gray-900 text-sm">{p.product_name}</span>
                    </div>
                    <span className="text-sm font-semibold text-gray-700">{p.total} units</span>
                  </div>
                  <div className="ml-7 w-full bg-gray-100 rounded-full h-1.5">
                    <div
                      className="bg-brand-500 h-1.5 rounded-full"
                      style={{ width: `${(p.total / maxQty) * 100}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
