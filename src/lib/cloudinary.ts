import 'server-only';
import { createHash, randomBytes } from 'node:crypto';

function creds() {
  const m = /^cloudinary:\/\/(\w+):([\w-]+)@([\w-]+)$/.exec((process.env.CLOUDINARY_URL ?? '').trim());
  if (!m) throw new Error('Image storage is not set up: CLOUDINARY_URL is missing.');
  return { key: m[1], secret: m[2], cloud: m[3] };
}
const sign = (params: Record<string, string>, secret: string) =>
  createHash('sha1').update(Object.keys(params).sort().map((k) => `${k}=${params[k]}`).join('&') + secret).digest('hex');

export const IMAGE_ID = /^axiom\/[\w/-]{1,120}$/;

/** Signature for one direct browser upload. The file never passes through our server. */
export function uploadTicket() {
  const { key, secret, cloud } = creds();
  const params = { allowed_formats: 'jpg,jpeg,png,webp,heic,gif', public_id: `axiom/${randomBytes(12).toString('hex')}`, timestamp: String(Math.floor(Date.now() / 1000)), transformation: 'c_limit,h_2000,w_2000' };
  return { url: `https://api.cloudinary.com/v1_1/${cloud}/image/upload`, fields: { ...params, api_key: key, signature: sign(params, secret) } };
}
export const FILE_TYPES = ['pdf', 'doc', 'docx', 'ppt', 'pptx', 'jpg', 'jpeg', 'png'];
export const FILE_ID = new RegExp(`^axiom/files/[0-9a-f]{24}\\.(${FILE_TYPES.join('|')})$`);
/** Notes are stored privately. They open only through /files/[id], which checks who is asking. */
export function fileTicket(ext: string) {
  if (!FILE_TYPES.includes(ext)) throw new Error('Cloudinary: file type not allowed');
  const { key, secret, cloud } = creds();
  const params = { public_id: `axiom/files/${randomBytes(12).toString('hex')}.${ext}`, timestamp: String(Math.floor(Date.now() / 1000)), type: 'authenticated' };
  return { url: `https://api.cloudinary.com/v1_1/${cloud}/raw/upload`, fields: { ...params, api_key: key, signature: sign(params, secret) } };
}
export function fileUrl(id: string) {
  const { key, secret, cloud } = creds(), now = Math.floor(Date.now() / 1000);
  const params = { expires_at: String(now + 300), public_id: id, timestamp: String(now), type: 'authenticated' };
  return `https://api.cloudinary.com/v1_1/${cloud}/raw/download?${new URLSearchParams({ ...params, api_key: key, signature: sign(params, secret) })}`;
}
export async function deleteFile(id: string | null | undefined) {
  if (!id || !FILE_ID.test(id)) return;
  const { key, secret, cloud } = creds();
  const params = { public_id: id, timestamp: String(Math.floor(Date.now() / 1000)), type: 'authenticated' };
  await fetch(`https://api.cloudinary.com/v1_1/${cloud}/raw/destroy`, { method: 'POST', body: new URLSearchParams({ ...params, api_key: key, signature: sign(params, secret) }) });
}
export async function deleteImage(id: string | null | undefined) {
  if (!id || !IMAGE_ID.test(id)) return;
  const { key, secret, cloud } = creds();
  const params = { invalidate: 'true', public_id: id, timestamp: String(Math.floor(Date.now() / 1000)) };
  const r = await fetch(`https://api.cloudinary.com/v1_1/${cloud}/image/destroy`, { method: 'POST', body: new URLSearchParams({ ...params, api_key: key, signature: sign(params, secret) }) });
  if (!r.ok) throw new Error('Cloudinary could not delete the image. Try again.');
}
