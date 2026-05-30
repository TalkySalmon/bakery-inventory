"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { CalendarDays, Plus } from "lucide-react";

type Event = { id: string; name: string; event_date: string; location: string; notes: string };

export default function EventsPage() {
  const supabase = createClient();
  const [events, setEvents] = useState<Event[]>([]);
  const [showAdd, setShowAdd] = useState(false);
  const [newEvent, setNewEvent] = useState({ name: "", event_date: "", location: "", notes: "" });
  const [saving, setSaving] = useState(false);

  async function load() {
    const { data } = await supabase.from("events").select("*").order("event_date", { ascending: true });
    setEvents(data ?? []);
  }

  useEffect(() => { load(); }, []);

  async function addEvent() {
    if (!newEvent.name || !newEvent.event_date) return;
    setSaving(true);
    await supabase.from("events").insert(newEvent);
    await load();
    setNewEvent({ name: "", event_date: "", location: "", notes: "" });
    setShowAdd(false);
    setSaving(false);
  }

  const upcoming = events.filter((e) => new Date(e.event_date) >= new Date());
  const past = events.filter((e) => new Date(e.event_date) < new Date());

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Events</h1>
          <p className="text-gray-500 text-sm mt-1">Track which products go to events</p>
        </div>
        <button onClick={() => setShowAdd(true)} className="btn-primary">
          <Plus size={16} /> Add Event
        </button>
      </div>

      {/* Coming soon notice */}
      <div className="rounded-xl border border-blue-200 bg-blue-50 p-4">
        <p className="text-sm text-blue-700">
          <strong>Coming soon:</strong> You&apos;ll be able to add specific products and quantities for each event.
          For now, add your events and fill in details later.
        </p>
      </div>

      {/* Add event modal */}
      {showAdd && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 p-4">
          <div className="card w-full max-w-sm p-5 space-y-4">
            <h2 className="font-bold text-gray-900">Add Event</h2>
            <div>
              <label className="label">Event name</label>
              <input className="input" value={newEvent.name} onChange={(e) => setNewEvent((p) => ({ ...p, name: e.target.value }))} placeholder="e.g. Farmers Market" autoFocus />
            </div>
            <div>
              <label className="label">Date</label>
              <input type="date" className="input" value={newEvent.event_date} onChange={(e) => setNewEvent((p) => ({ ...p, event_date: e.target.value }))} />
            </div>
            <div>
              <label className="label">Location (optional)</label>
              <input className="input" value={newEvent.location} onChange={(e) => setNewEvent((p) => ({ ...p, location: e.target.value }))} placeholder="e.g. Downtown Square" />
            </div>
            <div>
              <label className="label">Notes (optional)</label>
              <textarea className="input resize-none" rows={2} value={newEvent.notes} onChange={(e) => setNewEvent((p) => ({ ...p, notes: e.target.value }))} />
            </div>
            <div className="flex gap-2">
              <button className="btn-secondary flex-1" onClick={() => setShowAdd(false)}>Cancel</button>
              <button className="btn-primary flex-1" onClick={addEvent} disabled={saving || !newEvent.name || !newEvent.event_date}>
                {saving ? "Saving…" : "Add Event"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Upcoming events */}
      <div>
        <h2 className="text-sm font-semibold text-gray-700 uppercase tracking-wide mb-3">Upcoming ({upcoming.length})</h2>
        {upcoming.length === 0 ? (
          <div className="card p-6 text-center text-gray-400">
            <CalendarDays size={32} className="mx-auto mb-2" />
            <p>No upcoming events.</p>
          </div>
        ) : (
          <div className="space-y-2">
            {upcoming.map((ev) => (
              <div key={ev.id} className="card p-4">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="font-semibold text-gray-900">{ev.name}</p>
                    {ev.location && <p className="text-sm text-gray-500">{ev.location}</p>}
                    {ev.notes && <p className="text-sm text-gray-400 mt-1">{ev.notes}</p>}
                  </div>
                  <span className="badge-blue text-xs shrink-0">
                    {new Date(ev.event_date).toLocaleDateString("en-US", { month: "short", day: "numeric" })}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Past events */}
      {past.length > 0 && (
        <div>
          <h2 className="text-sm font-semibold text-gray-700 uppercase tracking-wide mb-3">Past ({past.length})</h2>
          <div className="space-y-2 opacity-60">
            {past.slice(-5).reverse().map((ev) => (
              <div key={ev.id} className="card p-4">
                <div className="flex items-start justify-between">
                  <p className="font-medium text-gray-700">{ev.name}</p>
                  <span className="badge-gray text-xs">
                    {new Date(ev.event_date).toLocaleDateString("en-US", { month: "short", day: "numeric" })}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
