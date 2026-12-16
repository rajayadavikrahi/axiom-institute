import { SITE } from '@/lib/site';
import Link from 'next/link';
import Icon from '@/components/Icon';
import ChoiceProvider from '@/components/Choice';
import Route from '@/components/Route';
import Lectures from '@/components/Lectures';
import EnquiryForm from '@/components/EnquiryForm';
import CetMarks from '@/components/CetMarks';
import { q } from '@/lib/db';
import { getSettings } from '@/lib/settings';
import { getLectures } from '@/lib/youtube';
import { day, img } from '@/lib/format';

export const revalidate = 300;
const digits = (s: string) => { const d = s.replace(/\D/g, ''); return d.length === 10 ? `91${d}` : d; };

export default async function Home() {
  const [s, lectures, teachers, toppers, notices, gallery] = await Promise.all([
    getSettings(), getLectures(),
    q('select id, name, subjects, about, photo, icon from teachers where visible order by position, id'),
    q('select id, name, class, score, exam, photo from toppers where visible order by position, id limit 12'),
    q('select id, title, body, class, link, posted_on from notices where visible order by posted_on desc, id desc limit 6'),
    q('select id, title, image from gallery where visible order by id desc limit 12'),
  ]);
  const org = { '@context': 'https://schema.org', '@type': 'EducationalOrganization', name: 'AXIOM Institute', url: SITE, logo: `${SITE}/logo-2048.png`, address: s.address, sameAs: [s.youtube, s.instagram].filter(Boolean), ...(s.phone && { telephone: s.phone }) };
  return (
    <ChoiceProvider>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(org).replace(/</g, '\\u003c') }} />
      <Route lectures={lectures}>
        <h1>Your route from Class 9 to <span className="nb">MHT-CET</span></h1>
        <p>Coaching for the Maharashtra Board and <span className="nb">MHT-CET</span> in Nandivali, Kalyan East, in <span lang="hi">हिंदी</span> and English medium. Choose your class to begin.</p>
      </Route>

      <section className="quick" aria-labelledby="quick"><div className="wrap">
        <h2 id="quick">Already with us? Go straight to it</h2>
        <ul>{([['/student/live', 'live', 'Live classes', 'Join today’s class or watch it again'], ['/results', 'result', 'My result', 'Marks, grade and attendance'], ['/student', 'notes', 'Homework and notes', 'See what’s due and open files'], ['/docs', 'book', 'Help in pictures', 'Every step, shown one by one']] as const).map(([h, i, t, d]) => <li key={h}><Link href={h}><Icon name={i} size={34} /><span><b>{t}</b>{d}</span></Link></li>)}</ul>
      </div></section>

      <section className="sec navy" id="lectures"><div className="wrap">
        <h2>Sit in on a class, free</h2>
        <p className="lead">Full lectures from our own classroom. Pick a class and press play.</p>
        <Lectures all={lectures} />
        <a className="more" href={s.youtube}>See all lectures on YouTube</a>
      </div></section>

      <section className="sec sky" id="cet"><div className="wrap split">
        <div>
          <h2>How MHT-CET works</h2>
          <p className="lead">Boards check how well you write an answer. CET checks how fast you find it.</p>
          <ul className="plain-facts"><li><b>Two groups.</b> PCM is Physics, Chemistry and Maths. PCB is Physics, Chemistry and Biology.</li><li><b>3 hours, 200 marks.</b> PCM has 150 questions and PCB has 200. All are multiple choice.</li><li><b>No negative marking.</b> A wrong answer doesn’t cut marks, so attempt every question.</li><li><b>Maths or Biology is half the marks.</b> Give it half your time.</li></ul>
          <p className="fine">Patterns can change. Check dates and rules on the <a href="https://cetcell.mahacet.org" rel="noopener">official CET Cell website</a>.</p>
        </div>
        <CetMarks />
      </div></section>

      <section className="sec white"><div className="wrap split">
        <div><h2>Every student gets their own panel</h2><p className="lead">Today’s timetable, homework, notes, live classes, attendance and every test result, in one place. Parents can check it from home too.</p><p className="acts"><Link className="btn" href="/student">Open student panel</Link><Link className="btn plain" href="/results">See a result</Link></p></div>
        <div className="sample" aria-hidden="true"><div className="head"><img src="/logo.svg" alt="" width="46" height="46" /><span><b>Sample report</b>Unit test, Class 10</span><em>78%</em></div>{[['Maths', 92], ['Science', 78], ['English', 64]].map(([n, w]) => <div className="bar1" key={n}><span>{n}</span><i><u style={{ width: `${w}%` }} /></i><b>{w}%</b></div>)}<ul><li>Homework done <b>9 of 10</b></li><li>Attendance <b>94%</b></li></ul></div>
      </div></section>

      {notices.length > 0 && <section className="sec white" id="notices"><div className="wrap">
        <h2>Notices</h2>
        <ul className="notices">{notices.map((n) => <li key={n.id}><time dateTime={n.posted_on}>{day(n.posted_on)}</time><div><h3>{n.title}</h3>{n.class && <p><b>For Class {n.class}</b></p>}{n.body && <p>{n.body}</p>}{n.link && <a href={n.link} rel="noopener">Open link</a>}</div></li>)}</ul>
      </div></section>}

      {teachers.length > 0 && <section className="sec paper" id="teachers"><div className="wrap">
        <h2>Meet your teachers</h2>
        <ul className="people">{teachers.map((t) => <li className="person" key={t.id}><div className="pic">{t.photo ? <img src={img(t.photo, 'c_fill,g_face,w_400,h_400')} alt={t.name} loading="lazy" /> : <Icon name={t.icon} size={60} />}</div><h3>{t.name}</h3><p>{t.subjects}</p>{t.about && <p>{t.about}</p>}</li>)}</ul>
      </div></section>}

      {toppers.length > 0 && <section className="sec white" id="toppers"><div className="wrap">
        <h2>Our toppers</h2>
        <ul className="people">{toppers.map((t) => <li className="person" key={t.id}><div className="pic">{t.photo ? <img src={img(t.photo, 'c_fill,g_face,w_400,h_400')} alt={t.name} loading="lazy" /> : <Icon name="result" size={60} />}</div><p className="score">{t.score}</p><h3>{t.name}</h3><p>Class {t.class}{t.exam && `, ${t.exam}`}</p></li>)}</ul>
      </div></section>}

      {gallery.length > 0 && <section className="sec paper" id="gallery"><div className="wrap">
        <h2>Inside AXIOM</h2>
        <div className="shots">{gallery.map((g) => <figure key={g.id}><img src={img(g.image, 'c_limit,w_800')} alt={g.title || 'AXIOM Institute'} loading="lazy" />{g.title && <figcaption>{g.title}</figcaption>}</figure>)}</div>
      </div></section>}

      <section className="sec blue" id="contact"><div className="wrap split" style={{ alignItems: 'start' }}>
        <div>
          <h2>Talk to us before you decide</h2><p className="lead">Tell us your class and what you find hard. We’ll call you back and explain how we can help.</p>
          <dl className="facts">
            <div><dt>Where</dt><dd>{s.address}</dd></div>
            {s.timings && <div><dt>When</dt><dd>{s.timings}</dd></div>}
            {s.phone && <div><dt>Call</dt><dd><a href={`tel:${s.phone.replace(/[^\d+]/g, '')}`}>{s.phone}</a></dd></div>}
            {s.email && <div><dt>Email</dt><dd><a href={`mailto:${s.email}`}>{s.email}</a></dd></div>}
          </dl>
          <a className="btn gold" href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`Axiom Institute ${s.address}`)}`}>Open in Google Maps</a>
          {s.whatsapp && <a className="btn gold" href={`https://wa.me/${digits(s.whatsapp)}`}>WhatsApp us</a>}
        </div>
        <EnquiryForm />
      </div></section>
    </ChoiceProvider>
  );
}
