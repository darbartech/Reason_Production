import { createHash, randomUUID } from 'node:crypto';
import { fail, json } from '@/lib/server/http';
import { requireAdminRole, runAdmin } from '@/lib/server/guard';

export const dynamic = 'force-dynamic';

export async function POST(req: Request) {
  return runAdmin(req, { bodyLimit: 2_000 }, async ({ user, body }) => {
    const denied = requireAdminRole(user);
    if (denied) return denied;

    const cloudName = process.env.CLOUDINARY_CLOUD_NAME?.trim();
    const apiKey = process.env.CLOUDINARY_API_KEY?.trim();
    const apiSecret = process.env.CLOUDINARY_API_SECRET?.trim();
    if (!cloudName || !/^[a-z0-9-]+$/i.test(cloudName) || !apiKey || !apiSecret) {
      console.error('[cloudinary] Upload settings are not configured.');
      return fail(503, 'Image uploads are not configured yet.');
    }

    const slug = String(body.slug ?? '').trim().toLowerCase();
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) || slug.length > 100) {
      return fail(400, 'Enter a valid profile ID before uploading an image.');
    }

    const timestamp = Math.floor(Date.now() / 1000);
    const folder = 'reasons/team';
    const publicId = `${slug}-${randomUUID()}`;
    const params = { folder, public_id: publicId, timestamp: String(timestamp) };
    const signingString = Object.entries(params)
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([key, value]) => `${key}=${value}`)
      .join('&');
    const signature = createHash('sha1').update(`${signingString}${apiSecret}`).digest('hex');

    return json({ cloudName, apiKey, timestamp, folder, publicId, signature });
  });
}
