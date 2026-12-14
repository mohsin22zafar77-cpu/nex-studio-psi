import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { addDoc, collection, doc, getDoc, getDocs, query, serverTimestamp, updateDoc, where } from 'firebase/firestore';
import { CalendarCheck, Clock3, LogOut, Send, ShieldCheck, ClipboardList, UserRound } from 'lucide-react';
import { Link } from 'react-router-dom';
import { db } from '../lib/firebase';
import { useAccess } from './access';
import { calculateHours } from './operations';

type Row = { id: string; [key: string]: any };
const today = () => { const d = new Date(); const local = new Date(d.getTime() - d.getTimezoneOffset() * 60000); return local.toISOString().slice(0, 10); };

export function EmployeePortal() {
  const { user, logout } = useAccess();
  const [profile, setProfile] = useState<Row | null>(null);
  const [tasks, setTasks] = useState<Row[]>([]);
  const [entries, setEntries] = useState<Row[]>([]);
  const [leaves, setLeaves] = useState<Row[]>([]);
  const [payroll, setPayroll] = useState<Row[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [busy, setBusy] = useState(false);
  const [checkIn, setCheckIn] = useState('09:00');
  const [checkOut, setCheckOut] = useState('17:00');
  const [workDate, setWorkDate] = useState(today());
  const [leaveType, setLeaveType] = useState('Casual');
  const [leaveStart, setLeaveStart] = useState(today());
  const [leaveEnd, setLeaveEnd] = useState(today());
  const [leaveReason, setLeaveReason] = useState('');

  const load = useCallback(async () => {
    if (!db || !user) { setLoading(false); return; }
    setLoading(true); setError('');
    try {
      const [account, taskSnap, entrySnap, leaveSnap, payrollSnap] = await Promise.all([
        getDoc(doc(db, 'employeeAccounts', user.uid)),
        getDocs(query(collection(db, 'tasks'), where('assigneeId', '==', user.uid))),
        getDocs(query(collection(db, 'timeEntries'), where('employeeId', '==', user.uid))),
        getDocs(query(collection(db, 'leaveRequests'), where('employeeId', '==', user.uid))),
        getDocs(query(collection(db, 'payroll'), where('employeeId', '==', user.uid))),
      ]);
      setProfile(account.exists() ? ({ id: account.id, ...account.data() } as Row) : null);
      setTasks(taskSnap.docs.map(d => ({ id: d.id, ...d.data() } as Row)));
      setEntries(entrySnap.docs.map(d => ({ id: d.id, ...d.data() } as Row)).sort((a,b) => String(b.workDate).localeCompare(String(a.workDate))));
      setLeaves(leaveSnap.docs.map(d => ({ id: d.id, ...d.data() } as Row)).sort((a,b) => String(b.startDate).localeCompare(String(a.startDate))));
      setPayroll(payrollSnap.docs.map(d => ({ id: d.id, ...d.data() } as Row)).sort((a,b) => String(b.period).localeCompare(String(a.period))));
    } catch { setError('Your team records could not be loaded. Please contact your manager.'); }
    finally { setLoading(false); }
  }, [user]);
  useEffect(() => { void load(); }, [load]);

  async function updateTaskStatus(task: Row, status: string) {
    if (!db || !user || busy) return;
    setBusy(true); setError(''); setNotice('');
    try {
      await updateDoc(doc(db, 'tasks', task.id), { status, updatedAt: serverTimestamp() });
      setNotice('Task status updated.'); await load();
    } catch { setError('Task status could not be updated. Please contact your manager.'); }
    finally { setBusy(false); }
  }

  async function submitTime(e: FormEvent) {
    e.preventDefault(); if (!db || !user || busy) return;
    setBusy(true); setError(''); setNotice('');
    try {
      const hours = calculateHours(checkIn, checkOut);
      await addDoc(collection(db, 'timeEntries'), { employeeId: user.uid, employeeName: profile?.displayName || user.displayName || user.email, workDate, checkIn, checkOut, hours, billable: false, notes: 'Employee self-submitted timesheet', status: 'submitted', createdAt: serverTimestamp() });
      setNotice('Your time entry has been submitted.'); await load();
    } catch (err) { setError(err instanceof Error ? err.message : 'Time entry could not be submitted.'); }
    finally { setBusy(false); }
  }
  async function submitLeave(e: FormEvent) {
    e.preventDefault(); if (!db || !user || busy) return;
    if (leaveEnd < leaveStart) { setError('Leave end date cannot be before the start date.'); return; }
    setBusy(true); setError(''); setNotice('');
    try {
      const days = Math.floor((Date.parse(leaveEnd) - Date.parse(leaveStart)) / 86400000) + 1;
      await addDoc(collection(db, 'leaveRequests'), { employeeId: user.uid, employeeName: profile?.displayName || user.displayName || user.email, leaveType, startDate: leaveStart, endDate: leaveEnd, days, reason: leaveReason.trim(), status: 'pending', createdAt: serverTimestamp() });
      setLeaveReason(''); setNotice('Your leave request has been sent for approval.'); await load();
    } catch { setError('Leave request could not be submitted.'); }
    finally { setBusy(false); }
  }

  return <main className="portal-page"><header className="portal-header"><Link to="/" className="admin-brand"><span className="brand-mark">N</span><span>NEXUS<span className="brand-dot">.</span>STUDIO<small>TEAM SPACE</small></span></Link><div><span className="portal-email">{user?.email}</span><button className="logout-button" onClick={() => void logout()}><LogOut size={16}/> Sign out</button></div></header>
    <section className="portal-welcome"><p className="eyebrow">EMPLOYEE WORKSPACE</p><h1>Hello, <em>{profile?.displayName || user?.displayName || 'team member'}.</em></h1><p className="muted">Your assigned work, time records and leave requests.</p><span className="secure-note"><ShieldCheck size={15}/> Private team account</span></section>
    {error && <p className="ops-error" role="alert">{error}</p>}{notice && <p className="ops-success" role="status">{notice}</p>}
    <section className="portal-summary"><article><ClipboardList/><b>{loading ? '—' : tasks.filter(t => !['completed','cancelled'].includes(String(t.status).toLowerCase())).length}</b><span>Open tasks</span></article><article><Clock3/><b>{loading ? '—' : entries.reduce((n,r) => n + (Number(r.hours)||0),0).toFixed(1)}</b><span>Recorded hours</span></article><article><CalendarCheck/><b>{loading ? '—' : leaves.filter(l => l.status === 'pending').length}</b><span>Pending leave</span></article></section>
    <section className="portal-detail-grid"><article className="portal-projects"><div className="panel-heading"><div><p className="eyebrow">YOUR QUEUE</p><h2>Assigned tasks</h2></div><ClipboardList size={19}/></div>{loading ? <p className="muted">Loading…</p> : tasks.length === 0 ? <p className="muted">No tasks assigned yet.</p> : tasks.map(t => <div className="portal-detail-row" key={t.id}><span><b>{t.title || 'Task'}</b><small>{t.priority || 'Normal'} priority · Due {t.dueDate || '—'}</small></span><select aria-label={`Update status for ${t.title || 'task'}`} value={t.status || 'new'} disabled={busy} onChange={e=>void updateTaskStatus(t,e.target.value)}><option value="new">New</option><option value="in_progress">In progress</option><option value="blocked">Blocked</option><option value="completed">Completed</option></select></div>)}</article>
      <article className="portal-projects"><div className="panel-heading"><div><p className="eyebrow">TIME MANAGEMENT</p><h2>Submit work hours</h2></div><Clock3 size={19}/></div><form className="access-form" onSubmit={submitTime}><label>Work date<input type="date" value={workDate} max={today()} onChange={e=>setWorkDate(e.target.value)} required/></label><label>Check-in<input type="time" value={checkIn} onChange={e=>setCheckIn(e.target.value)} required/></label><label>Check-out<input type="time" value={checkOut} onChange={e=>setCheckOut(e.target.value)} required/></label><button className="button" disabled={busy}>Submit time entry <Send size={15}/></button></form></article></section>
    <section className="portal-detail-grid"><article className="portal-projects"><div className="panel-heading"><div><p className="eyebrow">TIME HISTORY</p><h2>Recent entries</h2></div><Clock3 size={19}/></div>{entries.slice(0,8).map(r=><div className="portal-detail-row" key={r.id}><span><b>{r.workDate}</b><small>{r.checkIn}–{r.checkOut} · {Number(r.hours||0).toFixed(2)} hours</small></span><em>{r.status || 'Submitted'}</em></div>)}{entries.length===0 && <p className="muted">No time entries yet.</p>}</article>
      <article className="portal-projects"><div className="panel-heading"><div><p className="eyebrow">TIME OFF</p><h2>Request leave</h2></div><CalendarCheck size={19}/></div><form className="access-form" onSubmit={submitLeave}><label>Leave type<select value={leaveType} onChange={e=>setLeaveType(e.target.value)}><option>Casual</option><option>Sick</option><option>Annual</option><option>Unpaid</option></select></label><label>From<input type="date" value={leaveStart} min={today()} onChange={e=>setLeaveStart(e.target.value)} required/></label><label>To<input type="date" value={leaveEnd} min={leaveStart} onChange={e=>setLeaveEnd(e.target.value)} required/></label><label>Reason<textarea value={leaveReason} onChange={e=>setLeaveReason(e.target.value)} maxLength={500} rows={2} required/></label><button className="button" disabled={busy}>Send leave request <Send size={15}/></button></form></article></section>
    <section className="portal-projects"><div className="panel-heading"><div><p className="eyebrow">REQUEST HISTORY</p><h2>Your leave requests</h2></div><UserRound size={19}/></div>{leaves.length===0 ? <p className="muted">No leave requests yet.</p> : leaves.map(l=><div className="portal-detail-row" key={l.id}><span><b>{l.leaveType} · {l.days} day(s)</b><small>{l.startDate} to {l.endDate}</small></span><em>{l.status}</em></div>)}</section>
    <section className="portal-projects"><div className="panel-heading"><div><p className="eyebrow">PRIVATE COMPENSATION</p><h2>Pay statements</h2></div><ShieldCheck size={18}/></div>{payroll.length===0 ? <p className="muted">No pay statements have been published to your account.</p> : payroll.map(p=><div className="portal-detail-row" key={p.id}><span><b>{p.period}</b><small>Net pay: PKR {Number(p.netPay||0).toLocaleString('en-PK')} · Payment {p.paymentDate||'pending'}</small></span><em>{p.status||'Draft'}</em></div>)}</section>
    <footer className="portal-footer"><span>Questions about your work or pay?</span><a href="mailto:hello@nexus.studio">Contact your manager</a></footer>
  </main>;
}
