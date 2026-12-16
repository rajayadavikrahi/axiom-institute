import 'server-only';
import { hashPassword } from './auth';
import { tx } from './db';
import { lock, randomPassword } from './vault';
/** "Ankit sir (A.K. sir)" becomes "ankit". */
const idFor = (name: string) => name.toLowerCase().replace(/\(.*?\)/g, ' ').replace(/\b(sir|ma.?am|madam|mr|mrs|ms|miss|dr|prof)\b\.?/g, ' ').trim().split(/\s+/)[0].replace(/[^a-z0-9]/g, '').slice(0, 30);
export const fillTeacherLogins = () => tx(async (query) => {
  const rows = await query('update teachers set login_made = true where not login_made returning id, name, subjects');
  for (const t of rows) {
    const short = idFor(t.name), base = short.length >= 3 ? short : `teacher${short}`, password = randomPassword(12);
    let id = base;
    for (let n = 2; (await query('select 1 from admins where email = $1', [id])).length; n++) id = `${base}${n}`;
    await query("insert into admins (name, email, role, subjects, password, password_enc, profile_id) values ($1,$2,'teacher',$3,$4,$5,$6)", [t.name.slice(0, 80), id, t.subjects, await hashPassword(password), lock(password), t.id]);
  }
});
