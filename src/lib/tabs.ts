export const TAB_NAMES = ['Today', 'Live classes', 'Study', 'Marks', 'Attendance', 'Calendar'] as const;
export type Tab = (typeof TAB_NAMES)[number];
