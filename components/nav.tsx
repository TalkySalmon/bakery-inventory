"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";
import {
  LayoutDashboard,
  Package,
  ClipboardList,
  ShoppingCart,
  Truck,
  BarChart2,
  BookOpen,
  CalendarDays,
  Users,
  LogOut,
  Menu,
  X,
} from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/utils";

const links = [
  { href: "/", icon: LayoutDashboard, label: "Dashboard" },
  { href: "/counts", icon: ClipboardList, label: "Daily Counts" },
  { href: "/inventory/products", icon: Package, label: "Products" },
  { href: "/inventory/ingredients", icon: Package, label: "Ingredients" },
  { href: "/shopping-list", icon: ShoppingCart, label: "Shopping List" },
  { href: "/deliveries", icon: Truck, label: "Deliveries" },
  { href: "/reports", icon: BarChart2, label: "Reports" },
  { href: "/recipes", icon: BookOpen, label: "Recipes" },
  { href: "/events", icon: CalendarDays, label: "Events" },
  { href: "/admin", icon: Users, label: "Staff" },
];

export function Nav({ userEmail, userName }: { userEmail: string; userName: string }) {
  const pathname = usePathname();
  const router = useRouter();
  const supabase = createClient();
  const [open, setOpen] = useState(false);

  async function signOut() {
    await supabase.auth.signOut();
    router.push("/login");
    router.refresh();
  }

  return (
    <>
      {/* Mobile top bar */}
      <header className="lg:hidden fixed top-0 left-0 right-0 z-40 bg-white border-b border-gray-200 px-4 h-14 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2 font-bold text-brand-700">
          <span className="text-xl">🥐</span>
          <span>Bakery Inventory</span>
        </Link>
        <button
          onClick={() => setOpen(!open)}
          className="p-2 rounded-lg hover:bg-gray-100"
          aria-label="Toggle menu"
        >
          {open ? <X size={20} /> : <Menu size={20} />}
        </button>
      </header>

      {/* Mobile drawer overlay */}
      {open && (
        <div
          className="lg:hidden fixed inset-0 z-30 bg-black/50"
          onClick={() => setOpen(false)}
        />
      )}

      {/* Sidebar — hidden on mobile unless open */}
      <aside
        className={cn(
          "fixed top-0 left-0 z-40 h-full w-64 bg-white border-r border-gray-200 flex flex-col transition-transform duration-200",
          "lg:translate-x-0",
          open ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        )}
      >
        <div className="h-14 flex items-center px-5 border-b border-gray-100">
          <Link href="/" className="flex items-center gap-2 font-bold text-brand-700 text-lg" onClick={() => setOpen(false)}>
            <span className="text-2xl">🥐</span>
            <span>Bakery</span>
          </Link>
        </div>

        <nav className="flex-1 overflow-y-auto py-4 px-3 space-y-0.5">
          {links.map(({ href, icon: Icon, label }) => {
            const active =
              href === "/" ? pathname === "/" : pathname.startsWith(href);
            return (
              <Link
                key={href}
                href={href}
                onClick={() => setOpen(false)}
                className={cn(
                  "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors",
                  active
                    ? "bg-brand-50 text-brand-700"
                    : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"
                )}
              >
                <Icon size={18} />
                {label}
              </Link>
            );
          })}
        </nav>

        <div className="border-t border-gray-100 p-4">
          <div className="mb-3">
            <p className="text-sm font-medium text-gray-900 truncate">{userName || "Staff"}</p>
            <p className="text-xs text-gray-500 truncate">{userEmail}</p>
          </div>
          <button
            onClick={signOut}
            className="btn-secondary w-full text-sm"
          >
            <LogOut size={16} />
            Sign out
          </button>
        </div>
      </aside>
    </>
  );
}

/* Bottom nav for mobile (quick access to most-used pages) */
export function BottomNav() {
  const pathname = usePathname();

  const mobileLinks = [
    { href: "/", icon: LayoutDashboard, label: "Home" },
    { href: "/counts", icon: ClipboardList, label: "Counts" },
    { href: "/shopping-list", icon: ShoppingCart, label: "Shopping" },
    { href: "/deliveries", icon: Truck, label: "Deliveries" },
  ];

  return (
    <nav className="lg:hidden fixed bottom-0 left-0 right-0 z-30 bg-white border-t border-gray-200 flex">
      {mobileLinks.map(({ href, icon: Icon, label }) => {
        const active = href === "/" ? pathname === "/" : pathname.startsWith(href);
        return (
          <Link
            key={href}
            href={href}
            className={cn(
              "flex-1 flex flex-col items-center gap-1 py-2 text-xs font-medium transition-colors",
              active ? "text-brand-600" : "text-gray-500"
            )}
          >
            <Icon size={20} />
            {label}
          </Link>
        );
      })}
    </nav>
  );
}
