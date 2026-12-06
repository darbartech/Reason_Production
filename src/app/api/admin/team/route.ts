import { query } from '@/lib/server/db';
import { fail, json } from '@/lib/server/http';
import { requireAdminRole, runAdmin } from '@/lib/server/guard';

export const dynamic = 'force-dynamic';
const COLS = 'slug, name, role, bio, photo, photo_url AS "photoUrl", specialisations, languages, qualifications, active, sort_order AS "sortOrder"';
const arrays = (v: unknown) => Array.isArray(v) && v.every(x => typeof x === 'string' && x.length <= 120) ? v : [];
function member(b: Record<string, unknown>) {
  const slug = String(b.slug ?? '').trim().toLowerCase();
  const name = String(b.name ?? '').trim();
  const role = String(b.role ?? '').trim();
  const photo = String(b.photo ?? '').trim();
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) || slug.length > 100 || !name || name.length > 120 || !role || role.length > 120) return null;
  if (photo && !/^team-[a-z0-9-]+$/.test(photo)) return null;
  const photoUrl = String(b.photoUrl ?? '').trim();
  if (photoUrl && !/^https:\/\/res\.cloudinary\.com\/[a-z0-9_-]+\/image\/upload\//i.test(photoUrl)) return null;
  const bio = String(b.bio ?? '').trim();
  if (bio.length > 2000) return null;
  return { slug, name, role, bio, photo: photoUrl ? '' : photo, photoUrl, specialisations: arrays(b.specialisations), languages: arrays(b.languages), qualifications: arrays(b.qualifications), active: b.active !== false, order: Number.isInteger(b.sortOrder) ? Number(b.sortOrder) : 0 };
}
export async function GET(req: Request) {
  return runAdmin(req, {}, async ({ user }) => {
    const denied = requireAdminRole(user); if (denied) return denied;
    const { rows } = await query(`SELECT ${COLS} FROM team_members ORDER BY sort_order, name`);
    return json({ members: rows });
  });
}
export async function POST(req: Request) {
  return runAdmin(req, { bodyLimit: 20_000 }, async ({ user, body }) => {
    const denied = requireAdminRole(user); if (denied) return denied;
    const m = member(body); if (!m) return fail(400, 'Check the team member fields.');
    const { rows } = await query(`INSERT INTO team_members (slug,name,role,bio,photo,photo_url,specialisations,languages,qualifications,active,sort_order) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11) RETURNING ${COLS}`,
      [m.slug,m.name,m.role,m.bio,m.photo || null,m.photoUrl || null,m.specialisations,m.languages,m.qualifications,m.active,m.order]);
    return json({ member: rows[0] }, 201);
  });
}
