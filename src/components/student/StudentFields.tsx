import { CLASSES } from '@/lib/format';
export default function StudentFields() {
  return (
        <div className="two">
          <label className="field"><span>Class</span><select name="class" required defaultValue=""><option value="">Choose</option>{CLASSES.map((c) => <option key={c} value={c}>Class {c}</option>)}</select></label>
          <label className="field"><span>Roll number</span><input name="roll" required maxLength={20} autoComplete="off" /></label>
          <label className="field"><span>Date of birth</span><input name="dob" type="date" required /></label>
          <label className="field"><span>Division (if you have one)</span><input name="division" maxLength={20} autoComplete="off" /></label>
          <label className="field"><span>Password</span><input name="password" type="password" required maxLength={60} autoComplete="current-password" autoCapitalize="none" /></label>
        </div>
  );
}
