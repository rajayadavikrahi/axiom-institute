export type Role = 'owner' | 'admin' | 'teacher' | 'staff';
export type Section = 'students' | 'exams' | 'attendance' | 'fees' | 'progress' | 'timetable' | 'materials' | 'live' | 'calendar' | 'notices' | 'teachers' | 'toppers' | 'gallery' | 'enquiries' | 'settings' | 'team';
export const ROLE_NAMES: Record<Role, string> = { owner: 'Super admin', admin: 'Admin', teacher: 'Teacher', staff: 'Staff' };
export const ROLE_NOTES: Record<Role, string> = {
  owner: 'Everything, including adding people and changing roles.',
  admin: 'Everything except managing the team.',
  teacher: 'Live classes, notes, lectures, homework, marks, attendance, timetable, calendar and notices. Can look up students but not change them, and can’t see fees.',
  staff: 'Students, fees, attendance, enquiries, calendar, notices and images.',
};
const EDIT: Record<Role, Section[] | 'all'> = {
  owner: 'all',
  admin: ['students', 'exams', 'attendance', 'fees', 'progress', 'timetable', 'materials', 'live', 'calendar', 'notices', 'teachers', 'toppers', 'gallery', 'enquiries', 'settings'],
  teacher: ['exams', 'attendance', 'progress', 'timetable', 'materials', 'live', 'calendar', 'notices'],
  staff: ['students', 'attendance', 'fees', 'progress', 'calendar', 'notices', 'gallery', 'enquiries'],
};
const VIEW: Partial<Record<Role, Section[]>> = { teacher: ['students'] };
/** Teachers have their own panel at /teacher. */
export const home = (r: Role) => (r === 'teacher' ? '/teacher' : '/admin');
/** Roles whose password a super admin sets and can look up. Admins and super admins always choose their own. */
export const keepsPassword = (r: string) => r === 'teacher' || r === 'staff';
export const canEdit = (r: Role, s: Section) => EDIT[r] === 'all' || EDIT[r].includes(s);
export const canView = (r: Role, s: Section) => canEdit(r, s) || !!VIEW[r]?.includes(s);
