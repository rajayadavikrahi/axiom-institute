import { CLASSES, DAYS } from './format';
import type { Section } from './roles';

export type Field = {
  name: string; label: string; type?: 'text' | 'textarea' | 'date' | 'number' | 'select' | 'image' | 'checkbox' | 'tel' | 'email' | 'url' | 'time' | 'file';
  required?: boolean; options?: { value: string; label: string }[]; hint?: string; initial?: string; list?: boolean; max?: number;
};
export type Resource = { table: string; title: string; one: string; intro: string; empty: string; order: string; fields: Field[]; filter?: string; section?: Section; check?: (v: Record<string, any>) => string | undefined };

const opts = (...v: string[]) => v.map((x) => ({ value: x, label: x || 'Not set' }));
const classes = CLASSES.map((c) => ({ value: c, label: `Class ${c}` }));
const visible: Field = { name: 'visible', label: 'Show on website', type: 'checkbox', initial: 'true', list: true };
const position: Field = { name: 'position', label: 'Order', type: 'number', initial: '0', hint: 'Lower numbers come first.' };

export const youtubeId = (u: string) => /(?:youtu\.be\/|youtube\.com\/(?:watch\?(?:.*&)?v=|live\/|video\/|shorts\/|embed\/))([\w-]{11})/.exec(u ?? '')?.[1];

/** Every table the admin panel can edit with the shared list and form. Only fields named here can be written. */
export const RESOURCES = {
  students: { table: 'students', title: 'Students', one: 'student', filter: 'class', order: "class::int, division, nullif(regexp_replace(roll_no, '\\D', '', 'g'), '')::numeric nulls last, name", intro: 'Roll number and date of birth are what a student uses to log in to the student panel.', empty: 'Add your first student, or import a whole class from a spreadsheet.', fields: [
    { name: 'photo', label: 'Photo', type: 'image' },
    { name: 'name', label: 'Full name', required: true, list: true },
    { name: 'class', label: 'Class', type: 'select', options: classes, required: true, list: true },
    { name: 'division', label: 'Division or batch', hint: 'Leave empty if there is only one.', list: true, max: 20 },
    { name: 'roll_no', label: 'Roll number', required: true, list: true, max: 20 },
    { name: 'dob', label: 'Date of birth', type: 'date', required: true },
    { name: 'stream', label: 'Stream', type: 'select', options: opts('', 'Science', 'Commerce', 'Arts') },
    { name: 'medium', label: 'Medium', type: 'select', options: opts('', 'English', 'Hindi', 'Marathi') },
    { name: 'gender', label: 'Gender', type: 'select', options: opts('', 'Female', 'Male', 'Other') },
    { name: 'guardian', label: 'Parent or guardian' },
    { name: 'phone', label: 'Phone', type: 'tel', list: true },
    { name: 'email', label: 'Email', type: 'email' },
    { name: 'address', label: 'Address', type: 'textarea' },
    { name: 'admitted_on', label: 'Admission date', type: 'date' },
    { name: 'total_fee', label: 'Total fee (₹)', type: 'number', initial: '0' },
    { name: 'status', label: 'Status', type: 'select', options: opts('Active', 'Left', 'Completed'), initial: 'Active', list: true },
  ] },
  notices: { table: 'notices', title: 'Notices', one: 'notice', filter: 'class', order: 'posted_on desc, id desc', intro: 'Visible notices appear on the website straight away.', empty: 'Post your first notice: a holiday, a test date, an admission update.', fields: [
    { name: 'title', label: 'Title', required: true, list: true },
    { name: 'body', label: 'Details', type: 'textarea' },
    { name: 'class', label: 'For', type: 'select', options: [{ value: '', label: 'Everyone' }, ...classes], list: true },
    { name: 'link', label: 'Link', type: 'url' },
    { name: 'posted_on', label: 'Date', type: 'date', required: true, initial: 'today', list: true }, visible,
  ] },
  materials: { table: 'materials', title: 'Study posts', one: 'post', filter: 'class', order: 'posted_on desc, id desc', intro: 'Share notes, homework, question papers and lectures. Students see posts for their class in the student panel.', empty: 'Post the first notes, homework or lecture for a class.',
    check: (v) => v.kind === 'Lecture' && !v.link ? 'Add the YouTube link for this lecture.' : v.public && !(v.kind === 'Lecture' && youtubeId(v.link)) ? 'Only a lecture with a YouTube link can go on the public website.' : v.kind === 'Homework' ? (!v.due_on ? 'Set a due date for this homework.' : undefined) : !v.link && !v.file ? 'Add a link or upload a file.' : undefined,
    fields: [
    { name: 'kind', label: 'Type', type: 'select', options: opts('Notes', 'Homework', 'Question paper', 'Lecture', 'Other'), required: true, initial: 'Notes', list: true },
    { name: 'title', label: 'Title', required: true, list: true },
    { name: 'class', label: 'Class', type: 'select', options: classes, required: true, list: true },
    { name: 'subject', label: 'Subject', required: true, list: true },
    { name: 'teacher', label: 'Teacher' },
    { name: 'details', label: 'Instructions', type: 'textarea' },
    { name: 'file', label: 'File', type: 'file', hint: 'PDF, Word, PowerPoint or image, up to 10 MB. Only staff and students of this class can open it.' },
    { name: 'link', label: 'Link', type: 'url', hint: 'YouTube or Google Drive. Anyone with the link must be able to open it.' },
    { name: 'posted_on', label: 'Posted on', type: 'date', required: true, initial: 'today', list: true },
    { name: 'due_on', label: 'Due date', type: 'date', hint: 'For homework.' },
    { ...visible, label: 'Show to students' },
    { name: 'public', label: 'Also show this lecture on the public website', type: 'checkbox', initial: 'false' },
  ] },
  live: { table: 'live_classes', title: 'Live classes', one: 'live class', filter: 'class', order: "state = 'Live now' desc, starts_on desc, starts desc, id desc", intro: '', empty: 'Add your next live class, or a recording you already have on YouTube.',
    check: (v) => v.link && !youtubeId(v.link) ? 'That isn’t a YouTube video link. In YouTube, press Share and copy the link.' : v.state !== 'Coming up' && !v.link ? 'Add the YouTube link. Only a class that is coming up can be saved without one.' : undefined,
    fields: [
    { name: 'title', label: 'Title', required: true, list: true },
    { name: 'class', label: 'Class', type: 'select', options: classes, required: true, list: true },
    { name: 'subject', label: 'Subject', required: true, list: true },
    { name: 'teacher', label: 'Teacher', list: true },
    { name: 'starts_on', label: 'Date', type: 'date', required: true, initial: 'today', list: true },
    { name: 'starts', label: 'Start time', type: 'time', list: true },
    { name: 'link', label: 'YouTube link', type: 'url', hint: 'Set the video to Unlisted on YouTube. You can add this later, just before you start.' },
    { name: 'state', label: 'Status', type: 'select', options: opts('Coming up', 'Live now', 'Recording'), required: true, initial: 'Coming up', list: true },
    { name: 'details', label: 'What will you teach?', type: 'textarea' },
    { ...visible, label: 'Show to students' },
  ] },
  events: { table: 'events', section: 'calendar', title: 'Calendar', one: 'event', filter: 'class', order: 'starts_on desc, id desc', intro: '', empty: 'Add a holiday, parent meeting or extra class.',
    check: (v) => v.ends_on && v.ends_on < v.starts_on ? 'The last day can’t be before the first day.' : undefined,
    fields: [
    { name: 'title', label: 'Title', required: true, list: true },
    { name: 'kind', label: 'Type', type: 'select', options: opts('Event', 'Holiday', 'Extra class', 'Parent meeting', 'Exam'), required: true, initial: 'Event', list: true },
    { name: 'starts_on', label: 'First day', type: 'date', required: true, initial: 'today', list: true },
    { name: 'ends_on', label: 'Last day', type: 'date', hint: 'Leave empty for one day.', list: true },
    { name: 'class', label: 'For', type: 'select', options: [{ value: '', label: 'Everyone' }, ...classes], list: true },
    { name: 'details', label: 'Details', type: 'textarea' }, { ...visible, label: 'Show to students' },
  ] },
  timetable: { table: 'timetable', title: 'Timetable', one: 'lecture slot', filter: 'class', order: `class::int, array_position(array['${DAYS.join("','")}'], day), starts`, intro: 'Students see the timetable for their class in the student panel.', empty: 'Add the first lecture of the week.', fields: [
    { name: 'class', label: 'Class', type: 'select', options: classes, required: true, list: true },
    { name: 'day', label: 'Day', type: 'select', options: opts(...DAYS), required: true, list: true },
    { name: 'starts', label: 'Starts', type: 'time', required: true, list: true },
    { name: 'ends', label: 'Ends', type: 'time', required: true, list: true },
    { name: 'subject', label: 'Subject', required: true, list: true },
    { name: 'teacher', label: 'Teacher', list: true },
  ] },
  teachers: { table: 'teachers', title: 'Teachers', one: 'teacher', order: 'position, id', intro: 'Profiles are shown on the home page. Each new teacher also gets a login for the teacher panel.', empty: 'Add a teacher to show them on the home page.', fields: [
    { name: 'photo', label: 'Photo', type: 'image' },
    { name: 'name', label: 'Name', required: true, list: true },
    { name: 'subjects', label: 'Subjects', required: true, list: true },
    { name: 'about', label: 'About', type: 'textarea', hint: 'Qualifications or experience, in a line or two.' },
    { name: 'icon', label: 'Icon, if there is no photo', type: 'select', options: [{ value: 'book', label: 'Book' }, { value: 'root', label: 'Square root' }, { value: 'flask', label: 'Flask' }, { value: 'atom', label: 'Atom' }], initial: 'book' },
    position, visible,
  ] },
  toppers: { table: 'toppers', title: 'Toppers', one: 'topper', order: 'position, id', intro: 'Shown on the home page. Get the family’s permission before you publish a name or photo.', empty: 'Add a topper and the section appears on the home page.', fields: [
    { name: 'photo', label: 'Photo', type: 'image' },
    { name: 'name', label: 'Name', required: true, list: true },
    { name: 'class', label: 'Class', type: 'select', options: classes, required: true, list: true },
    { name: 'score', label: 'Score', required: true, hint: 'For example 94.6%', list: true },
    { name: 'exam', label: 'Exam and year', hint: 'For example SSC 2026', list: true },
    position, visible,
  ] },
  gallery: { table: 'gallery', title: 'Images', one: 'image', order: 'id desc', intro: 'Every image is stored in your Cloudinary account. Untick “Show on website” to store one privately in this list.', empty: 'Upload your first image: the classroom, an event, a prize day.', fields: [
    { name: 'image', label: 'Image', type: 'image', required: true },
    { name: 'title', label: 'Caption', list: true }, visible,
  ] },
} satisfies Record<string, Resource>;
export type ResourceKey = keyof typeof RESOURCES;
export const isResource = (k: string): k is ResourceKey => Object.hasOwn(RESOURCES, k);
export const sectionOf = (k: ResourceKey): Section => (RESOURCES[k] as Resource).section ?? (k as Section);
