import { getAdmin } from '@/lib/auth';
import { fileUrl } from '@/lib/cloudinary';
import { q } from '@/lib/db';
import { getStudent } from '@/lib/student';
/** Opens a study file for logged-in staff, or for a student of the class it was posted to. */
export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const id = Number((await params).id);
  if (!Number.isSafeInteger(id) || id < 1 || id > 2147483647) return new Response('Not found', { status: 404 });
  const [admin, student] = await Promise.all([getAdmin(), getStudent()]);
  if (!admin && !student) return new Response('Log in to the student panel to open this file.', { status: 401 });
  const [m] = await q('select file, class, visible from materials where id = $1', [id]);
  if (!m?.file || (!admin && (m.class !== student!.class || !m.visible))) return new Response('Not found', { status: 404 });
  return new Response(null, { status: 302, headers: { Location: fileUrl(m.file), 'Cache-Control': 'private, no-store' } });
}
