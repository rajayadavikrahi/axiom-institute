'use client';
import { useActionState } from 'react';
import { keep } from '@/lib/keep';
import { acceptInvite, login, setup } from '@/app/admin/actions';
export default function Gate({ mode = 'login', linkKey = '', who, teacher }: { teacher?: boolean; mode?: 'login' | 'setup' | 'invite'; linkKey?: string; who?: { name: string; email: string; role: string } }) {
  const [state, act, busy] = useActionState(mode === 'setup' ? setup : mode === 'invite' ? acceptInvite : login, null);
  const fresh = mode !== 'login';
  return (
    <main className="gate"><form className="px" action={act} onSubmit={keep(act)}>
      <div className="row" style={{ justifyContent: 'start', flexWrap: 'nowrap' }}><img src="/logo.svg" alt="" width="72" height="72" /><h1>{mode === 'setup' ? 'Set up admin' : who ? `Welcome, ${who.name}` : teacher ? 'Teacher login' : 'Staff login'}</h1></div>
      {mode === 'setup' && <p>Create your super admin account for AXIOM Institute. This link works once.</p>}
      {who && <p>You’ve been added as <b>{who.role}</b>. Choose a password, then log in with <b>{who.email}</b> from now on.</p>}
      {fresh && <input type="hidden" name="key" value={linkKey} />}
      {mode === 'setup' && <label className="field"><span>Your name</span><input name="name" autoComplete="name" required /></label>}
      {mode !== 'invite' && <label className="field"><span>{mode === 'login' ? 'Email or login ID' : 'Email'}</span><input name="email" type={mode === 'login' ? 'text' : 'email'} autoComplete="username" autoCapitalize="none" spellCheck={false} required /></label>}
      <label className="field"><span>{fresh ? 'Choose a password' : 'Password'}</span><input name="password" type="password" autoComplete={fresh ? 'new-password' : 'current-password'} required minLength={fresh ? 10 : undefined} />{fresh && <small>At least 10 characters.</small>}</label>
      {state && !state.ok && <p className="msg bad" role="alert">{state.error}</p>}
      <div><button className="btn" disabled={busy}>{mode === 'setup' ? 'Create account' : mode === 'invite' ? 'Save password and log in' : 'Log in'}</button></div>
      {!fresh && <p><small>Forgot your password? {teacher ? 'Ask your super admin.' : 'Ask a super admin for a new login link.'} Students log in <a href="/student">here</a>.</small></p>}
    </form></main>
  );
}
