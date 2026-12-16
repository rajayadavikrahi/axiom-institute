import type { Metadata } from 'next';
import Guide from '@/components/Guide';
import Icon from '@/components/Icon';
export const metadata: Metadata = { title: 'How to use this website', description: 'A picture guide to the AXIOM Institute student, teacher and admin panels.', robots: { index: false, follow: true } };
const CAN: [string, boolean, boolean, boolean, boolean, boolean][] = [
  // student, teacher, staff, admin, super admin
  ['Watch live classes and recordings', true, true, false, true, true], ['Start a live class, choose who can watch', false, true, false, true, true], ['Enter and publish marks', false, true, false, true, true], ['Post notes and homework', false, true, false, true, true],
  ['Mark attendance', false, true, true, true, true], ['See student passwords', false, true, true, true, true], ['Add or delete students', false, false, true, true, true], ['Record fees', false, false, true, true, true], ['Change the website details', false, false, false, true, true], ['See teacher passwords, add or remove team members', false, false, false, false, true],
];
export default function Docs() {
  return (
    <div className="desk docs"><div className="wrap">
      <h1>How to use this website</h1><p className="lead">Every job in small steps, with a picture for each one. Press what the hand is pointing at.</p>
      <section className="flow" aria-label="How it works"><div><span><Icon name="notes" size={56} /></span><h3>1. The teacher posts</h3><p>Marks, homework or a live class.</p></div><i aria-hidden="true" /><div><span><img src="/logo.svg" alt="" width="84" height="84" /></span><h3>2. AXIOM checks</h3><p>Which class is it for?</p></div><i aria-hidden="true" /><div><span><Icon name="live" size={56} /></span><h3>3. The right student sees it</h3><p>Only after they log in.</p></div></section>
      <Guide />
      <section className="shelf"><h2>Who can do what</h2><div className="scroll sheet px"><table className="tbl can"><thead><tr><th>Job</th><th>Student</th><th>Teacher</th><th>Office staff</th><th>Admin</th><th>Super admin</th></tr></thead><tbody>{CAN.map(([job, ...v]) => <tr key={job}><td>{job}</td>{v.map((x, i) => <td key={i} className={x ? 'y' : ''}>{x ? 'Yes' : 'No'}</td>)}</tr>)}</tbody></table></div></section>
      <section className="shelf"><h2>Something is not working</h2><dl className="fix">
        <div><dt>A student can’t log in</dt><dd>Check their class, roll number and date of birth under Students. All must match exactly. Also check their status isn’t Left.</dd></div>
        <div><dt>“Too many tries”</dt><dd>Wait 15 minutes and try again.</dd></div>
        <div><dt>A student can’t see the live class</dt><dd>Check the class is set to Live now, it is for the right class, “Show to students” is ticked, and the student is On under Who can watch.</dd></div>
        <div><dt>“YouTube won’t let the website play this video”</dt><dd>The video is Private, or embedding is off. Set it to Unlisted and turn on Allow embedding.</dd></div>
        <div><dt>The video doesn’t start on a phone</dt><dd>Tap the middle of the video once.</dd></div>
        <div><dt>Marks don’t show for students</dt><dd>Open the exam and press Publish result.</dd></div>
      </dl></section>
    </div></div>
  );
}
