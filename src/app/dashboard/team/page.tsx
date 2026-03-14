"use client";

import { useState, useEffect } from "react";
import {
  Check,
  ChevronDown,
  Clock,
  Crown,
  Edit3,
  Eye,
  Loader2,
  Mail,
  MoreHorizontal,
  Search,
  Send,
  Shield,
  Trash2,
  UserPlus,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

/* ─── Types ──────────────────────────────────────────── */

type Role = "owner" | "editor" | "viewer";

interface TeamMember {
  id: string;
  email: string;
  display_name: string | null;
  role: Role;
  joined_at: string;
  isOwner?: boolean;
}

interface PendingInvite {
  id: string;
  email: string;
  role: Role;
  sent_at: string;
}

interface ActivityItem {
  id: string;
  user: string;
  avatar: string;
  action: string;
  target: string;
  time: string;
}

/* ─── Helpers ────────────────────────────────────────── */

function roleBadge(role: Role) {
  switch (role) {
    case "owner":  return { label: "Owner",  icon: Crown, color: "border-amber-500/20 bg-amber-500/10 text-amber-400" };
    case "editor": return { label: "Editor", icon: Edit3, color: "border-violet-500/20 bg-violet-500/10 text-violet-400" };
    case "viewer": return { label: "Viewer", icon: Eye,   color: "border-slate-500/20 bg-slate-500/10 text-slate-400" };
  }
}

function avatarGradient(name: string) {
  const gradients = [
    "bg-gradient-to-br from-violet-500 to-purple-600",
    "bg-gradient-to-br from-blue-500 to-cyan-500",
    "bg-gradient-to-br from-emerald-500 to-teal-500",
    "bg-gradient-to-br from-pink-500 to-rose-500",
    "bg-gradient-to-br from-amber-500 to-orange-500",
  ];
  let hash = 0;
  for (let i = 0; i < name.length; i++) hash = name.charCodeAt(i) + ((hash << 5) - hash);
  return gradients[Math.abs(hash) % gradients.length];
}

function initials(name: string) {
  return name.split(" ").map((w) => w[0]).join("").substring(0, 2).toUpperCase();
}

function formatRelativeTime(dateStr: string) {
  const date = new Date(dateStr);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const mins = Math.floor(diffMs / 60000);
  const hours = Math.floor(mins / 60);
  const days = Math.floor(hours / 24);

  if (mins < 1) return "Just now";
  if (mins < 60) return `${mins}m ago`;
  if (hours < 24) return `${hours}h ago`;
  if (days < 7) return `${days}d ago`;
  return date.toLocaleDateString([], { month: "short", day: "numeric" });
}

/* ─── Component ──────────────────────────────────────── */

export default function TeamPage() {
  const [members, setMembers] = useState<TeamMember[]>([]);
  const [invites, setInvites] = useState<PendingInvite[]>([]);
  const [activity, setActivity] = useState<ActivityItem[]>([]);
  const [loading, setLoading] = useState(true);

  const [showInviteModal, setShowInviteModal] = useState(false);
  const [inviteEmail, setInviteEmail] = useState("");
  const [inviteRole, setInviteRole] = useState<Role>("editor");
  const [showRoleDropdown, setShowRoleDropdown] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [inviteSuccess, setInviteSuccess] = useState(false);

  const [search, setSearch] = useState("");
  const [showMemberMenu, setShowMemberMenu] = useState<string | null>(null);

  const [roleChangeTarget, setRoleChangeTarget] = useState<TeamMember | null>(null);
  const [newRole, setNewRole] = useState<Role>("editor");
  const [removeTarget, setRemoveTarget] = useState<TeamMember | null>(null);

  const [toast, setToast] = useState<string | null>(null);

  function showToast(msg: string) {
    setToast(msg);
    setTimeout(() => setToast(null), 3000);
  }

  // ── Load data from API ──
  useEffect(() => {
    loadTeam();
  }, []);

  async function loadTeam() {
    setLoading(true);
    try {
      const res = await fetch("/api/team/invite");
      const data = await res.json();

      if (data.success) {
        const dbMembers: TeamMember[] = (data.members || []).map((m: any) => ({
          id: m.id,
          email: m.email,
          display_name: m.display_name,
          role: m.role as Role,
          joined_at: m.joined_at,
        }));

        // Add the current owner as the first member (always present)
        const ownerExists = dbMembers.some((m) => m.role === "owner");
        if (!ownerExists) {
          dbMembers.unshift({
            id: "owner",
            email: "You (Owner)",
            display_name: "You",
            role: "owner",
            joined_at: new Date().toISOString(),
            isOwner: true,
          });
        }

        setMembers(dbMembers);
        setInvites(
          (data.invites || []).map((i: any) => ({
            id: i.id,
            email: i.email,
            role: i.role as Role,
            sent_at: i.sent_at,
          }))
        );
      }
    } catch (err) {
      console.error("Failed to load team:", err);
    } finally {
      setLoading(false);
    }
  }

  // ── Send Invite ──
  async function handleSendInvite() {
    if (!inviteEmail.trim()) return;
    setIsSending(true);

    try {
      const res = await fetch("/api/team/invite", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: inviteEmail.trim(), role: inviteRole }),
      });
      const data = await res.json();

      if (!res.ok || !data.success) throw new Error(data.error || "Failed");

      setInviteSuccess(true);
      showToast(`Invite email sent to ${inviteEmail.trim()}`);
      setActivity((prev) => [
        { id: `a-${Date.now()}`, user: "You", avatar: "YO", action: `invited ${inviteEmail.trim()} as`, target: inviteRole, time: "Just now" },
        ...prev,
      ]);

      await loadTeam();

      setTimeout(() => {
        setShowInviteModal(false);
        setInviteEmail("");
        setInviteRole("editor");
        setInviteSuccess(false);
      }, 1200);
    } catch (err: any) {
      showToast(err.message || "Failed to send invite");
    } finally {
      setIsSending(false);
    }
  }

  // ── Revoke Invite ──
  async function handleRevokeInvite(inviteId: string) {
    const invite = invites.find((i) => i.id === inviteId);
    try {
      const res = await fetch("/api/team/invite", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ inviteId }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.error || "Failed");

      setInvites((prev) => prev.filter((i) => i.id !== inviteId));
      showToast(`Invite to ${invite?.email} revoked`);
    } catch (err: any) {
      showToast(err.message || "Failed to revoke invite");
    }
  }

  // ── Change Role ──
  async function handleChangeRole(member: TeamMember, role: Role) {
    try {
      const res = await fetch("/api/team/invite", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ memberId: member.id, action: "change_role", role }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.error || "Failed");

      setMembers((prev) => prev.map((m) => (m.id === member.id ? { ...m, role: role as Role } : m)));
      setRoleChangeTarget(null);
      setShowMemberMenu(null);
      setActivity((prev) => [
        { id: `a-${Date.now()}`, user: "You", avatar: "YO", action: `changed ${member.display_name || member.email}'s role to`, target: role, time: "Just now" },
        ...prev,
      ]);
      showToast(`${member.display_name || member.email} is now ${role}`);
    } catch (err: any) {
      showToast(err.message || "Failed to change role");
    }
  }

  // ── Remove Member ──
  async function handleRemoveMember(member: TeamMember) {
    try {
      const res = await fetch("/api/team/invite", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ memberId: member.id, action: "remove" }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.error || "Failed");

      setMembers((prev) => prev.filter((m) => m.id !== member.id));
      setRemoveTarget(null);
      setShowMemberMenu(null);
      setActivity((prev) => [
        { id: `a-${Date.now()}`, user: "You", avatar: "YO", action: `removed ${member.display_name || member.email} from`, target: "the team", time: "Just now" },
        ...prev,
      ]);
      showToast(`${member.display_name || member.email} has been removed`);
    } catch (err: any) {
      showToast(err.message || "Failed to remove member");
    }
  }

  const filteredMembers = members.filter(
    (m) =>
      (m.display_name || "").toLowerCase().includes(search.toLowerCase()) ||
      m.email.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="flex h-full flex-col lg:flex-row">
      {/* Toast */}
      {toast && (
        <div className="fixed top-4 left-1/2 -translate-x-1/2 z-[60] flex items-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 backdrop-blur-md px-4 py-2.5 text-[13px] font-medium text-emerald-300 shadow-lg animate-in slide-in-from-top-2">
          <Check className="h-4 w-4" />
          {toast}
        </div>
      )}

      {/* ── Main Panel ── */}
      <div className="flex flex-1 flex-col border-r border-foreground/[0.05] min-h-0">
        <div className="flex flex-col gap-4 border-b border-foreground/[0.05] px-6 py-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="font-display text-xl font-semibold text-white">Team</h1>
            <p className="mt-0.5 text-[13px] text-slate-400">
              {members.length} member{members.length !== 1 ? "s" : ""} · {invites.length} pending invite{invites.length !== 1 ? "s" : ""}
            </p>
          </div>
          <Button variant="gradient" className="gap-2" onClick={() => setShowInviteModal(true)}>
            <UserPlus className="h-4 w-4" />
            Invite Member
          </Button>
        </div>

        <div className="border-b border-foreground/[0.05] px-6 py-3">
          <div className="relative max-w-xs">
            <Search className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-500" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search members..."
              className="h-8 w-full rounded-lg border border-foreground/[0.08] bg-foreground/[0.02] pl-8 pr-3 text-[12px] text-slate-200 placeholder:text-slate-600 outline-none focus:border-foreground/20 transition-colors"
            />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-2">
          {loading ? (
            <div className="flex items-center justify-center py-20">
              <Loader2 className="h-6 w-6 animate-spin text-violet-400" />
            </div>
          ) : (
            <>
              {filteredMembers.map((member) => {
                const badge = roleBadge(member.role);
                const name = member.display_name || member.email.split("@")[0];
                return (
                  <div key={member.id} className="group relative flex items-center gap-4 rounded-xl border border-foreground/[0.04] bg-foreground/[0.015] p-4 transition-all hover:border-foreground/[0.1] hover:bg-foreground/[0.03]">
                    <div className={cn("flex h-10 w-10 items-center justify-center rounded-full text-[13px] font-semibold text-white", avatarGradient(name))}>
                      {initials(name)}
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <p className="text-[14px] font-medium text-white truncate">{name}</p>
                        <span className={cn("flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-medium", badge.color)}>
                          <badge.icon className="h-2.5 w-2.5" />
                          {badge.label}
                        </span>
                      </div>
                      <p className="mt-0.5 text-[12px] text-slate-500 truncate">{member.email}</p>
                    </div>

                    <div className="hidden sm:flex flex-col items-end gap-1">
                      <span className="flex items-center gap-1 text-[11px] text-slate-500">
                        <Clock className="h-3 w-3" />
                        {formatRelativeTime(member.joined_at)}
                      </span>
                    </div>

                    {member.role !== "owner" && !member.isOwner && (
                      <div className="relative">
                        <button
                          onClick={() => setShowMemberMenu(showMemberMenu === member.id ? null : member.id)}
                          className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 hover:text-white hover:bg-foreground/[0.06] transition-colors opacity-0 group-hover:opacity-100"
                        >
                          <MoreHorizontal className="h-4 w-4" />
                        </button>

                        {showMemberMenu === member.id && (
                          <div className="absolute right-0 top-10 z-20 w-44 rounded-xl border border-foreground/[0.08] bg-[hsl(222,20%,10%)] py-1 shadow-xl">
                            <button onClick={() => { setRoleChangeTarget(member); setNewRole(member.role); setShowMemberMenu(null); }} className="flex w-full items-center gap-2 px-3 py-2 text-[12px] text-slate-300 hover:bg-foreground/[0.05] transition-colors">
                              <Shield className="h-3.5 w-3.5" /> Change role
                            </button>
                            <button onClick={() => { navigator.clipboard.writeText(member.email); showToast("Email copied!"); setShowMemberMenu(null); }} className="flex w-full items-center gap-2 px-3 py-2 text-[12px] text-slate-300 hover:bg-foreground/[0.05] transition-colors">
                              <Mail className="h-3.5 w-3.5" /> Copy email
                            </button>
                            <button onClick={() => { setRemoveTarget(member); setShowMemberMenu(null); }} className="flex w-full items-center gap-2 px-3 py-2 text-[12px] text-red-400 hover:bg-red-500/10 transition-colors">
                              <Trash2 className="h-3.5 w-3.5" /> Remove
                            </button>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}

              {/* Pending Invites */}
              {invites.length > 0 && (
                <div className="mt-6">
                  <p className="mb-3 px-1 text-[11px] font-medium uppercase tracking-widest text-slate-600">
                    Pending Invitations ({invites.length})
                  </p>
                  {invites.map((invite) => {
                    const badge = roleBadge(invite.role);
                    return (
                      <div key={invite.id} className="flex items-center gap-4 rounded-xl border border-dashed border-foreground/[0.06] bg-foreground/[0.01] p-4 mb-2">
                        <div className="flex h-10 w-10 items-center justify-center rounded-full border border-foreground/[0.08] bg-foreground/[0.03]">
                          <Mail className="h-4 w-4 text-slate-500" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-[13px] font-medium text-slate-300 truncate">{invite.email}</p>
                          <p className="mt-0.5 text-[11px] text-slate-600">Sent {formatRelativeTime(invite.sent_at)}</p>
                        </div>
                        <span className={cn("flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-medium", badge.color)}>
                          <badge.icon className="h-2.5 w-2.5" />
                          {badge.label}
                        </span>
                        <button onClick={() => handleRevokeInvite(invite.id)} className="flex h-7 w-7 items-center justify-center rounded-lg text-slate-500 hover:text-red-400 hover:bg-red-500/10 transition-colors" title="Revoke invite">
                          <X className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}
            </>
          )}
        </div>
      </div>

      {/* ── Activity Sidebar ── */}
      <div className="hidden w-full flex-col bg-[hsl(222,24%,5%)] lg:flex lg:w-80 xl:w-96">
        <div className="border-b border-foreground/[0.05] px-5 py-4">
          <h2 className="text-[14px] font-semibold text-white">Activity Log</h2>
          <p className="mt-0.5 text-[11px] text-slate-500">Recent team actions</p>
        </div>
        <div className="flex-1 overflow-y-auto p-4 space-y-1">
          {activity.length === 0 ? (
            <p className="text-center text-[12px] text-slate-600 py-8">Actions you take will appear here</p>
          ) : (
            activity.map((item) => (
              <div key={item.id} className="flex gap-3 rounded-xl p-3 transition-colors hover:bg-foreground/[0.02]">
                <div className={cn("flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[10px] font-semibold text-white", avatarGradient(item.user))}>
                  {item.avatar}
                </div>
                <div className="min-w-0">
                  <p className="text-[12px] leading-relaxed text-slate-300">
                    <span className="font-medium text-white">{item.user}</span>{" "}
                    {item.action}{" "}
                    {item.target && <span className="font-medium text-violet-400">{item.target}</span>}
                  </p>
                  <p className="mt-0.5 text-[10px] text-slate-600">{item.time}</p>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* ── Invite Modal ── */}
      {showInviteModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm" onClick={() => { if (!isSending) { setShowInviteModal(false); setInviteSuccess(false); } }}>
          <div className="w-full max-w-md rounded-2xl border border-foreground/[0.08] bg-[hsl(222,20%,8%)] p-6 shadow-2xl" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-5">
              <div>
                <h3 className="text-lg font-semibold text-white">Invite Team Member</h3>
                <p className="mt-0.5 text-[12px] text-slate-500">They&apos;ll receive an email with a link to join</p>
              </div>
              <button onClick={() => setShowInviteModal(false)} className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 hover:text-white hover:bg-foreground/[0.06] transition-colors">
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="mb-1.5 block text-[12px] font-medium text-slate-400">Email address</label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
                  <input
                    type="email"
                    value={inviteEmail}
                    onChange={(e) => setInviteEmail(e.target.value)}
                    placeholder="teammate@company.com"
                    className="w-full rounded-xl border border-foreground/[0.08] bg-foreground/[0.02] py-2.5 pl-10 pr-4 text-[13px] text-white placeholder:text-slate-600 outline-none focus:border-violet-500/50 transition-colors"
                    onKeyDown={(e) => { if (e.key === "Enter") handleSendInvite(); }}
                  />
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-[12px] font-medium text-slate-400">Role</label>
                <div className="relative">
                  <button
                    onClick={() => setShowRoleDropdown(!showRoleDropdown)}
                    className="flex w-full items-center justify-between rounded-xl border border-foreground/[0.08] bg-foreground/[0.02] px-4 py-2.5 text-[13px] text-white transition-colors hover:border-foreground/[0.15]"
                  >
                    <span className="flex items-center gap-2">
                      {inviteRole === "editor" && <Edit3 className="h-3.5 w-3.5 text-violet-400" />}
                      {inviteRole === "viewer" && <Eye className="h-3.5 w-3.5 text-slate-400" />}
                      {inviteRole === "editor" ? "Editor" : "Viewer"}
                    </span>
                    <ChevronDown className="h-4 w-4 text-slate-500" />
                  </button>
                  {showRoleDropdown && (
                    <div className="absolute left-0 right-0 top-12 z-10 rounded-xl border border-foreground/[0.08] bg-[hsl(222,20%,10%)] py-1 shadow-xl">
                      <button onClick={() => { setInviteRole("editor"); setShowRoleDropdown(false); }} className="flex w-full items-center gap-2 px-4 py-2.5 text-[13px] text-slate-300 hover:bg-foreground/[0.05]">
                        <Edit3 className="h-3.5 w-3.5 text-violet-400" />
                        <div className="text-left"><p className="font-medium">Editor</p><p className="text-[11px] text-slate-500">Can create, edit, and publish posts</p></div>
                      </button>
                      <button onClick={() => { setInviteRole("viewer"); setShowRoleDropdown(false); }} className="flex w-full items-center gap-2 px-4 py-2.5 text-[13px] text-slate-300 hover:bg-foreground/[0.05]">
                        <Eye className="h-3.5 w-3.5 text-slate-400" />
                        <div className="text-left"><p className="font-medium">Viewer</p><p className="text-[11px] text-slate-500">Can view analytics and content only</p></div>
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>

            <div className="mt-6 flex gap-3">
              <Button variant="outline" className="flex-1" onClick={() => { setShowInviteModal(false); setInviteSuccess(false); }} disabled={isSending}>Cancel</Button>
              <Button variant="gradient" className="flex-1 gap-2" onClick={handleSendInvite} disabled={!inviteEmail.trim() || isSending}>
                {isSending ? (<><Loader2 className="h-4 w-4 animate-spin" /> Sending...</>) : inviteSuccess ? (<><Check className="h-4 w-4" /> Sent!</>) : (<><Send className="h-4 w-4" /> Send Invite</>)}
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* ── Change Role Modal ── */}
      {roleChangeTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm" onClick={() => setRoleChangeTarget(null)}>
          <div className="w-full max-w-sm rounded-2xl border border-foreground/[0.08] bg-[hsl(222,20%,8%)] p-6 shadow-2xl" onClick={(e) => e.stopPropagation()}>
            <h3 className="text-lg font-semibold text-white mb-1">Change Role</h3>
            <p className="text-[12px] text-slate-500 mb-5">Update {roleChangeTarget.display_name || roleChangeTarget.email}&apos;s permissions</p>
            <div className="space-y-2">
              {(["editor", "viewer"] as Role[]).map((role) => {
                const b = roleBadge(role);
                const selected = newRole === role;
                return (
                  <button key={role} onClick={() => setNewRole(role)} className={cn("flex w-full items-center gap-3 rounded-xl border p-3.5 transition-all", selected ? "border-violet-500/30 bg-violet-500/10" : "border-foreground/[0.06] bg-foreground/[0.02] hover:border-foreground/[0.12]")}>
                    <b.icon className={cn("h-4 w-4", selected ? "text-violet-400" : "text-slate-500")} />
                    <div className="text-left flex-1">
                      <p className={cn("text-[13px] font-medium", selected ? "text-white" : "text-slate-300")}>{b.label}</p>
                      <p className="text-[11px] text-slate-500">{role === "editor" ? "Can create, edit, and publish posts" : "Can view analytics and content only"}</p>
                    </div>
                    {selected && <Check className="h-4 w-4 text-violet-400" />}
                  </button>
                );
              })}
            </div>
            <div className="mt-5 flex gap-3">
              <Button variant="outline" className="flex-1" onClick={() => setRoleChangeTarget(null)}>Cancel</Button>
              <Button variant="gradient" className="flex-1" onClick={() => handleChangeRole(roleChangeTarget, newRole)} disabled={newRole === roleChangeTarget.role}>Save Changes</Button>
            </div>
          </div>
        </div>
      )}

      {/* ── Remove Confirmation ── */}
      {removeTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm" onClick={() => setRemoveTarget(null)}>
          <div className="w-full max-w-sm rounded-2xl border border-red-500/20 bg-[hsl(222,20%,8%)] p-6 shadow-2xl" onClick={(e) => e.stopPropagation()}>
            <h3 className="text-lg font-semibold text-white mb-1">Remove Member</h3>
            <p className="text-[13px] text-slate-400 mb-5">
              Are you sure you want to remove <span className="font-medium text-white">{removeTarget.display_name || removeTarget.email}</span> from the team?
            </p>
            <div className="flex gap-3">
              <Button variant="outline" className="flex-1" onClick={() => setRemoveTarget(null)}>Cancel</Button>
              <Button className="flex-1 gap-2 bg-red-500/20 text-red-400 border border-red-500/30 hover:bg-red-500/30" onClick={() => handleRemoveMember(removeTarget)}>
                <Trash2 className="h-4 w-4" /> Remove
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
