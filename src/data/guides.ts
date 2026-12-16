/** The picture guide at /docs. Labels here must match the real buttons, so change both together. */
export type Draw = {
  url?: string;              // address shown at the top of the little screen
  menu?: string;             // side menu item to point at
  tab?: string;              // student panel tab to point at
  fields?: [string, string][];
  rows?: string[][];         // the last cell of the first row can be pointed at with `tap`
  buttons?: string[];
  tap?: string;              // the thing to press; gets the hand
  tags?: string[];
  video?: 'play' | 'live';
  big?: string;              // one large word or number
};
export type Step = { say: string; draw: Draw };
export type Who = 'student' | 'teacher' | 'super' | 'staff';
export type Guide = { id: string; title: string; who: Who[]; group: string; steps: Step[]; know?: string[]; only?: string };

export const WHO: Record<Who, string> = { student: 'Student or parent', teacher: 'Teacher', super: 'Admin or super admin', staff: 'Office staff' };
const all: Who[] = ['student', 'teacher', 'super', 'staff'], team: Who[] = ['teacher', 'super', 'staff'], teach: Who[] = ['teacher', 'super'], office: Who[] = ['super', 'staff'];

export const GUIDES: Guide[] = [
  /* start */
  { id: 'doors', group: 'Start here', who: all, title: 'Which door do I use?', steps: [
    { say: 'Students and parents: open Student login, at the top of the website.', draw: { url: '/student', buttons: ['Student login'], tap: 'Student login' } },
    { say: 'Teachers: open Teacher login, at the bottom of the website.', draw: { url: '/teacher', buttons: ['Teacher login'], tap: 'Teacher login' } },
    { say: 'Super admins, admins and office staff: open Staff login, at the bottom of the website.', draw: { url: '/admin', buttons: ['Staff login'], tap: 'Staff login' } },
  ], know: ['Each person sees only their own things. A student can’t open the teacher or staff panel.'] },

  /* student */
  { id: 'student-login', group: 'Student panel', who: ['student'], title: 'Log in as a student', steps: [
    { say: 'Open Student login.', draw: { url: '/', buttons: ['Student login'], tap: 'Student login' } },
    { say: 'Fill in your class, roll number, date of birth and password. The institute gives you the password.', draw: { url: '/student', fields: [['Class', 'Class 12'], ['Roll number', '7'], ['Date of birth', '15/08/2009'], ['Password', '••••••••']] } },
    { say: 'Press Log in. You’re inside!', draw: { url: '/student', buttons: ['Log in'], tap: 'Log in' } },
  ], know: ['Forgot your password? Ask your teacher or the office. They can look it up.', 'On a shared computer, press Log out when you finish.'] },
  { id: 'watch-live', group: 'Student panel', who: ['student'], title: 'Watch a live class', steps: [
    { say: 'Log in and press Live classes. A blinking pink square means a class is on now.', draw: { url: '/student/live', tab: 'Live classes' } },
    { say: 'Press Join live class.', draw: { url: '/student/live', video: 'live', buttons: ['Join live class'], tap: 'Join live class' } },
    { say: 'Fell behind? Press Jump to live to catch up.', draw: { url: '/student/live', video: 'play', buttons: ['Pause', 'Jump to live', 'Full screen'], tap: 'Jump to live' } },
  ], know: ['You only see classes for your own class.', 'If the page says your video access is off, ask the institute.'] },
  { id: 'watch-old', group: 'Student panel', who: ['student'], title: 'Watch an old class again', steps: [
    { say: 'Press Live classes and go down to Past recordings.', draw: { url: '/student/live', tab: 'Live classes' } },
    { say: 'Press the class you want. You can choose a subject first.', draw: { url: '/student/live', rows: [['Electrostatics', 'Physics'], ['Genetics', 'Biology']], tap: 'Genetics' } },
    { say: 'Use Back 10s to hear something again, or change the speed.', draw: { url: '/student/live', video: 'play', buttons: ['Pause', 'Back 10s', '1x'], tap: 'Back 10s' } },
  ] },
  { id: 'see-marks', group: 'Student panel', who: ['student'], title: 'See my marks and download my result', steps: [
    { say: 'Log in and press Marks.', draw: { url: '/student', tab: 'Marks' } },
    { say: 'Look at your marks in each subject, and choose an exam to see its result card.', draw: { url: '/student', rows: [['Physics', '82 / 100'], ['Chemistry', '74 / 100'], ['Biology', '91 / 100']] } },
    { say: 'Press Print or save as PDF to keep the result card.', draw: { url: '/student', buttons: ['Print or save as PDF'], tap: 'Print or save as PDF' } },
    { say: 'In a hurry? Open See result and fill in the same details. You don’t stay logged in.', draw: { url: '/results', buttons: ['See result'], tap: 'See result' } },
  ], know: ['Marks show only after your teacher publishes them.'] },
  { id: 'do-homework', group: 'Student panel', who: ['student'], title: 'Find notes and finish homework', steps: [
    { say: 'Press Study. Notes, homework and lectures are all here.', draw: { url: '/student', tab: 'Study' } },
    { say: 'Press Open file to read it.', draw: { url: '/student', rows: [['Chapter 3 notes', 'Open file']], tap: 'Open file' } },
    { say: 'Finished your homework? Tick Done. Your teacher can see your progress.', draw: { url: '/student', rows: [['Sums 1 to 10', '✓ Done']], tap: '✓ Done' } },
  ] },

  /* live */
  { id: 'youtube-ready', group: 'Live classes', who: teach, title: 'Get YouTube ready (only once)', steps: [
    { say: 'The owner of the AXIOM channel opens YouTube Studio, then Settings, then Permissions, and invites the teacher’s Google account.', draw: { url: 'studio.youtube.com', rows: [['Settings', ''], ['Permissions', 'Invite']], tap: 'Invite' } },
    { say: 'In YouTube Studio press Create, then Go live. The first time, YouTube asks to check a phone number and can take up to 24 hours to switch live on.', draw: { url: 'studio.youtube.com', buttons: ['Create', 'Go live'], tap: 'Go live' } },
  ], know: ['Do this a day or two before the first live class.', 'Never give anyone the Google password of the channel. An invite is safer, and you can take it back.'] },
  { id: 'plan-live', group: 'Live classes', who: teach, title: 'Plan a live class', steps: [
    { say: 'Log in and press Live classes.', draw: { menu: 'Live classes' } },
    { say: 'Press Add live class.', draw: { menu: 'Live classes', buttons: ['Add live class'], tap: 'Add live class' } },
    { say: 'Fill in the title, class, subject, date and start time. Leave the YouTube link empty for now. Status stays on Coming up.', draw: { fields: [['Title', 'Genetics'], ['Class', 'Class 12'], ['Start time', '5:00 pm'], ['Status', 'Coming up']] } },
    { say: 'Press Add live class again. Students now see it under Coming up.', draw: { buttons: ['Add live class'], tap: 'Add live class' } },
  ] },
  { id: 'go-live', group: 'Live classes', who: teach, title: 'Start a live class', steps: [
    { say: 'In YouTube Studio, press Create, then Go live.', draw: { url: 'studio.youtube.com', buttons: ['Create', 'Go live'], tap: 'Go live' } },
    { say: 'Set Visibility to Unlisted. This is the most important step!', draw: { url: 'studio.youtube.com', rows: [['Public', '✗'], ['Unlisted', '✓'], ['Private', '✗']], tap: 'Unlisted' } },
    { say: 'Start your stream, press Share and copy the link.', draw: { url: 'studio.youtube.com', video: 'live', buttons: ['Share'], tap: 'Share' } },
    { say: 'Come back to the AXIOM panel, open Live classes and press Start class.', draw: { menu: 'Live classes', rows: [['Genetics, Class 12', 'Start class']], tap: 'Start class' } },
    { say: 'Paste the link and press Show to students now. Your class can watch!', draw: { fields: [['YouTube link', 'youtube.com/live/…']], buttons: ['Show to students now'], tap: 'Show to students now' } },
  ], know: ['Public means the whole world can watch. Private means even your students can’t. Unlisted is the right one.', 'Keep “Allow embedding” on in YouTube, or the website can’t play the video.'] },
  { id: 'end-live', group: 'Live classes', who: teach, title: 'End the class and keep the recording', steps: [
    { say: 'End the stream in YouTube first.', draw: { url: 'studio.youtube.com', buttons: ['End stream'], tap: 'End stream' } },
    { say: 'In the AXIOM panel, press End class.', draw: { menu: 'Live classes', rows: [['Genetics, Class 12', 'End class']], tap: 'End class' } },
    { say: 'Done! The same video is now under Past recordings for that class.', draw: { url: '/student/live', tags: ['Past recordings'], video: 'play' } },
  ], know: ['YouTube needs some time to get a long video ready.', 'YouTube saves a live stream by itself only if it is shorter than 12 hours.', 'Don’t delete the video on YouTube, or it disappears here too.'] },
  { id: 'old-recording', group: 'Live classes', who: teach, title: 'Add an old unlisted video', steps: [
    { say: 'In YouTube, check the video is Unlisted, and copy its link.', draw: { url: 'studio.youtube.com', rows: [['Vectors', 'Unlisted']], tap: 'Unlisted' } },
    { say: 'In Live classes, press Add live class.', draw: { menu: 'Live classes', buttons: ['Add live class'], tap: 'Add live class' } },
    { say: 'Paste the link, set Status to Recording and save.', draw: { fields: [['Title', 'Vectors'], ['YouTube link', 'youtu.be/…'], ['Status', 'Recording']], buttons: ['Add live class'], tap: 'Add live class' } },
  ] },
  { id: 'who-can-watch', group: 'Live classes', who: teach, title: 'Choose who can watch', steps: [
    { say: 'Open Live classes and go down to Who can watch.', draw: { menu: 'Live classes' } },
    { say: 'Pick the class. Tick a student to let them watch. Take the tick away to stop them.', draw: { rows: [['Asha', '✓ On'], ['Ravi', 'Off']], tap: 'Off' } },
  ], know: ['New students can watch from the start. Turn them off if they shouldn’t.', 'Students can’t click through to YouTube from the player, and the link isn’t shown on the page. A person with technical skill could still dig it out, and anyone can film a screen. If a link leaks, delete that video and upload it again.'] },

  /* results */
  { id: 'post-result', group: 'Marks and results', who: teach, title: 'Post a result', steps: [
    { say: 'Press Exams and marks.', draw: { menu: 'Exams and marks' } },
    { say: 'Press Create exam. Write its name, class and date.', draw: { fields: [['Exam name', 'Unit test 2'], ['Class', 'Class 10'], ['Date', '12/12/2026']], buttons: ['Create exam'], tap: 'Create exam' } },
    { say: 'Add each subject, what it is out of, and the marks needed to pass.', draw: { rows: [['Subject', 'Out of', 'To pass'], ['Maths', '100', '35'], ['Marathi', '100', '35']] } },
    { say: 'Type each student’s marks. Write AB if they were absent. Then press Save marks.', draw: { rows: [['Asha', '82', '74'], ['Ravi', 'AB', '61']], buttons: ['Save marks'], tap: 'Save marks' } },
    { say: 'Press Publish result. Now students and parents can see it.', draw: { tags: ['Draft'], buttons: ['Publish result'], tap: 'Publish result' } },
  ], know: ['Until you publish, only the team can see the marks.', 'Totals, percentages and ranks are worked out for you.', 'Made a mistake? Press Unpublish result, fix it, save, and publish again.'] },

  /* teaching */
  { id: 'attendance', group: 'Daily teaching', who: team, title: 'Mark attendance', steps: [
    { say: 'Press Attendance, then choose the class and date.', draw: { menu: 'Attendance' } },
    { say: 'Press Present, Absent or Late for each student. Mark the rest present fills in everyone else.', draw: { rows: [['Asha', 'Present'], ['Ravi', 'Absent']], buttons: ['Mark the rest present'], tap: 'Mark the rest present' } },
    { say: 'Press Save attendance.', draw: { buttons: ['Save attendance'], tap: 'Save attendance' } },
  ] },
  { id: 'post-notes', group: 'Daily teaching', who: teach, title: 'Post notes, homework or a lecture', steps: [
    { say: 'Press Study posts, then Add post.', draw: { menu: 'Study posts', buttons: ['Add post'], tap: 'Add post' } },
    { say: 'Choose the type, class and subject, and write a title.', draw: { fields: [['Type', 'Homework'], ['Title', 'Sums 1 to 10'], ['Class', 'Class 9'], ['Due date', '20/12/2026']] } },
    { say: 'Choose a file from your phone or computer, or paste a link.', draw: { buttons: ['Choose file'], tap: 'Choose file' } },
    { say: 'Press Add post. Students of that class see it at once.', draw: { buttons: ['Add post'], tap: 'Add post' } },
  ], know: ['Homework needs a due date.', 'Files can be up to 10 MB.', 'Tick “Also show this lecture on the public website” only for a lecture everyone may watch for free.'] },
  { id: 'timetable', group: 'Daily teaching', who: teach, title: 'Make the timetable', steps: [
    { say: 'Press Timetable, then Add lecture slot.', draw: { menu: 'Timetable', buttons: ['Add lecture slot'], tap: 'Add lecture slot' } },
    { say: 'Choose the class, day, start, end and subject, then save. Do this once for each lecture.', draw: { fields: [['Class', 'Class 11'], ['Day', 'Monday'], ['Starts', '4:00 pm'], ['Subject', 'Economics']] } },
  ] },
  { id: 'calendar', group: 'Daily teaching', who: team, title: 'Add a holiday or event', steps: [
    { say: 'Press Calendar, then Add event.', draw: { menu: 'Calendar', buttons: ['Add event'], tap: 'Add event' } },
    { say: 'Write what it is, choose the type and the days, then save.', draw: { fields: [['Title', 'Holi'], ['Type', 'Holiday'], ['For', 'Everyone']] } },
  ], know: ['Exams appear in the calendar by themselves.'] },
  { id: 'notice', group: 'Daily teaching', who: team, title: 'Post a notice', steps: [
    { say: 'Press Notices, then Add notice.', draw: { menu: 'Notices', buttons: ['Add notice'], tap: 'Add notice' } },
    { say: 'Write a title and the details. Choose who it is for, then save.', draw: { fields: [['Title', 'Test on Friday'], ['For', 'Class 10']] } },
  ], know: ['Notices show on the public website too, so never put an unlisted video link or anything private in one.'] },

  /* people */
  { id: 'add-student', group: 'Students', who: office, title: 'Add a student', steps: [
    { say: 'Press Students, then Add student.', draw: { menu: 'Students', buttons: ['Add student'], tap: 'Add student' } },
    { say: 'Fill in the name, class, roll number and date of birth. These are needed to log in, so check them twice.', draw: { fields: [['Full name', 'Asha'], ['Class', 'Class 12'], ['Roll number', '7'], ['Date of birth', '15/08/2009']] } },
    { say: 'Press Add student. A password is made by itself.', draw: { buttons: ['Add student'], tap: 'Add student' } },
  ], know: ['Many students? Press Template, fill in the sheet, and bring it back with Import CSV.'] },
  { id: 'student-password', group: 'Students', who: team, title: 'Find a student’s password', steps: [
    { say: 'Press Students, then Student passwords.', draw: { menu: 'Students', buttons: ['Student passwords'], tap: 'Student passwords' } },
    { say: 'Search for the student. Their password is next to their name.', draw: { rows: [['Asha', 'Class 12', 'k7mp3xwq']], tap: 'k7mp3xwq' } },
    { say: 'Office staff and super admins can press New password if someone else found out the old one. Print list makes a paper copy.', draw: { rows: [['Asha', 'New password']], buttons: ['Print list'], tap: 'New password' } },
  ], know: ['Tell a password only to that student or their parent.'] },
  { id: 'delete-student', group: 'Students', who: office, title: 'Remove a student', steps: [
    { say: 'Press Students and find the student.', draw: { menu: 'Students' } },
    { say: 'Did they leave? Press Edit and set Status to Left. They can’t log in any more, but their marks and fees are kept. This is the safe way.', draw: { fields: [['Status', 'Left']], buttons: ['Save changes'], tap: 'Save changes' } },
    { say: 'Added by mistake? Press Delete, then Delete student.', draw: { rows: [['Asha', 'Edit', 'Delete']], tap: 'Delete' } },
  ], know: ['Delete also removes their marks, attendance and fee records. It can’t be undone.'] },
  { id: 'fees', group: 'Students', who: office, title: 'Record fees', steps: [
    { say: 'Press Fees to see who still has to pay.', draw: { menu: 'Fees' } },
    { say: 'Press the student’s name.', draw: { rows: [['Asha', '₹5,000 due']], tap: 'Asha' } },
    { say: 'Type the amount, choose how it was paid, and press Record payment.', draw: { fields: [['Amount (₹)', '2000'], ['Paid by', 'UPI']], buttons: ['Record payment'], tap: 'Record payment' } },
  ] },
  { id: 'enquiries', group: 'Students', who: office, title: 'Answer an enquiry', steps: [
    { say: 'Press Enquiries. These people filled in the form on the website.', draw: { menu: 'Enquiries' } },
    { say: 'Call them, then change the status so everyone knows.', draw: { rows: [['New visitor', 'Contacted']], tap: 'Contacted' } },
  ] },
  { id: 'add-teacher', group: 'Team', who: ['super'], only: 'Super admin only', title: 'Add a teacher, admin or office staff', steps: [
    { say: 'Press Team and roles, then Add person.', draw: { menu: 'Team and roles', buttons: ['Add person'], tap: 'Add person' } },
    { say: 'Choose the role first. It decides what they can do.', draw: { rows: [['Teacher', ''], ['Staff', ''], ['Admin', ''], ['Super admin', '']], tap: 'Teacher' } },
    { say: 'Fill in their name and login, then press Add person.', draw: { fields: [['Name', 'New teacher'], ['Email or login ID', 'newteacher'], ['Password', 'Random']], buttons: ['Add person'], tap: 'Add person' } },
    { say: 'Press Copy details and send them to that person only.', draw: { buttons: ['Copy details'], tap: 'Copy details' } },
  ], know: ['Admins and super admins get a private link instead, and choose their own password. The link works once and lasts 7 days.', 'Adding someone under Teachers makes a home page profile and a teacher login together.'] },
  { id: 'teacher-password', group: 'Team', who: ['super'], only: 'Super admin only', title: 'Find a teacher’s password', steps: [
    { say: 'Press Team and roles.', draw: { menu: 'Team and roles' } },
    { say: 'Press Show password next to the teacher’s name.', draw: { rows: [['Teacher', 'Show password']], tap: 'Show password' } },
    { say: 'Want to change it? Press Edit, then Random, then Save changes. The old one stops working.', draw: { fields: [['New password', 'Random']], buttons: ['Save changes'], tap: 'Save changes' } },
  ], know: ['Each look is written down in Recent activity.', 'Nobody can see an admin’s or super admin’s password. If they forget it, press New login link.'] },
  { id: 'remove-teacher', group: 'Team', who: ['super'], only: 'Super admin only', title: 'Remove a teacher or staff member', steps: [
    { say: 'Press Team and roles and find the person.', draw: { menu: 'Team and roles' } },
    { say: 'Press Remove, then Remove person. They’re logged out at once.', draw: { rows: [['Teacher', 'Edit', 'Remove']], tap: 'Remove' } },
    { say: 'To take their photo off the home page too, press Teachers, then Delete.', draw: { menu: 'Teachers', rows: [['Teacher', 'Delete']], tap: 'Delete' } },
  ], know: ['What they posted stays.', 'You can’t remove yourself. Ask another super admin.', 'If they could use the YouTube channel, remove them in YouTube Studio too.'] },

  /* website */
  { id: 'pictures', group: 'Website', who: office, title: 'Put pictures on the website', steps: [
    { say: 'Press Images, then Add image.', draw: { menu: 'Images', buttons: ['Add image'], tap: 'Add image' } },
    { say: 'Press Choose image and pick a photo. Write a short caption.', draw: { fields: [['Caption', 'Prize day']], buttons: ['Choose image'], tap: 'Choose image' } },
    { say: 'Keep Show on website ticked and press Add image.', draw: { tags: ['✓ Show on website'], buttons: ['Add image'], tap: 'Add image' } },
  ], know: ['Ask parents before you show a child’s photo.'] },
  { id: 'toppers', group: 'Website', who: ['super'], title: 'Show a topper or a teacher', steps: [
    { say: 'Press Toppers or Teachers.', draw: { menu: 'Toppers' } },
    { say: 'Press Add topper, fill in the name, class and score, and add a photo.', draw: { fields: [['Name', 'Asha'], ['Class', 'Class 12'], ['Score', '94.6%']], buttons: ['Add topper'], tap: 'Add topper' } },
  ], know: ['The home page can take up to 5 minutes to change.'] },
  { id: 'settings', group: 'Website', who: ['super'], title: 'Change the phone, address or top message', steps: [
    { say: 'Press Settings.', draw: { menu: 'Settings' } },
    { say: 'Fill in the box you want to change. Announcement bar is the line at the very top of the website.', draw: { fields: [['Phone', 'Your number'], ['Announcement bar', 'Admissions open']] } },
    { say: 'Press Save settings.', draw: { buttons: ['Save settings'], tap: 'Save settings' } },
  ] },
  { id: 'my-password', group: 'Website', who: team, title: 'Change my own password', steps: [
    { say: 'Press Settings and go to Change your password.', draw: { menu: 'Settings' } },
    { say: 'Type the old one, then a new one with at least 10 characters. Press Change password.', draw: { fields: [['Current password', '••••••••••'], ['New password', '••••••••••']], buttons: ['Change password'], tap: 'Change password' } },
  ] },
];
