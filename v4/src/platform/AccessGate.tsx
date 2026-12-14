import { useState, type FormEvent, type ReactNode } from 'react';
import { Navigate } from 'react-router-dom';
import { ArrowRight, LockKeyhole, ShieldCheck } from 'lucide-react';
import { useAccess } from './access';

export function SignIn({ audience }: { audience: 'admin' | 'client' | 'employee' }) {
  const { login, error: configError } = useAccess();
  const [email, setEmail] = useState(''); const [password, setPassword] = useState(''); const [busy, setBusy] = useState(false); const [error, setError] = useState('');
  async function submit(e: FormEvent) { e.preventDefault(); setError(''); setBusy(true); try { await login(email, password); } catch { setError('Sign-in failed. Check your credentials and account access.'); } finally { setBusy(false); } }
  return <main className="access-screen"><section className="access-card"><div className="access-mark"><LockKeyhole size={21}/></div><p className="eyebrow">NEXUS.STUDIO / {audience === 'admin' ? 'CONTROL ROOM' : audience === 'client' ? 'CLIENT SPACE' : 'TEAM SPACE'}</p><h1>{audience === 'admin' ? 'Welcome back.' : audience === 'client' ? 'Your work, in one place.' : 'Ready for the day.'}</h1><p className="muted">Sign in with the account invited to this workspace.</p><form onSubmit={submit} className="access-form"><label>Email address<input type="email" autoComplete="username" required value={email} onChange={e=>setEmail(e.target.value)}/></label><label>Password<input type="password" autoComplete="current-password" required value={password} onChange={e=>setPassword(e.target.value)}/></label>{(error || configError) && <p className="access-error" role="alert">{error || configError}</p>}<button className="button" disabled={busy}>{busy ? 'Signing in…' : 'Sign in'} <ArrowRight size={16}/></button></form><div className="access-foot"><ShieldCheck size={15}/> Protected workspace · Role-verified access</div></section></main>;
}
export function AccessGate({ audience, children }: { audience: 'admin' | 'client' | 'employee'; children: ReactNode }) {
  const { user, role, loading } = useAccess();
  if (loading) return <main className="access-screen"><div className="access-loading">Verifying secure access…</div></main>;
  if (!user) return <SignIn audience={audience}/>;
  if (role !== audience) return <main className="access-screen"><section className="access-card"><h1>Access not available</h1><p className="muted">This account is not authorised for this workspace. Contact the studio administrator.</p></section></main>;
  return <>{children}</>;
}
