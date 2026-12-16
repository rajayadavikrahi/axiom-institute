import { requireSection } from '@/lib/auth';
import { q } from '@/lib/db';
import { EnquiryTable } from '@/components/admin/Daily';
export default async function Enquiries() {
  await requireSection('enquiries');
  return <><header><h1>Enquiries</h1><p>Sent from the form on the website.</p></header><EnquiryTable rows={await q<any>("select id, name, phone, class, message, status, (created_at at time zone 'Asia/Kolkata')::date::text d from enquiries order by (status='New') desc, id desc limit 500")} /></>;
}
