import { SITE } from '@/lib/site';
export default function sitemap() { return ['', '/student', '/results'].map((p) => ({ url: `${SITE}${p}` })); }
