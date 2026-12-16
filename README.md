# AXIOM Institute website

Next.js site with a Postgres database (Neon), images in Cloudinary, hosted on Vercel at https://axiominstitute.vercel.app

- `/` public site, `/results` student results, `/admin` staff panel
- Lectures come from the YouTube channel feed, checked every 30 minutes. Older ones are in `src/data/lectures.json`.
- Admin sections and their form fields are defined in `src/lib/resources.ts`.

Run locally: `npm install`, copy `.env.example` to `.env.local`, start `npm run db:local`, then
`DATABASE_URL=postgres://postgres:postgres@127.0.0.1:5544/postgres npm run db:migrate` and `npm run dev`.

Deploy: `vercel deploy --prod`. After changing `scripts/schema.sql`, run `npm run db:migrate` against the production database.

## Design

- The client rejected the earlier pixel-art look. Don't bring it back.
- The home page is a Mumbai local line: pick a station (Class 9 to MHT-CET) and the train goes there. The subjects, the lecture list and the enquiry form all follow the choice (`Route.tsx`, `Choice.tsx`).
- Colours, type and shared parts are in `src/app/globals.css`; the staff and teacher panels add `src/app/admin/admin.css`. Icons are in `Icon.tsx`. The skyline is `public/scene.svg`.
- `npm run logo` rebuilds the app icons and the link preview image.

## Roles and the student panel
- Super admin: everything, plus Team and roles. Admin: everything except the team. Teacher: study posts, marks, attendance, timetable, calendar, notices. Staff: students, fees, attendance, enquiries, calendar, notices, images. Rules live in `src/lib/roles.ts` and every server action checks them.
- Add people from Team and roles. They get a one-time link and choose their own password. From a terminal: `node scripts/invite.mjs "Name" email role` with `DATABASE_URL` set (roles: owner, admin, teacher, staff; owner means super admin).
- Teachers log in at `/teacher`. Super admins set teacher and staff passwords in Team and roles, and can look them up there.
- Students log in at `/student` with class, roll number, date of birth and a random password (Students, then Student passwords). `/results` shows a result card with the same details, without logging in.
- Those passwords are encrypted with the `PASSWORD_KEY` environment variable. Don't change it: the saved passwords would stop working and need resetting.
- Study files are private on Cloudinary and open only through `/files/[id]`, for staff and students of that class.

## Live classes
- Teachers, admins and super admins run them from Live classes: plan, Start class (paste the unlisted YouTube link), End class. An ended class becomes a recording. Students watch at `/student/live`.
- Only logged-in students of that class whose "Can watch" is on get a video. The link is never in the page; the `watch` action in `src/app/actions.ts` checks the student and hands it over when play is pressed.
- `src/components/student/SafePlayer.tsx` plays it in a sandboxed, inert frame with our own buttons, so nothing inside can open YouTube. Keep `allow-popups` and `allow-top-navigation` out of the sandbox. Someone using browser developer tools can still find the video ID; YouTube offers no way to prevent that.
- `/docs` is the picture guide. Its text is in `src/data/guides.ts` and must match the button labels.
