"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { Users, Plus } from "lucide-react";

type StaffMember = {
  id: string; full_name: string; role: string; location_id: string | null;
  locations: { name: string } | null;
};
type Location = { id: string; name: string };

export default function AdminClient({
  staff: initialStaff,
  locations,
}: {
  staff: StaffMember[];
  locations: Location[];
}) {
  const supabase = createClient();
  const [staff, setStaff] = useState(initialStaff);
  const [showInvite, setShowInvite] = useState(false);
  const [inviteEmail, setInviteEmail] = useState("");
  const [inviteName, setInviteName] = useState("");
  const [inviteRole, setInviteRole] = useState("staff");
  const [invitePassword, setInvitePassword] = useState("");
  const [saving, setSaving] = useState(false);
  const [inviteMsg, setInviteMsg] = useState("");

  async function createUser() {
    if (!inviteEmail || !invitePassword || !inviteName) return;
    setSaving(true);
    setInviteMsg("");

    const { error } = await supabase.auth.admin?.createUser({
      email: inviteEmail,
      password: invitePassword,
      user_metadata: { full_name: inviteName, role: inviteRole },
    }) ?? { error: new Error("Admin API not available") };

    if (error) {
      // Fallback: use signUp (works from client, user gets a confirmation email)
      const { error: signUpError } = await supabase.auth.signUp({
        email: inviteEmail,
        password: invitePassword,
        options: { data: { full_name: inviteName, role: inviteRole } },
      });
      if (signUpError) {
        setInviteMsg("Error: " + signUpError.message);
      } else {
        setInviteMsg(`✓ Account created for ${inviteName}. They can now log in with the password you set.`);
        setInviteEmail("");
        setInviteName("");
        setInvitePassword("");
        setShowInvite(false);
      }
    } else {
      setInviteMsg(`✓ Account created for ${inviteName}.`);
    }
    setSaving(false);
  }

  async function updateRole(userId: string, newRole: string) {
    await supabase.from("profiles").update({ role: newRole }).eq("id", userId);
    setStaff((prev) => prev.map((s) => s.id === userId ? { ...s, role: newRole } : s));
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Staff</h1>
          <p className="text-gray-500 text-sm mt-1">{staff.length} team member{staff.length !== 1 ? "s" : ""}</p>
        </div>
        <button onClick={() => setShowInvite(true)} className="btn-primary">
          <Plus size={16} /> Add Staff
        </button>
      </div>

      {inviteMsg && (
        <div className={`rounded-lg p-3 text-sm ${inviteMsg.startsWith("Error") ? "bg-red-50 text-red-700 border border-red-200" : "bg-green-50 text-green-700 border border-green-200"}`}>
          {inviteMsg}
        </div>
      )}

      {/* Add staff modal */}
      {showInvite && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 p-4">
          <div className="card w-full max-w-sm p-5 space-y-4">
            <h2 className="font-bold text-gray-900">Add Staff Member</h2>
            <p className="text-sm text-gray-500">Create a login for a new team member. Give them the password directly — they can change it later.</p>
            <div>
              <label className="label">Full name</label>
              <input className="input" value={inviteName} onChange={(e) => setInviteName(e.target.value)} placeholder="Jane Smith" autoFocus />
            </div>
            <div>
              <label className="label">Email address</label>
              <input type="email" className="input" value={inviteEmail} onChange={(e) => setInviteEmail(e.target.value)} placeholder="jane@example.com" />
            </div>
            <div>
              <label className="label">Temporary password</label>
              <input type="text" className="input" value={invitePassword} onChange={(e) => setInvitePassword(e.target.value)} placeholder="Give them this password" />
            </div>
            <div>
              <label className="label">Role</label>
              <select className="input" value={inviteRole} onChange={(e) => setInviteRole(e.target.value)}>
                <option value="staff">Staff — can do counts, view lists</option>
                <option value="manager">Manager — full access</option>
              </select>
            </div>
            <div className="flex gap-2">
              <button className="btn-secondary flex-1" onClick={() => setShowInvite(false)}>Cancel</button>
              <button className="btn-primary flex-1" onClick={createUser} disabled={saving || !inviteEmail || !invitePassword || !inviteName}>
                {saving ? "Creating…" : "Create Account"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Staff list */}
      <div className="card overflow-hidden">
        <div className="divide-y divide-gray-100">
          {staff.map((member) => (
            <div key={member.id} className="flex items-center gap-3 px-4 py-4">
              <div className="w-10 h-10 rounded-full bg-brand-100 flex items-center justify-center text-brand-700 font-semibold text-sm shrink-0">
                {(member.full_name || "?")[0].toUpperCase()}
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-medium text-gray-900">{member.full_name || "Unnamed"}</p>
                <p className="text-xs text-gray-500">{member.locations?.name ?? "All locations"}</p>
              </div>
              <select
                className="text-sm border border-gray-200 rounded-lg px-2 py-1 focus:outline-none focus:ring-2 focus:ring-brand-500"
                value={member.role}
                onChange={(e) => updateRole(member.id, e.target.value)}
              >
                <option value="staff">Staff</option>
                <option value="manager">Manager</option>
              </select>
            </div>
          ))}

          {staff.length === 0 && (
            <div className="p-8 text-center">
              <Users size={32} className="mx-auto text-gray-300 mb-2" />
              <p className="text-gray-400">No staff members yet.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
