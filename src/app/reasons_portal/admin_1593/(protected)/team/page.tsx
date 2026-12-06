"use client";

import { useCallback, useEffect, useState } from "react";
import { Pencil, Plus, ShieldAlert, Trash2, Upload, X } from "lucide-react";
import Image from "next/image";
import { api, ApiError } from "@/lib/admin/api";
import AdminShell, { useAdminUser } from "@/components/admin/AdminShell";

type Member = {
  slug: string;
  name: string;
  role: string;
  bio: string;
  photo: string | null;
  photoUrl: string | null;
  specialisations: string[];
  languages: string[];
  qualifications: string[];
  active: boolean;
  sortOrder: number;
};
type Draft = Omit<Member, "photo" | "photoUrl"> & { photo: string; photoUrl: string };
const EMPTY: Draft = { slug: "", name: "", role: "", bio: "", photo: "", photoUrl: "", specialisations: [], languages: [], qualifications: [], active: true, sortOrder: 0 };
const field = "w-full rounded-md border border-brand-border bg-white px-3 py-2 text-sm text-primary focus:border-accent outline-none";
const button = "inline-flex items-center gap-1.5 rounded-md border border-brand-border bg-white px-3 py-1.5 text-sm font-medium text-primary hover:bg-primary-50 disabled:opacity-50";
const list = (value: string[]) => value.join(", ");
const parseList = (value: string) => value.split(",").map((item) => item.trim()).filter(Boolean);

export default function AdminTeamPage() {
  return <AdminShell title="Teams"><TeamPanel /></AdminShell>;
}

function TeamPanel() {
  const me = useAdminUser();
  const [members, setMembers] = useState<Member[] | null>(null);
  const [draft, setDraft] = useState<Draft | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [uploading, setUploading] = useState(false);

  const load = useCallback(async () => {
    try {
      const result = await api<{ members: Member[] }>("/team");
      setMembers(result.members);
      setError(null);
    } catch (e) { setError((e as ApiError).message); }
  }, []);
  useEffect(() => {
    // Fetching team data here synchronizes this panel with the admin API.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void load();
  }, [load]);

  if (me.role !== "ADMIN") return <div className="flex items-center gap-2 rounded-md border border-brand-border bg-white px-4 py-3 text-sm text-brand-text-muted"><ShieldAlert size={16} />Only admins can manage team members.</div>;

  const save = async () => {
    if (!draft) return;
    setBusy(true); setError(null); setNotice(null);
    try {
      const payload = { ...draft, slug: draft.slug.trim().toLowerCase(), name: draft.name.trim(), role: draft.role.trim(), bio: draft.bio.trim(), photo: draft.photo.trim(), photoUrl: draft.photoUrl.trim(), specialisations: draft.specialisations, languages: draft.languages, qualifications: draft.qualifications };
      if (members?.some((member) => member.slug === draft.slug)) {
        await api(`/team/${encodeURIComponent(draft.slug)}`, { method: "PUT", body: payload });
        setNotice(`${draft.name} updated.`);
      } else {
        await api("/team", { method: "POST", body: payload });
        setNotice(`${draft.name} added.`);
      }
      setDraft(null); await load();
    } catch (e) { setError((e as ApiError).message); }
    finally { setBusy(false); }
  };

  const uploadPhoto = async (file: File) => {
    if (!draft) return;
    if (!file.type.match(/^image\/(jpeg|png|webp|avif)$/)) {
      setError("Choose a JPEG, PNG, WebP, or AVIF image.");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setError("The image must be 5 MB or smaller.");
      return;
    }
    setUploading(true); setError(null);
    try {
      const signed = await api<{ cloudName: string; apiKey: string; timestamp: number; folder: string; publicId: string; signature: string }>("/team/upload-signature", { method: "POST", body: { slug: draft.slug } });
      const form = new FormData();
      form.append("file", file);
      form.append("api_key", signed.apiKey);
      form.append("timestamp", String(signed.timestamp));
      form.append("folder", signed.folder);
      form.append("public_id", signed.publicId);
      form.append("signature", signed.signature);
      const response = await fetch(`https://api.cloudinary.com/v1_1/${encodeURIComponent(signed.cloudName)}/image/upload`, { method: "POST", body: form });
      const result = await response.json() as { secure_url?: string; error?: { message?: string } };
      if (!response.ok || !result.secure_url) throw new Error(result.error?.message || "Cloudinary could not upload this image.");
      setDraft((current) => current ? { ...current, photoUrl: result.secure_url!, photo: "" } : current);
    } catch (e) {
      setError(e instanceof Error ? e.message : (e as ApiError).message);
    } finally { setUploading(false); }
  };

  const remove = async (member: Member) => {
    if (!window.confirm(`Permanently delete ${member.name}?`)) return;
    setBusy(true); setError(null); setNotice(null);
    try {
      await api(`/team/${encodeURIComponent(member.slug)}`, { method: "DELETE" });
      setNotice(`${member.name} deleted.`); await load();
    } catch (e) { setError((e as ApiError).message); }
    finally { setBusy(false); }
  };

  return <div className="space-y-4">
    <div className="flex flex-wrap items-center justify-between gap-3">
      <p className="text-sm text-brand-text-muted">Manage the people and details shown in the public “Your team” section.</p>
      <button type="button" className={`${button} border-primary bg-primary text-white hover:bg-accent`} disabled={busy} onClick={() => { setDraft({ ...EMPTY }); setError(null); }}><Plus size={14} />Add team member</button>
    </div>
    {error && <div role="alert" className="rounded-md border border-crimson/30 bg-crimson/5 px-4 py-3 text-sm text-crimson">{error}</div>}
    {notice && <div role="status" className="rounded-md border border-brand-border bg-white px-4 py-3 text-sm text-primary">{notice}</div>}
    {draft && <section className="space-y-3 rounded-lg border border-brand-border bg-white p-4" aria-label="Team member form">
      <h2 className="font-semibold text-primary">{members?.some((member) => member.slug === draft.slug) ? "Edit team member" : "New team member"}</h2>
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="text-xs font-medium text-brand-text-muted">Name *<input className={`${field} mt-1`} value={draft.name} maxLength={120} onChange={(e) => setDraft({ ...draft, name: e.target.value, slug: draft.slug || e.target.value.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") })} /></label>
        <label className="text-xs font-medium text-brand-text-muted">Role / job title *<input className={`${field} mt-1`} value={draft.role} maxLength={120} onChange={(e) => setDraft({ ...draft, role: e.target.value })} /></label>
        <label className="text-xs font-medium text-brand-text-muted">Profile ID (URL-safe) *<input className={`${field} mt-1`} value={draft.slug} disabled={members?.some((member) => member.slug === draft.slug)} placeholder="e.g. jane-doe" onChange={(e) => setDraft({ ...draft, slug: e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, "") })} /><span className="mt-1 block font-normal">Used as a unique identifier and cannot be changed after saving.</span></label>
        <div className="text-xs font-medium text-brand-text-muted sm:col-span-2">
          <span className="block">Profile image</span>
          {draft.photoUrl && <div className="relative mt-2 h-36 w-36 overflow-hidden rounded-lg border border-brand-border"><Image src={draft.photoUrl} alt="Team profile preview" fill unoptimized sizes="144px" className="object-cover" /><button type="button" aria-label="Remove uploaded image" className="absolute right-1 top-1 rounded-full bg-white p-1 text-primary shadow" onClick={() => setDraft({ ...draft, photoUrl: "" })}><X size={14} /></button></div>}
          <div className="mt-2 flex flex-wrap items-center gap-3"><label className={`${button} cursor-pointer`}><Upload size={14} />{uploading ? "Uploading…" : "Upload image"}<input className="sr-only" type="file" accept="image/jpeg,image/png,image/webp,image/avif" disabled={uploading || busy} onChange={(e) => { const file = e.target.files?.[0]; if (file) void uploadPhoto(file); e.currentTarget.value = ""; }} /></label><span className="font-normal">JPEG, PNG, WebP, or AVIF · max 5 MB. Uploads directly to Cloudinary.</span></div>
          {draft.photo && <span className="mt-2 block font-normal">Existing local image: {draft.photo}</span>}
        </div>
        <label className="text-xs font-medium text-brand-text-muted sm:col-span-2">Biography<textarea className={`${field} mt-1`} rows={3} maxLength={2000} value={draft.bio} onChange={(e) => setDraft({ ...draft, bio: e.target.value })} /></label>
        <label className="text-xs font-medium text-brand-text-muted">Specialisations<input className={`${field} mt-1`} value={list(draft.specialisations)} placeholder="Counselling, admissions" onChange={(e) => setDraft({ ...draft, specialisations: parseList(e.target.value) })} /><span className="mt-1 block font-normal">Separate items with commas.</span></label>
        <label className="text-xs font-medium text-brand-text-muted">Languages<input className={`${field} mt-1`} value={list(draft.languages)} placeholder="English, Nepali" onChange={(e) => setDraft({ ...draft, languages: parseList(e.target.value) })} /><span className="mt-1 block font-normal">Separate items with commas.</span></label>
        <label className="text-xs font-medium text-brand-text-muted">Qualifications<input className={`${field} mt-1`} value={list(draft.qualifications)} placeholder="BA, IELTS certification" onChange={(e) => setDraft({ ...draft, qualifications: parseList(e.target.value) })} /><span className="mt-1 block font-normal">Separate items with commas.</span></label>
        <label className="text-xs font-medium text-brand-text-muted">Display order<input className={`${field} mt-1`} type="number" value={draft.sortOrder} onChange={(e) => setDraft({ ...draft, sortOrder: Number(e.target.value) })} /></label>
      </div>
      <label className="flex items-center gap-2 text-sm text-primary"><input type="checkbox" checked={draft.active} onChange={(e) => setDraft({ ...draft, active: e.target.checked })} />Show on public website</label>
      <div className="flex gap-2"><button type="button" className="inline-flex min-w-28 items-center justify-center rounded-md border border-blue-700 bg-blue-700 px-4 py-2 text-sm font-semibold text-white hover:border-blue-800 hover:bg-blue-800 disabled:cursor-not-allowed disabled:border-slate-300 disabled:bg-slate-200 disabled:text-slate-700 disabled:opacity-100" disabled={busy || uploading || !draft.name.trim() || !draft.role.trim() || !draft.slug.trim()} onClick={() => void save()}><span>{busy ? "Saving…" : "Save member"}</span></button><button type="button" className={button} disabled={busy} onClick={() => setDraft(null)}>Cancel</button></div>
    </section>}
    {!members && !error && <p className="text-sm text-brand-text-muted">Loading team members…</p>}
    {members && <div className="overflow-x-auto rounded-lg border border-brand-border bg-white"><table className="w-full min-w-[720px] text-left text-[13px]"><thead className="bg-primary-50 text-xs font-semibold uppercase tracking-wide text-primary-500"><tr>{["Name", "Role", "Profile ID", "Status", "Actions"].map((heading) => <th key={heading} className="px-3 py-2.5">{heading}</th>)}</tr></thead><tbody className="divide-y divide-brand-border">{members.map((member) => <tr key={member.slug} className="hover:bg-primary-50/60"><td className="px-3 py-2.5 font-medium text-primary">{member.name}</td><td className="px-3 py-2.5">{member.role}</td><td className="px-3 py-2.5 text-brand-text-muted">{member.slug}</td><td className="px-3 py-2.5">{member.active ? "Active" : "Hidden"}</td><td className="px-3 py-2.5"><div className="flex gap-2"><button type="button" className={button} disabled={busy} onClick={() => { setDraft({ ...member, photo: member.photo ?? "", photoUrl: member.photoUrl ?? "" }); setError(null); }}><Pencil size={13} />Edit</button><button type="button" className={`${button} text-crimson`} disabled={busy} onClick={() => void remove(member)}><Trash2 size={13} />Delete</button></div></td></tr>)}{members.length === 0 && <tr><td colSpan={5} className="px-3 py-6 text-center text-sm text-brand-text-muted">No team members yet. Add your first team member.</td></tr>}</tbody></table></div>}
  </div>;
}
