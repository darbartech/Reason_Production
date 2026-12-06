import { query } from '@/lib/server/db';
import { fail, json } from '@/lib/server/http';
import { requireAdminRole, runAdmin } from '@/lib/server/guard';
export const dynamic = 'force-dynamic';
const COLS = 'slug, name, role, bio, photo, photo_url AS "photoUrl", specialisations, languages, qualifications, active, sort_order AS "sortOrder"';
type Context = { params: Promise<{ slug: string }> };
export async function PUT(req: Request, { params }: Context) {
  return runAdmin(req, { bodyLimit: 20_000 }, async ({ user, body }) => {
    const denied = requireAdminRole(user); if (denied) return denied;
    const { slug } = await params;
    const name = String(body.name ?? '').trim(), role = String(body.role ?? '').trim(), bio = String(body.bio ?? '').trim(), photo = String(body.photo ?? '').trim(), photoUrl = String(body.photoUrl ?? '').trim();
    const validArray = (v: unknown) => Array.isArray(v) && v.every(x => typeof x === 'string' && x.length <= 120);
    if (!name || name.length > 120 || !role || role.length > 120 || bio.length > 2000 || (photo && !/^team-[a-z0-9-]+$/.test(photo)) || (photoUrl && !/^https:\/\/res\.cloudinary\.com\/[a-z0-9_-]+\/image\/upload\//i.test(photoUrl)) || !['specialisations','languages','qualifications'].every(k => body[k] === undefined || validArray(body[k]))) return fail(400, 'Check the team member fields.');
    const { rows } = await query(`UPDATE team_members SET name=$2, role=$3, bio=$4, photo=$5, photo_url=$6, specialisations=$7, languages=$8, qualifications=$9, active=$10, sort_order=$11 WHERE slug=$1 RETURNING ${COLS}`,
      [slug,name,role,bio,photoUrl ? null : photo || null,photoUrl || null,body.specialisations ?? [],body.languages ?? [],body.qualifications ?? [],body.active !== false,Number.isInteger(body.sortOrder) ? body.sortOrder : 0]);
    return rows[0] ? json({ member: rows[0] }) : fail(404, 'Team member not found.');
  });
}
export async function DELETE(req: Request, { params }: Context) {
  return runAdmin(req, {}, async ({ user }) => {
    const denied = requireAdminRole(user); if (denied) return denied;
    const { slug } = await params;
    const { rowCount } = await query('DELETE FROM team_members WHERE slug=$1', [slug]);
    return rowCount ? json({ success: true }) : fail(404, 'Team member not found.');
  });
}
