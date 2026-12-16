import { requireAdmin } from '@/lib/auth';
import { canEdit, keepsPassword } from '@/lib/roles';
import { getSettings } from '@/lib/settings';
import { Password, SiteSettings } from '@/components/admin/Settings';
export default async function SettingsPage() {
  const me = await requireAdmin();
  return <><header><h1>Settings</h1></header>{canEdit(me.role, 'settings') && <SiteSettings initial={await getSettings()} />}<Password seen={keepsPassword(me.role)} /></>;
}
