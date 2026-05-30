import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { Resend } from "resend";

export async function POST(request: NextRequest) {
  // Allow either cron secret or direct POST
  const authHeader = request.headers.get("authorization");
  if (process.env.CRON_SECRET && authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );

  // Fetch locations and product inventory
  const [{ data: locations }, { data: inventory }, { data: lowStock }] = await Promise.all([
    supabase.from("locations").select("id, name, type").order("name"),
    supabase.from("product_inventory").select(`
      quantity,
      products(name, category),
      locations(name)
    `).order("quantity", { ascending: false }),
    supabase.from("ingredient_inventory").select(`
      quantity,
      ingredients(name, reorder_level, unit, supplier)
    `).filter("quantity", "lte", 0),
  ]);

  // Group inventory by location
  const byLocation: Record<string, { name: string; items: { product: string; qty: number }[] }> = {};
  (inventory ?? []).forEach((inv: any) => {
    const locName = inv.locations?.name;
    if (!locName) return;
    if (!byLocation[locName]) byLocation[locName] = { name: locName, items: [] };
    byLocation[locName].items.push({
      product: inv.products?.name ?? "Unknown",
      qty: inv.quantity,
    });
  });

  // Build email HTML
  const date = new Date().toLocaleDateString("en-US", {
    weekday: "long", year: "numeric", month: "long", day: "numeric",
  });

  const locationSections = Object.values(byLocation).map((loc) => {
    const rows = loc.items
      .filter((i) => i.qty > 0)
      .sort((a, b) => b.qty - a.qty)
      .map((i) => `<tr><td style="padding:4px 8px;">${i.product}</td><td style="padding:4px 8px;text-align:right;font-weight:600;">${i.qty}</td></tr>`)
      .join("");

    return `
      <h3 style="margin:24px 0 8px;color:#7a3f16;">${loc.name}</h3>
      <table style="width:100%;border-collapse:collapse;font-size:14px;">
        <thead><tr style="background:#faefd8;">
          <th style="padding:6px 8px;text-align:left;">Product</th>
          <th style="padding:6px 8px;text-align:right;">Qty</th>
        </tr></thead>
        <tbody>${rows || '<tr><td colspan="2" style="padding:8px;color:#888;">No inventory data</td></tr>'}</tbody>
      </table>
    `;
  }).join("");

  const lowStockAlert = (lowStock ?? []).length > 0 ? `
    <div style="background:#fef2f2;border:1px solid #fecaca;border-radius:8px;padding:16px;margin:24px 0;">
      <strong style="color:#991b1b;">⚠️ Low Stock Alert</strong>
      <ul style="margin:8px 0 0;padding-left:20px;font-size:14px;color:#7f1d1d;">
        ${(lowStock ?? []).slice(0, 10).map((i: any) => `<li>${i.ingredients?.name} — ${i.quantity} ${i.ingredients?.unit} on hand</li>`).join("")}
      </ul>
    </div>
  ` : "";

  const html = `
    <!DOCTYPE html>
    <html>
    <head><meta charset="utf-8"></head>
    <body style="font-family:system-ui,sans-serif;max-width:600px;margin:0 auto;padding:20px;color:#1a1a1a;">
      <div style="background:#b96715;color:white;padding:20px;border-radius:12px 12px 0 0;">
        <h1 style="margin:0;font-size:20px;">🥐 Morning Delivery Report</h1>
        <p style="margin:4px 0 0;opacity:0.9;font-size:14px;">${date}</p>
      </div>
      <div style="background:white;border:1px solid #e5e7eb;border-top:none;padding:20px;border-radius:0 0 12px 12px;">
        <p style="color:#6b7280;font-size:14px;">Current stock levels by location. Bring items as needed to each stop.</p>
        ${locationSections}
        ${lowStockAlert}
        <hr style="margin:24px 0;border:none;border-top:1px solid #e5e7eb;">
        <p style="font-size:12px;color:#9ca3af;">Sent from Bakery Inventory System</p>
      </div>
    </body>
    </html>
  `;

  if (!process.env.RESEND_API_KEY) {
    // Return a preview if email not configured
    return NextResponse.json({ ok: true, preview: true, message: "Email not configured — add RESEND_API_KEY to send." });
  }

  const resend = new Resend(process.env.RESEND_API_KEY);
  const { error } = await resend.emails.send({
    from: process.env.MORNING_REPORT_FROM ?? "inventory@yourbakery.com",
    to: (process.env.MORNING_REPORT_TO ?? "").split(",").map((e) => e.trim()),
    subject: `🥐 Morning Delivery Report — ${date}`,
    html,
  });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ ok: true });
}

// Vercel cron job — runs at 6 AM daily
export async function GET(request: NextRequest) {
  return POST(request);
}
