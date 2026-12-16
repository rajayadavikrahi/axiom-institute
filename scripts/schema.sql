create table if not exists admins (id serial primary key, name text not null, email text not null unique, password text not null, role text not null default 'staff' check (role in ('owner','staff')), created_at timestamptz not null default now());
create table if not exists sessions (token_hash text primary key, admin_id int not null references admins on delete cascade, expires_at timestamptz not null);
create table if not exists rate_limits (key text primary key, hits int not null, reset_at timestamptz not null);
create table if not exists settings (key text primary key, value text not null);
create table if not exists students (
  id serial primary key, name text not null, class text not null, division text not null default '', roll_no text not null,
  dob date not null, stream text not null default '', medium text not null default '', gender text not null default '',
  guardian text not null default '', phone text not null default '', email text not null default '', address text not null default '',
  admitted_on date, status text not null default 'Active', total_fee numeric(10,2) not null default 0, photo text not null default '',
  created_at timestamptz not null default now());
create unique index if not exists students_roll on students (class, lower(division), lower(roll_no));
create table if not exists exams (id serial primary key, name text not null, class text not null, held_on date not null, published boolean not null default false, published_at timestamptz, created_at timestamptz not null default now());
create table if not exists exam_subjects (id serial primary key, exam_id int not null references exams on delete cascade, name text not null, max_marks numeric(6,2) not null check (max_marks > 0), pass_marks numeric(6,2) not null check (pass_marks >= 0), position int not null default 0);
create table if not exists marks (subject_id int not null references exam_subjects on delete cascade, student_id int not null references students on delete cascade, score numeric(6,2), absent boolean not null default false, primary key (subject_id, student_id));
create table if not exists attendance (student_id int not null references students on delete cascade, day date not null, status text not null check (status in ('P','A','L')), primary key (student_id, day));
create table if not exists payments (id serial primary key, student_id int not null references students on delete cascade, amount numeric(10,2) not null check (amount > 0), paid_on date not null, method text not null default 'Cash', note text not null default '', created_at timestamptz not null default now());
create table if not exists notices (id serial primary key, title text not null, body text not null default '', class text not null default '', link text not null default '', posted_on date not null default current_date, visible boolean not null default true);
create table if not exists materials (id serial primary key, title text not null, class text not null, subject text not null, link text not null, posted_on date not null default current_date, visible boolean not null default true);
create table if not exists timetable (id serial primary key, class text not null, day text not null, starts text not null, ends text not null, subject text not null, teacher text not null default '');
create table if not exists teachers (id serial primary key, name text not null, subjects text not null, about text not null default '', photo text not null default '', icon text not null default 'book', position int not null default 0, visible boolean not null default true);
create table if not exists toppers (id serial primary key, name text not null, class text not null, score text not null, exam text not null default '', photo text not null default '', position int not null default 0, visible boolean not null default true);
create table if not exists gallery (id serial primary key, title text not null default '', image text not null, visible boolean not null default true, created_at timestamptz not null default now());
create table if not exists enquiries (id serial primary key, name text not null, phone text not null, class text not null default '', message text not null default '', status text not null default 'New', created_at timestamptz not null default now());
create index if not exists marks_student on marks (student_id);
create index if not exists payments_student on payments (student_id);
insert into teachers (name, subjects, icon, position) select * from (values
  ('Ankit sir (A.K. sir)', 'Maths, Physics, Chemistry, Science', 'root', 1), ('Pradeep sir', 'Chemistry', 'flask', 2), ('Sana ma''am', 'English', 'book', 3)) v
  where not exists (select 1 from teachers) and not exists (select 1 from settings where key = 'seeded');
insert into settings (key, value) values ('seeded', '1') on conflict do nothing;

-- Team roles, invites and activity
alter table admins drop constraint if exists admins_role_check;
alter table admins add constraint admins_role_check check (role in ('owner','admin','teacher','staff'));
alter table admins alter column password set default '';
alter table admins add column if not exists invite_hash text;
alter table admins add column if not exists invite_expires timestamptz;
create table if not exists activity (id serial primary key, admin_id int references admins on delete set null, who text not null, what text not null, at timestamptz not null default now());
create index if not exists activity_at on activity (at desc);

-- Study posts, calendar, student panel
alter table materials alter column link set default '';
alter table materials add column if not exists kind text not null default 'Notes';
alter table materials add column if not exists details text not null default '';
alter table materials add column if not exists file text not null default '';
alter table materials add column if not exists teacher text not null default '';
alter table materials add column if not exists due_on date;
alter table materials add column if not exists public boolean not null default false;
create table if not exists events (id serial primary key, title text not null, kind text not null default 'Event', starts_on date not null, ends_on date, class text not null default '', details text not null default '', visible boolean not null default true);
create table if not exists completions (student_id int not null references students on delete cascade, material_id int not null references materials on delete cascade, done_at timestamptz not null default now(), primary key (student_id, material_id));
create table if not exists student_sessions (token_hash text primary key, student_id int not null references students on delete cascade, expires_at timestamptz not null);

-- Passwords staff can look up. Stored scrambled with PASSWORD_KEY, see src/lib/vault.ts
alter table students add column if not exists password_enc text not null default '';
alter table admins add column if not exists password_enc text not null default '';
alter table admins add column if not exists phone text not null default '';
alter table admins add column if not exists subjects text not null default '';
alter table admins add column if not exists classes text not null default '';

-- Each website teacher profile gets one login, made once. Removing the login later doesn't bring it back.
alter table teachers add column if not exists login_made boolean not null default false;
alter table admins add column if not exists profile_id int references teachers on delete set null;

-- Live classes and recordings (unlisted YouTube videos, shown only to students who may watch)
create table if not exists live_classes (id serial primary key, title text not null, class text not null, subject text not null, teacher text not null default '', details text not null default '',
  starts_on date not null, starts text not null default '', link text not null default '', state text not null default 'Coming up' check (state in ('Coming up','Live now','Recording')), visible boolean not null default true, created_at timestamptz not null default now());
create index if not exists live_class on live_classes (class, starts_on desc);
alter table students add column if not exists can_watch boolean not null default true;
