import { useCallback, useEffect, useState, type FormEvent } from 'react';
import {
  addDoc,
  collection,
  getDocs,
  query,
  serverTimestamp,
  where,
} from 'firebase/firestore';
import {
  ArrowUpRight,
  CalendarDays,
  CheckCircle2,
  FileText,
  FolderKanban,
  LogOut,
  MessageCircle,
  Send,
  ShieldCheck,
  Wallet,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { getFunctions, httpsCallable } from 'firebase/functions';
import { firebaseApp, db } from '../lib/firebase';
import { useAccess } from './access';
import { printBusinessDocument } from './businessDocuments';

type Row = { id: string; [key: string]: any };

const timeValue = (value: any) =>
  typeof value?.toMillis === 'function'
    ? value.toMillis()
    : typeof value?.seconds === 'number'
      ? value.seconds * 1000
      : Date.parse(String(value || '')) || 0;

const money = (n: any, currency = 'PKR') =>
  new Intl.NumberFormat('en-PK', {
    style: 'currency',
    currency,
    maximumFractionDigits: 0,
  }).format(Number(n) || 0);

export function ClientPortal() {
  const { user, logout } = useAccess();

  // Stable local reference allows TypeScript to narrow Firestore safely.
  const firestore = db;

  const [projects, setProjects] = useState<Row[]>([]);
  const [invoices, setInvoices] = useState<Row[]>([]);
  const [proposals, setProposals] = useState<Row[]>([]);
  const [milestones, setMilestones] = useState<Row[]>([]);
  const [messages, setMessages] = useState<Row[]>([]);
  const [files, setFiles] = useState<Row[]>([]);
  const [approvals, setApprovals] = useState<Row[]>([]);
  const [supportRequests, setSupportRequests] = useState<Row[]>([]);

  const [message, setMessage] = useState('');
  const [supportText, setSupportText] = useState('');
  const [supportSubject, setSupportSubject] = useState('');

  const [supportSending, setSupportSending] = useState(false);
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const load = useCallback(async () => {
    if (!firestore || !user) {
      setLoading(false);
      return;
    }

    setLoading(true);
    setError('');

    try {
      const read = async (
        name: string,
        field?: string,
        value?: string,
      ) => {
        const constraints: any[] = [
          where('clientId', '==', user.uid),
        ];

        if (field && value) {
          constraints.push(where(field, '==', value));
        }

        const snapshot = await getDocs(
          query(collection(firestore, name), ...constraints),
        );

        return snapshot.docs.map((item) => ({
          id: item.id,
          ...item.data(),
        } as Row));
      };

      const [
        projectRows,
        invoiceRows,
        proposalRows,
        milestoneRows,
        messageRows,
        fileRows,
        approvalRows,
        supportRows,
      ] = await Promise.all([
        read('projects'),
        read('invoices'),
        read('proposals'),
        read('milestones'),
        read('projectMessages'),
        read('projectFiles', 'status', 'published'),
        read('clientApprovals'),
        read('supportRequests'),
      ]);

      setProjects(projectRows);
      setInvoices(invoiceRows);
      setProposals(proposalRows);
      setMilestones(milestoneRows);

      setMessages(
        messageRows.sort(
          (a, b) => timeValue(a.createdAt) - timeValue(b.createdAt),
        ),
      );

      setFiles(fileRows.filter((item) => item.status === 'published'));

      setApprovals(
        approvalRows.sort(
          (a, b) => timeValue(b.createdAt) - timeValue(a.createdAt),
        ),
      );

      setSupportRequests(
        supportRows.sort(
          (a, b) => timeValue(b.createdAt) - timeValue(a.createdAt),
        ),
      );
    } catch {
      setError(
        'Some workspace records could not be loaded. Please contact your project lead if this continues.',
      );
    } finally {
      setLoading(false);
    }
  }, [firestore, user]);

  useEffect(() => {
    void load();
  }, [load]);

  async function submitSupport(e: FormEvent) {
    e.preventDefault();

    if (
      !firestore ||
      !user ||
      !supportSubject.trim() ||
      !supportText.trim()
    ) {
      return;
    }

    setSupportSending(true);
    setError('');

    try {
      await addDoc(collection(firestore, 'supportRequests'), {
        clientId: user.uid,
        clientEmail: user.email || '',
        subject: supportSubject.trim(),
        message: supportText.trim(),
        status: 'open',
        priority: 'normal',
        createdAt: serverTimestamp(),
      });

      setSupportSubject('');
      setSupportText('');
      setNotice('Support request submitted. Your team will follow up.');

      await load();
    } catch {
      setError('Support request could not be submitted. Please try again.');
    } finally {
      setSupportSending(false);
    }
  }

  async function submitApproval(
    approval: Row,
    decision: 'approved' | 'changes_requested',
  ) {
    if (!user || !firebaseApp) return;

    setError('');

    try {
      const submit = httpsCallable(
        getFunctions(firebaseApp, 'asia-south1'),
        'submitClientApproval',
      );

      await submit({
        approvalId: approval.id,
        decision,
        comment: '',
      });

      setNotice(
        decision === 'approved'
          ? 'Approval recorded.'
          : 'Change request recorded.',
      );

      await load();
    } catch {
      setError(
        'Your decision could not be saved. Please contact your project lead.',
      );
    }
  }

  async function sendMessage(e: FormEvent) {
    e.preventDefault();

    if (!firestore || !user || !message.trim()) return;

    setSending(true);
    setError('');

    try {
      await addDoc(collection(firestore, 'projectMessages'), {
        clientId: user.uid,
        projectId: projects[0]?.id || '',
        senderId: user.uid,
        senderName: user.displayName || user.email || 'Client',
        message: message.trim(),
        visibility: 'client',
        status: 'unread',
        createdAt: serverTimestamp(),
      });

      setMessage('');
      setNotice('Your message has been sent.');

      await load();
    } catch {
      setError('Message could not be sent. Please try again.');
    } finally {
      setSending(false);
    }
  }

  return (
    <main className="portal-page">
      <header className="portal-header">
        <Link to="/" className="admin-brand">
          <span className="brand-mark">N</span>
          <span>
            NEXUS<span className="brand-dot">.</span>STUDIO
            <small>CLIENT SPACE</small>
          </span>
        </Link>

        <div>
          <span className="portal-email">{user?.email}</span>
          <button className="logout-button" onClick={() => void logout()}>
            <LogOut size={16} /> Sign out
          </button>
        </div>
      </header>

      <section className="portal-welcome">
        <p className="eyebrow">YOUR PROJECT SPACE</p>
        <h1>Welcome to your <em>workspace.</em></h1>
        <p className="muted">
          Projects, commercial documents, billing and conversations in one place.
        </p>
      </section>

      <section className="portal-summary">
        <article>
          <FolderKanban />
          <b>{loading ? '—' : projects.length}</b>
          <span>Projects</span>
        </article>
        <article>
          <CheckCircle2 />
          <b>
            {loading
              ? '—'
              : milestones.filter((item) => item.status === 'completed').length}
          </b>
          <span>Completed milestones</span>
        </article>
        <article>
          <Wallet />
          <b>
            {loading
              ? '—'
              : money(
                  invoices.reduce(
                    (total, invoice) =>
                      total +
                      Math.max(
                        0,
                        Number(invoice.amount || 0) -
                          Number(invoice.paidAmount || 0),
                      ),
                    0,
                  ),
                )}
          </b>
          <span>Outstanding balance</span>
        </article>
      </section>

      {error && <p className="ops-error">{error}</p>}
      {notice && <p className="ops-success">{notice}</p>}

      <section className="portal-projects">
        <div className="panel-heading">
          <div>
            <p className="eyebrow">PROJECT OVERVIEW</p>
            <h2>Your projects</h2>
          </div>
          <span className="secure-note">
            <ShieldCheck size={15} /> Private to your account
          </span>
        </div>

        {loading ? (
          <p className="muted">Loading your workspace…</p>
        ) : projects.length === 0 ? (
          <div className="portal-empty">
            <div><FolderKanban size={24} /></div>
            <h3>Your project space is ready.</h3>
            <p className="muted">
              When a project is assigned to your account, its milestones, files
              and updates will appear here.
            </p>
            <a href="mailto:hello@nexus.studio">
              Contact your project lead <ArrowUpRight size={15} />
            </a>
          </div>
        ) : (
          <div className="portal-project-list">
            {projects.map((project) => (
              <article key={project.id}>
                <div>
                  <span className="project-status">
                    {project.status || 'In progress'}
                  </span>
                  <h3>{project.name || 'Project'}</h3>
                  <p className="muted">
                    Due: {project.dueDate || 'To be confirmed'}
                  </p>
                </div>

                <div className="project-progress">
                  <b>
                    {Math.max(0, Math.min(100, project.progress || 0))}%
                  </b>
                  <div>
                    <span
                      style={{
                        width: `${Math.max(
                          0,
                          Math.min(100, project.progress || 0),
                        )}%`,
                      }}
                    />
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      <section className="portal-detail-grid">
        <article className="portal-projects">
          <p className="eyebrow">DELIVERY PLAN</p>
          <h2>Milestones</h2>

          {milestones.length === 0 ? (
            <p className="muted">No milestones have been shared yet.</p>
          ) : (
            milestones.map((item) => (
              <div className="portal-detail-row" key={item.id}>
                <span>
                  <b>{item.title || 'Milestone'}</b>
                  <small>{item.dueDate || 'Date pending'}</small>
                </span>
                <em>{item.status || 'Pending'}</em>
              </div>
            ))
          )}
        </article>

        <article className="portal-projects">
          <p className="eyebrow">COMMERCIAL</p>
          <h2>Invoices</h2>

          {invoices.length === 0 ? (
            <p className="muted">No invoices shared yet.</p>
          ) : (
            invoices.map((invoice) => (
              <div className="portal-detail-row" key={invoice.id}>
                <span>
                  <b>{invoice.number || 'Invoice'}</b>
                  <small>
                    {money(invoice.amount, invoice.currency)} · Due{' '}
                    {invoice.dueDate || '—'}
                  </small>
                </span>

                <span>
                  <em>{invoice.status || 'Draft'}</em>
                  <button
                    className="text-link"
                    type="button"
                    onClick={() => {
                      try {
                        printBusinessDocument({
                          kind: 'invoice',
                          number: invoice.number || invoice.id.slice(0, 8),
                          title: invoice.title || invoice.number || 'Invoice',
                          clientName:
                            invoice.clientName ||
                            user?.displayName ||
                            user?.email,
                          clientEmail: user?.email || '',
                          projectName: invoice.projectName,
                          amount: Number(invoice.amount || 0),
                          currency: invoice.currency || 'PKR',
                          issueDate: invoice.issueDate,
                          dueDate: invoice.dueDate,
                          scopeSummary: invoice.scopeSummary,
                          terms: invoice.terms,
                          paidAmount: Number(invoice.paidAmount || 0),
                          paymentStages: invoice.paymentStages,
                        });
                      } catch (err) {
                        setError(
                          err instanceof Error
                            ? err.message
                            : 'Invoice could not be opened.',
                        );
                      }
                    }}
                  >
                    Print / Save PDF
                  </button>
                </span>
              </div>
            ))
          )}

          <div className="portal-subheading">
            <FileText size={16} /> Proposals
          </div>

          {proposals.length === 0 ? (
            <p className="muted">No proposals shared yet.</p>
          ) : (
            proposals.map((proposal) => (
              <div className="portal-detail-row" key={proposal.id}>
                <span>
                  <b>{proposal.title || 'Proposal'}</b>
                  <small>{money(proposal.amount, proposal.currency || 'PKR')}</small>
                </span>

                <span>
                  <em>{proposal.status || 'Draft'}</em>
                  <button
                    className="text-link"
                    type="button"
                    onClick={() => {
                      try {
                        printBusinessDocument({
                          kind: 'proposal',
                          number:
                            proposal.number || proposal.id.slice(0, 8),
                          title: proposal.title || 'Project proposal',
                          clientName:
                            proposal.clientName ||
                            user?.displayName ||
                            user?.email,
                          clientEmail: user?.email || '',
                          projectName: proposal.projectName,
                          amount: Number(proposal.amount || 0),
                          currency: proposal.currency || 'PKR',
                          issueDate: proposal.issueDate,
                          validUntil: proposal.validUntil,
                          scopeSummary: proposal.scopeSummary,
                          terms: proposal.terms,
                        });
                      } catch (err) {
                        setError(
                          err instanceof Error
                            ? err.message
                            : 'Proposal could not be opened.',
                        );
                      }
                    }}
                  >
                    Print / Save PDF
                  </button>
                </span>
              </div>
            ))
          )}
        </article>
      </section>

      <section className="portal-detail-grid">
        <article className="portal-projects">
          <p className="eyebrow">PROJECT RESOURCES</p>
          <h2>Shared files</h2>

          {files.length === 0 ? (
            <p className="muted">No files have been shared with you yet.</p>
          ) : (
            files.map((file) => (
              <div className="portal-detail-row" key={file.id}>
                <span>
                  <b>{file.title || 'Project file'}</b>
                  <small>
                    {file.fileType || 'Document'} ·{' '}
                    {file.projectName || 'Project resource'}
                  </small>
                </span>
                <a
                  href={file.url}
                  target="_blank"
                  rel="noreferrer"
                  className="text-link"
                >
                  Open
                </a>
              </div>
            ))
          )}
        </article>

        <article className="portal-projects">
          <p className="eyebrow">CLIENT SIGN-OFF</p>
          <h2>Approvals</h2>

          {approvals.length === 0 ? (
            <p className="muted">No items are awaiting your approval.</p>
          ) : (
            approvals.map((approval) => (
              <div className="portal-approval" key={approval.id}>
                <b>{approval.title || 'Project approval'}</b>
                <p className="muted">
                  {approval.description || 'Please review this deliverable.'}
                </p>
                <small>{approval.status || 'Awaiting review'}</small>

                {approval.status === 'pending' && (
                  <div className="portal-approval-actions">
                    <button
                      className="button button-small"
                      onClick={() =>
                        void submitApproval(approval, 'approved')
                      }
                    >
                      Approve
                    </button>
                    <button
                      className="button button-ghost button-small"
                      onClick={() =>
                        void submitApproval(approval, 'changes_requested')
                      }
                    >
                      Request changes
                    </button>
                  </div>
                )}
              </div>
            ))
          )}
        </article>
      </section>

      <section className="portal-projects">
        <p className="eyebrow">CLIENT SUPPORT</p>
        <h2>Need help?</h2>
        <p className="muted">
          Send a private request to the NEXUS.STUDIO team.
        </p>

        <form className="portal-support-form" onSubmit={submitSupport}>
          <input
            value={supportSubject}
            onChange={(event) => setSupportSubject(event.target.value)}
            placeholder="Subject"
            maxLength={120}
            required
          />

          <textarea
            value={supportText}
            onChange={(event) => setSupportText(event.target.value)}
            placeholder="Describe what you need help with…"
            maxLength={2000}
            required
          />

          <button
            className="button button-small"
            disabled={
              supportSending ||
              !supportSubject.trim() ||
              !supportText.trim()
            }
          >
            {supportSending ? 'Submitting…' : 'Submit support request'}
          </button>
        </form>

        {supportRequests.length > 0 && (
          <div className="portal-support-history">
            <h3>Your previous requests</h3>

            {supportRequests.map((request) => (
              <article className="portal-detail-row" key={request.id}>
                <span>
                  <b>{request.subject}</b>
                  <small>
                    {request.message} ·{' '}
                    {request.createdAt?.toDate
                      ? request.createdAt.toDate().toLocaleDateString()
                      : ''}
                  </small>
                </span>
                <em>{request.status || 'open'}</em>
              </article>
            ))}
          </div>
        )}
      </section>

      <section className="portal-projects">
        <div className="panel-heading">
          <div>
            <p className="eyebrow">DIRECT COMMUNICATION</p>
            <h2>Project messages</h2>
          </div>
          <MessageCircle size={19} />
        </div>

        <div className="portal-messages">
          {messages.length === 0 ? (
            <p className="muted">
              Start a conversation with your project team.
            </p>
          ) : (
            messages.map((item) => (
              <article key={item.id}>
                <b>{item.senderName || 'Project team'}</b>
                <p>{item.message}</p>
                <small>
                  {item.createdAt?.toDate
                    ? item.createdAt.toDate().toLocaleString()
                    : ''}
                </small>
              </article>
            ))
          )}
        </div>

        <form className="portal-message-form" onSubmit={sendMessage}>
          <input
            value={message}
            onChange={(event) => setMessage(event.target.value)}
            placeholder="Write a project message…"
            maxLength={2000}
            required
          />

          <button
            className="button button-small"
            disabled={sending || !message.trim()}
          >
            <Send size={15} />
            {sending ? 'Sending' : 'Send'}
          </button>
        </form>
      </section>

      <footer className="portal-footer">
        <span>Need help with your project?</span>
        <a href="mailto:hello@nexus.studio">
          <MessageCircle size={15} /> Contact NEXUS.STUDIO
        </a>
        <span>
          <CalendarDays size={14} /> Updates are shown in your project timezone.
        </span>
      </footer>
    </main>
  );
}
