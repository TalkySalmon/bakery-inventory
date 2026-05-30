export function cn(...classes: (string | undefined | false | null)[]) {
  return classes.filter(Boolean).join(" ");
}

export function formatDate(date: string | Date) {
  return new Date(date).toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
  });
}

export function getNextDeliveryDeadline(): { label: string; hoursUntil: number; isUrgent: boolean } {
  const now = new Date();
  const dayOfWeek = now.getDay(); // 0=Sun, 1=Mon, ..., 4=Thu, 6=Sat
  const hour = now.getHours();

  // Find next Monday or Thursday noon
  const deadlines: Date[] = [];
  for (let offset = 0; offset <= 7; offset++) {
    const d = new Date(now);
    d.setDate(d.getDate() + offset);
    d.setHours(12, 0, 0, 0);
    const day = d.getDay();
    if ((day === 1 || day === 4) && d > now) {
      deadlines.push(d);
    }
    if (deadlines.length === 1) break;
  }

  const next = deadlines[0];
  const diffMs = next.getTime() - now.getTime();
  const hoursUntil = Math.round(diffMs / (1000 * 60 * 60));

  const dayName = next.getDay() === 1 ? "Monday" : "Thursday";
  return {
    label: `${dayName} noon delivery deadline`,
    hoursUntil,
    isUrgent: hoursUntil <= 24,
  };
}

export const SUPPLIERS = [
  { value: "costco", label: "Costco" },
  { value: "meijer", label: "Meijer" },
  { value: "restaurant_depot", label: "Restaurant Depot" },
  { value: "gordons_webstaurant", label: "Gordon's / Webstaurant" },
  { value: "other", label: "Other" },
] as const;

export const PRODUCT_CATEGORIES = [
  { value: "bars", label: "Bars" },
  { value: "brownies", label: "Brownies" },
  { value: "cake_slices", label: "Cake Slices" },
  { value: "cookies", label: "Cookies" },
  { value: "frozen_items", label: "Frozen Items" },
  { value: "frozen_take_bake", label: "Frozen Take & Bake" },
  { value: "mini_cakes", label: "Mini Cakes" },
  { value: "other", label: "Other" },
] as const;

export const LOCATION_TYPES = [
  { value: "production_retail", label: "Production + Retail" },
  { value: "retail", label: "Retail" },
  { value: "production_hub", label: "Production Hub" },
] as const;
