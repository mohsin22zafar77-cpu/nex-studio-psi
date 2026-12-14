
import { useCallback, useEffect, useMemo, useState } from 'react';
import { addDoc, collection, deleteDoc, doc, getDocs, onSnapshot, orderBy, query, serverTimestamp, setDoc, updateDoc, where } from 'firebase/firestore';
import { getFunctions, httpsCallable } from 'firebase/functions';
import { Activity, ArrowUpRight, BriefcaseBusiness, Check, ChevronRight, CircleDollarSign, ClipboardList, FileText, FolderKanban, LayoutDashboard, LogOut, Plus, Search, Settings, Trash2, Users, UserRoundCheck, Wallet, RefreshCw, X, Handshake, Boxes, Target, ShoppingBag, UserPlus, CalendarCheck, Clock3, BadgeDollarSign, Package, ClipboardCheck, MessageCircle, Pencil, ShieldCheck } from 'lucide-react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { db, firebaseApp } from '../lib/firebase';
import { useAccess } from './access';
import { buildProjectPaymentSchedule, invoiceBalance, invoicePaymentStatus } from './finance';
import { calculatePayroll, validatePayrollPeriod } from './payroll';
import { writeAuditEvent } from './audit';
import { printBusinessDocument } from './businessDocuments';
import { rowsToCsv } from './operations';

type ModuleKey = 'overview'|'analytics'|'health'|'leads'|'clients'|'projects'|'milestones'|'tasks'|'proposals'|'contracts'|'invoices'|'transactions'|'expenses'|'budgets'|'team'|'partners'|'products'|'jobs'|'applications'|'employees'|'attendance'|'leave'|'payroll'|'store'|'orders'|'assets'|'messages'|'projectFiles'|'clientApprovals'|'supportRequests'|'systemAlerts'|'workspaces'|'subscriptions'|'timeEntries'|'qualityChecks'|'changeRequests'|'onboarding'|'audit'|'activity'|'settings';
type Row = { id:string; [key:string]:any };

const modules: {key:ModuleKey;label:string;icon:any;collection?:string;description:string;fields:string[]}[] = [
 {key:'overview',label:'Overview',icon:LayoutDashboard,description:'Business performance and operating priorities.',fields:[]},
 {key:'analytics',label:'Analytics',icon:Activity,description:'Live operational indicators calculated from current business records.',fields:[]},
 {key:'health',label:'Platform Health',icon:ShieldCheck,description:'Run a protected health probe against core platform services.',fields:[]},
 {key:'leads',label:'Leads & CRM',icon:Users,collection:'leads',description:'Capture, qualify and convert agency and direct-client enquiries.',fields:['name','email','company','service','budget','status','source']},
 {key:'clients',label:'Clients',icon:UserRoundCheck,collection:'clients',description:'Client accounts, contacts and relationship ownership.',fields:['name','email','company','phone','type','authUid','status']},
 {key:'projects',label:'Projects',icon:FolderKanban,collection:'projects',description:'White-label delivery, milestones, deadlines and client assignment.',fields:['name','clientId','service','status','progress','budget','dueDate']},
 {key:'milestones',label:'Milestones',icon:Check,collection:'milestones',description:'Project stage gates, acceptance criteria, owners and billing triggers.',fields:['title','projectId','clientId','sequence','amount','dueDate','status']},
 {key:'tasks',label:'Tasks',icon:ClipboardList,collection:'tasks',description:'Production queue, owners, due dates and quality checks.',fields:['title','projectId','assigneeId','status','priority','dueDate']},
 {key:'proposals',label:'Proposals',icon:FileText,collection:'proposals',description:'Scope, pricing, validity and approval tracking.',fields:['title','clientId','amount','currency','scopeSummary','validUntil','status']},
 {key:'contracts',label:'Contracts & SOWs',icon:FileText,collection:'contracts',description:'Statements of work, scope boundaries, terms, signatures and renewal dates.',fields:['title','clientId','projectId','contractType','amount','startDate','endDate','status']},
 {key:'invoices',label:'Invoices',icon:CircleDollarSign,collection:'invoices',description:'Milestone billing, advances, receivables and payment status.',fields:['number','clientId','projectId','amount','currency','paidAmount','paymentSchedule','dueDate','status']},
 {key:'transactions',label:'Transactions',icon:CircleDollarSign,collection:'transactions',description:'Recorded receipts, payouts, payment allocations and reconciliation references.',fields:['reference','type','category','amount','currency','method','relatedInvoice','date','status']},
 {key:'expenses',label:'Expenses',icon:Wallet,collection:'expenses',description:'Track operating spend against the PKR 1,000,000 capital plan.',fields:['title','category','amount','date','paymentMethod','notes']},
 {key:'budgets',label:'Budgets & Cash Plan',icon:Wallet,collection:'budgets',description:'Department budgets, capital releases, reserve targets and spending approvals.',fields:['name','category','allocated','spent','period','owner','status']},
 {key:'team',label:'Team & Contractors',icon:Users,collection:'team',description:'Roles, availability, compensation budgets and onboarding status.',fields:['name','email','role','type','monthlyCost','status']},
 {key:'partners',label:'Agency Partners',icon:Handshake,collection:'partners',description:'White-label agency relationships, rates and renewal dates.',fields:['name','contact','email','region','services','status','terms']},
 {key:'products',label:'Product Roadmap',icon:Boxes,collection:'products',description:'Stage-gated MediaOS and future AI workspace validation.',fields:['name','stage','owner','budget','status','successMetric']},
 {key:'jobs',label:'Job Openings',icon:UserPlus,collection:'jobPosts',description:'Publish roles, define requirements and manage recruitment capacity.',fields:['title','department','employmentType','location','salaryRange','description','requirements','status','closingDate']},
 {key:'applications',label:'Applications',icon:ClipboardCheck,collection:'applications',description:'Review candidate applications, shortlist, interview and decide.',fields:['name','email','position','experience','portfolioUrl','status','source']},
 {key:'employees',label:'Employees',icon:Users,collection:'employees',description:'Employee records, employment terms, reporting lines and onboarding.',fields:['name','email','role','department','employmentType','startDate','authUid','status']},
 {key:'attendance',label:'Attendance',icon:Clock3,collection:'attendance',description:'Daily attendance, working hours and approved timesheets.',fields:['employeeId','employeeName','date','checkIn','checkOut','hours','status']},
 {key:'leave',label:'Leave Requests',icon:CalendarCheck,collection:'leaveRequests',description:'Leave applications, balances, approvals and absence records.',fields:['employeeId','employeeName','leaveType','startDate','endDate','days','status']},
 {key:'payroll',label:'Payroll',icon:BadgeDollarSign,collection:'payroll',description:'Salary runs, gross pay, deductions and net-pay records. Confirm statutory settings with a local payroll adviser.',fields:['employeeId','employeeName','period','baseSalary','allowances','overtime','tax','advanceDeduction','otherDeductions','deductions','netPay','paymentDate','status']},
 {key:'store',label:'Store Catalogue',icon:ShoppingBag,collection:'storeProducts',description:'Publish digital products, templates, packages and software offers.',fields:['name','slug','category','description','price','currency','deliveryType','imageUrl','demoUrl','status']},
 {key:'orders',label:'Store Orders',icon:Package,collection:'orders',description:'Safepay checkout orders, webhook-verified payments and digital fulfilment.',fields:['orderNumber','customerName','email','productName','amount','paymentProvider','paymentStatus','status']},
 {key:'messages',label:'Client Messages',icon:Activity,collection:'projectMessages',description:'Client communication, internal responses and project decision history.',fields:['clientId','projectId','senderName','message','visibility','status']},
 {key:'projectFiles',label:'Client Files',icon:FileText,collection:'projectFiles',description:'Publish secure, access-controlled project resource links for assigned clients.',fields:['title','clientId','projectId','fileType','url','status']},
 {key:'clientApprovals',label:'Client Approvals',icon:Check,collection:'clientApprovals',description:'Request formal client review and sign-off for project deliverables.',fields:['title','clientId','projectId','description','status','dueDate']},
 {key:'supportRequests',label:'Support Requests',icon:MessageCircle,collection:'supportRequests',description:'Review and resolve private client support requests.',fields:['subject','clientId','clientEmail','message','priority','status']},
 {key:'systemAlerts',label:'System Alerts',icon:Activity,collection:'systemAlerts',description:'Daily automation alerts for overdue invoices and milestones; review and close operational follow-ups.',fields:['type','title','entityId','clientId','dueDate','status']},
 {key:'workspaces',label:'SaaS Workspaces',icon:Boxes,collection:'workspaces',description:'Tenant registry foundation; provisioning remains owner-controlled.',fields:['companyName','ownerEmail','plan','seatLimit','status','createdBy']},
 {key:'subscriptions',label:'SaaS Subscriptions',icon:BadgeDollarSign,collection:'subscriptions',description:'Subscription plans, billing periods, trial dates and lifecycle tracking.',fields:['workspaceId','plan','amount','currency','billingCycle','startDate','renewalDate','status']},
 {key:'assets',label:'Assets & Equipment',icon:Package,collection:'assets',description:'Company devices, equipment assignments, warranties and maintenance.',fields:['name','category','serialNumber','assignedTo','purchaseCost','purchaseDate','status']},
 {key:'timeEntries',label:'Time Entries',icon:Clock3,collection:'timeEntries',description:'Track actual delivery hours by employee, project and work date.',fields:['employeeId','employeeName','projectId','taskId','workDate','hours','billable','notes','status']},
 {key:'qualityChecks',label:'Quality Checks',icon:ClipboardCheck,collection:'qualityChecks',description:'Record pre-delivery QA, acceptance criteria, defects and sign-off.',fields:['projectId','taskId','reviewer','checklist','result','defects','reviewDate','status']},
 {key:'changeRequests',label:'Change Requests',icon:FileText,collection:'changeRequests',description:'Control out-of-scope requests with estimate, approval and billing impact.',fields:['projectId','clientId','requestedBy','description','estimatedHours','quotedAmount','approvedBy','decisionDate','status']},
 {key:'onboarding',label:'Employee Onboarding',icon:UserRoundCheck,collection:'onboardingTasks',description:'Track access, agreements, equipment, training and first-week checkpoints.',fields:['employeeId','employeeName','task','owner','dueDate','completedAt','status']},
 {key:'audit',label:'Audit Log',icon:Activity,collection:'auditLogs',description:'Administrative change history for accountability and investigation.',fields:['actorEmail','action','entity','entityId','summary']},
 {key:'activity',label:'Activity',icon:Activity,description:'Weekly founder review and operating rhythm.',fields:[]},
 {key:'settings',label:'Settings',icon:Settings,description:'Workspace setup and business operating controls.',fields:[]},
];

const money=(n:any)=>new Intl.NumberFormat('en-PK',{style:'currency',currency:'PKR',maximumFractionDigits:0}).format(Number(n)||0);

function Field({name,value,onChange}:{name:string;value:string;onChange:(v:string)=>void}) {
 const label=name.replace(/([A-Z])/g,' $1').replace(/^./,s=>s.toUpperCase());
 const type=/amount|budget|progress|Cost|price|salary|deductions|netPay|hours|days/i.test(name)?'number':/date|Until/i.test(name)?'date':name==='email'?'email':'text';
 return <label className="ops-field"><span>{label}</span><input type={type} value={value} onChange={e=>onChange(e.target.value)} placeholder={label} required={['name','title','email'].includes(name)} /></label>;
}

function Metric({label,value,note,icon:Icon}:{label:string;value:string;note:string;icon:any}) {
 return <article className="admin-metric"><div className="metric-top"><span>{label}</span><i><Icon size={18}/></i></div><strong>{value}</strong><small>{note}</small></article>;
}

export function AdminDashboard(){
 const firestore = db;
 const {user,logout}=useAccess();
 const location=useLocation();
 const navigate=useNavigate();
 const routeSection=location.pathname.replace(/^\/admin\/?/,'').split('/')[0] as ModuleKey;
 const validSection=modules.some(m=>m.key===routeSection);
 const [active,setActive]=useState<ModuleKey>(validSection?routeSection:'overview');
 const [rows,setRows]=useState<Row[]>([]);
 const [allCounts,setAllCounts]=useState<Record<string,number>>({});
 const [financeSummary,setFinanceSummary]=useState({collected:0,receivables:0,expenses:0});
 const [loading,setLoading]=useState(false);
 const [search,setSearch]=useState('');
 const [showForm,setShowForm]=useState(false);
 const [editingId,setEditingId]=useState<string|null>(null);
 const [form,setForm]=useState<Record<string,string>>({});
 const [error,setError]=useState('');
 const [notice,setNotice]=useState('');
 const [healthLoading,setHealthLoading]=useState(false);
 const [healthResult,setHealthResult]=useState<{status:string;checkedAt:string;checks:{name:string;status:string}[]}|null>(null);

 const current=modules.find(m=>m.key===active)!;

 async function runHealthCheck(){
  if(!firebaseApp){setError('Firebase is not configured.');return;}
  setHealthLoading(true);
  setError('');
  setHealthResult(null);
  try{
   const check=httpsCallable<unknown,{status:string;checkedAt:string;checks:{name:string;status:string}[]}>(getFunctions(firebaseApp,'asia-south1'),'getPlatformHealth');
   const result=await check({});
   setHealthResult(result.data);
  }catch{
   setError('Health check failed. Verify Firebase App Check, Functions deployment and administrator access.');
  }finally{
   setHealthLoading(false);
  }
 }

 useEffect(()=>{
  const section=location.pathname.replace(/^\/admin\/?/,'').split('/')[0] as ModuleKey;
  if(!section){setActive('overview');return;}
  if(modules.some(m=>m.key===section)){setActive(section);}
  else{setActive('overview');navigate('/admin',{replace:true});}
 },[location.pathname,navigate]);

 const refresh=useCallback(async()=>{
  if(!firestore||!current.collection)return;
  setLoading(true);
  setError('');
  try{
   const snap=await getDocs(
    query(collection(firestore,current.collection),orderBy('createdAt','desc')),
   ).catch(()=>getDocs(collection(firestore,current.collection!)));
   setRows(snap.docs.map(d=>({id:d.id,...d.data()})));
  }catch{
   setError('Could not load this module. Check Firestore configuration and security rules.');
  }finally{
   setLoading(false);
  }
 },[current]);

 useEffect(()=>{
  if(active!=='overview'&&active!=='analytics'&&active!=='health'&&active!=='settings'&&active!=='activity')void refresh();
 },[active,refresh]);

 useEffect(()=>{
  if(!firestore)return;
  let live=true;
  const names=['leads','clients','projects','tasks','proposals','invoices','expenses','applications','employees','jobPosts','orders','storeProducts','leaveRequests','payroll','assets','attendance','milestones','contracts','transactions','budgets','projectMessages','workspaces','subscriptions','auditLogs','timeEntries','qualityChecks','changeRequests','onboardingTasks','team','partners','products','projectFiles','clientApprovals','supportRequests','systemAlerts'];

  Promise.all(names.map(async n=>{
   try{return [n,await getDocs(collection(firestore,n))] as const;}
   catch{return [n,null] as const;}
  })).then(a=>{
   if(!live)return;
   setAllCounts(Object.fromEntries(a.map(([n,snap])=>[n,snap?.size||0])));
   const invoices=a.find(([n])=>n==='invoices')?.[1];
   const expenses=a.find(([n])=>n==='expenses')?.[1];
   const collected=(invoices?.docs||[]).reduce((v,d)=>v+Number(d.data().paidAmount||(d.data().status==='paid'?d.data().amount:0)||0),0);
   const receivables=(invoices?.docs||[]).reduce((v,d)=>v+Math.max(0,Number(d.data().amount||0)-Number(d.data().paidAmount||(d.data().status==='paid'?d.data().amount:0)||0)),0);
   const spend=(expenses?.docs||[]).reduce((v,d)=>v+Number(d.data().amount||0),0);
   setFinanceSummary({collected,receivables,expenses:spend});
  });

  return()=>{live=false;};
 },[]);

 const totals=useMemo(()=>({
  revenue:rows.filter(r=>r.status==='paid').reduce((s,r)=>s+Number(r.amount||0),0),
  pipeline:rows.filter(r=>!['paid','cancelled'].includes(r.status)).reduce((s,r)=>s+Number(r.amount||r.budget||0),0),
 }),[rows]);

 const filtered=rows.filter(r=>JSON.stringify(r).toLowerCase().includes(search.toLowerCase()));

 async function save(){
  if(!firestore||!current.collection)return;
  try{
   const payload:Record<string,any>={...form,updatedAt:serverTimestamp()};
   if(!editingId)payload.createdAt=serverTimestamp();

   for(const k of ['amount','budget','progress','monthlyCost','price','hours','days','baseSalary','deductions','netPay','purchaseCost','sequence','allocated','spent','seatLimit','allowances','overtime','tax','advanceDeduction','otherDeductions','estimatedHours','quotedAmount']){
    if(payload[k]!==undefined&&payload[k]!=='')payload[k]=Number(payload[k]);
   }

   if(active==='leads'){payload.source=payload.source||'admin';payload.status=payload.status||'new';}
   if(active==='messages'){
    payload.senderId=editingId?(payload.senderId||'admin'):(user?.uid||'admin');
    payload.senderName=payload.senderName||'NEXUS.STUDIO';
    payload.visibility='client';
    payload.status=payload.status||'unread';
   }
   if(active==='clientApprovals')payload.status=payload.status||'pending';
   if(active==='projectFiles')payload.status=payload.status||'draft';

   if(active==='store'){
    payload.status=payload.status||'draft';
    payload.currency=payload.currency||'PKR';
    payload.price=Number(payload.price||0);
    payload.slug=payload.slug||String(payload.name||'').toLowerCase().trim().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
   }

   if(active==='jobs')payload.status=payload.status||'draft';
   if(active==='applications')payload.status=payload.status||'applied';

   if(active==='invoices'){
    payload.currency=payload.currency||'PKR';
    payload.paidAmount=Number(payload.paidAmount||0);
    payload.balance=invoiceBalance(Number(payload.amount||0),payload.paidAmount);
    payload.paymentSchedule=payload.paymentSchedule||'50/30/20';
    payload.paymentStages=buildProjectPaymentSchedule(Number(payload.amount||0),payload.paidAmount);
    payload.status=payload.status||invoicePaymentStatus(Number(payload.amount||0),payload.paidAmount);
   }

   if(active==='payroll'){
    if(!validatePayrollPeriod(String(payload.period||'')))throw new Error('Payroll period must use YYYY-MM format.');
    const breakdown=calculatePayroll({
     baseSalary:Number(payload.baseSalary||0),
     allowances:Number(payload.allowances||0),
     overtime:Number(payload.overtime||0),
     tax:Number(payload.tax||0),
     advanceDeduction:Number(payload.advanceDeduction||0),
     otherDeductions:Number(payload.otherDeductions||0),
    });
    payload.grossPay=breakdown.grossPay;
    payload.deductions=breakdown.totalDeductions;
    payload.netPay=breakdown.netPay;
    payload.status=payload.status||'draft';
   }

   if(active==='milestones')payload.sequence=Number(payload.sequence||1);
   if(active==='transactions')payload.type=payload.type||'receipt';
   if(active==='budgets')payload.spent=Number(payload.spent||0);
   if(active==='contracts')payload.contractType=payload.contractType||'statement_of_work';
   if(active==='workspaces')payload.status=payload.status||'pending_review';
   if(active==='subscriptions')payload.status=payload.status||'trial';

   if(active==='timeEntries'){
    const h=Number(payload.hours||0);
    if(!Number.isFinite(h)||h<=0||h>18)throw new Error('Time entry hours must be between 0 and 18.');
    payload.billable=String(payload.billable||'false').toLowerCase()==='true';
   }

   if(active==='qualityChecks')payload.status=payload.status||'pending';
   if(active==='changeRequests')payload.status=payload.status||'requested';
   if(active==='onboarding')payload.status=payload.status||'pending';
   if(active==='employees'&&String(payload.authUid||'').trim())payload.status=payload.status||'active';

   let recordId=editingId||'';

   if(active==='clients'&&editingId&&String(payload.authUid||'').trim()&&String(payload.authUid).trim()!==editingId){
    throw new Error('A linked client Auth UID cannot be changed here. Create a new client record for a different account.');
   }

   if(active==='clients'&&String(payload.authUid||'').trim()){
    recordId=String(payload.authUid).trim();
    payload.status=payload.status||'active';
    await setDoc(doc(firestore,'clients',recordId),payload,{merge:true});
   }else if(editingId){
    await updateDoc(doc(firestore,current.collection,editingId),payload);
    recordId=editingId;
   }else{
    const created=await addDoc(collection(firestore,current.collection),payload);
    recordId=created.id;
   }

   if(active==='employees'&&String(payload.authUid||'').trim()){
    const uid=String(payload.authUid).trim();
    await setDoc(doc(firestore,'employeeAccounts',uid),{
     uid,
     email:String(payload.email||'').trim().toLowerCase(),
     displayName:String(payload.name||''),
     role:String(payload.role||'employee'),
     status:payload.status==='active'?'active':'suspended',
     updatedAt:serverTimestamp(),
     ...(!editingId?{createdAt:serverTimestamp()}:{}),
    },{merge:true});
   }

   await writeAuditEvent(user,editingId?'update':'create',current.collection,recordId,`${editingId?'Updated':'Created'} ${current.label} record`);
   setShowForm(false);
   setEditingId(null);
   setForm({});
   setNotice(`${current.label} record ${editingId?'updated':'created'}.`);
   await refresh();
  }catch(e){
   setError(e instanceof Error?e.message:'Save failed. Verify permissions and required fields.');
  }
 }

 async function changeStatus(row:Row,status:string){
  if(!firestore||!current.collection)return;
  try{
   await updateDoc(doc(firestore,current.collection,row.id),{status,updatedAt:serverTimestamp()});

   if(active==='clients'&&row.authUid){
    await setDoc(doc(firestore,'clients',String(row.authUid)),{status,updatedAt:serverTimestamp()},{merge:true});
   }

   if(active==='employees'&&row.authUid){
    await setDoc(doc(firestore,'employeeAccounts',String(row.authUid)),{
     status:status==='active'?'active':'suspended',
     updatedAt:serverTimestamp(),
    },{merge:true});
   }

   await writeAuditEvent(user,'status_change',current.collection,row.id,`Changed status to ${status}`);
   await refresh();
  }catch{
   setError('Update failed.');
  }
 }

 async function remove(row:Row){
  if(!firestore||!current.collection||!window.confirm('Delete this record permanently?'))return;

  try{
   await deleteDoc(doc(firestore,current.collection,row.id));

   if(active==='employees'&&row.authUid){
    await deleteDoc(doc(firestore,'employeeAccounts',String(row.authUid)));
   }

   await writeAuditEvent(user,'delete',current.collection,row.id,`Deleted ${current.label} record`);
   await refresh();
  }catch{
   setError('Delete failed.');
  }
 }

 return <div className="admin-shell">
  <aside className="admin-sidebar">
   <Link to="/" className="admin-brand">
    <span className="brand-mark">N</span>
    <span>NEXUS<span className="brand-dot">.</span>STUDIO<small>BUSINESS OS · V4.8</small></span>
   </Link>

   <div className="admin-workspace">
    <span className="workspace-avatar">N</span>
    <span><b>Lodhran Tech Studio</b><small>Private business workspace</small></span>
    <ChevronRight size={15}/>
   </div>

   <p className="admin-nav-label">OPERATIONS & PEOPLE</p>

   <nav>
    {modules.map(({key,label,icon:Icon})=>
     <button key={key} className={active===key?'active':''} onClick={()=>{
      setSearch('');
      setError('');
      setNotice('');
      navigate(key==='overview'?'/admin':`/admin/${key}`);
     }}>
      <Icon size={17}/>
      {label}
      {key==='leads'&&allCounts.leads>0&&<em>{allCounts.leads}</em>}
     </button>
    )}
   </nav>

   <div className="sidebar-bottom">
    <div className="admin-user">
     <span className="user-avatar">{user?.email?.slice(0,1).toUpperCase()||'A'}</span>
     <span><b>{user?.email}</b><small>Administrator</small></span>
    </div>
    <button className="logout-button" onClick={()=>void logout()}>
     <LogOut size={16}/> Sign out
    </button>
   </div>
  </aside>

  <main className="admin-main">
   <header className="admin-topbar">
    <div>
     <span className="admin-breadcrumb">Lodhran Tech Studio / <b>{current.label}</b></span>
     <h1>{active==='overview'?'Business control room':current.label}</h1>
    </div>
    <div className="admin-top-actions">
     <button className="icon-action" aria-label="Refresh" onClick={()=>void refresh()}>
      <RefreshCw size={17}/>
     </button>
     <Link className="button button-small" to="/project-inquiry">
      <Plus size={15}/> New enquiry
     </Link>
    </div>
   </header>

   {active==='health'?
    <section className="admin-panel">
     <p className="eyebrow">PROTECTED SERVICE PROBE</p>
     <h2>Platform health</h2>
     <p className="muted">Checks that the deployed Cloud Functions can reach core Firestore collections. This is not a substitute for external uptime monitoring.</p>
     <button className="button button-small" onClick={()=>void runHealthCheck()} disabled={healthLoading}>
      {healthLoading?'Checking services…':'Run health check'} <RefreshCw size={15}/>
     </button>
     {healthResult&&
      <div className="setup-list">
       <div>
        <span><b>Overall status</b><small>Checked {new Date(healthResult.checkedAt).toLocaleString()}</small></span>
        <span className="setup-state">{healthResult.status}</span>
       </div>
       {healthResult.checks.map(item=>
        <div key={item.name}>
         <span><b>{item.name}</b></span>
         <span className="setup-state">{item.status}</span>
        </div>
       )}
      </div>
     }
     {error&&<p className="ops-error" role="alert">{error}</p>}
    </section>

   :active==='analytics'?
    <section className="admin-panel">
     <p className="eyebrow">LIVE OPERATING INDICATORS</p>
     <h2>Business analytics</h2>
     <p className="muted">Calculated from records currently available in Firestore. These are operational indicators, not audited financial statements.</p>

     <div className="admin-metrics">
      <Metric label="Clients" value={String(allCounts.clients??'—')} note="Client records" icon={Users}/>
      <Metric label="Projects" value={String(allCounts.projects??'—')} note="Delivery portfolio" icon={BriefcaseBusiness}/>
      <Metric label="Tasks" value={String(allCounts.tasks??'—')} note="Work items" icon={ClipboardList}/>
      <Metric label="Collected" value={money(financeSummary.collected)} note="Invoice payments recorded" icon={CircleDollarSign}/>
      <Metric label="Receivables" value={money(financeSummary.receivables)} note="Unpaid invoice balance" icon={Wallet}/>
      <Metric label="Expenses" value={money(financeSummary.expenses)} note="Recorded expense entries" icon={Activity}/>
     </div>

     <div className="setup-list">
      {[
       ['Leads',allCounts.leads],
       ['Proposals',allCounts.proposals],
       ['Invoices',allCounts.invoices],
       ['Orders',allCounts.orders],
       ['Applicants',allCounts.applications],
       ['Time entries',allCounts.timeEntries],
      ].map(([label,value])=>
       <div key={String(label)}>
        <i>•</i>
        <span><b>{label}</b><small>{value??'—'} records</small></span>
        <span className="setup-state">LIVE</span>
       </div>
      )}
     </div>
    </section>

   :active==='overview'?
    <>
     <section className="admin-welcome">
      <div>
       <p className="eyebrow">WHITE-LABEL STUDIO · PRODUCT VENTURE</p>
       <h2>Build cash flow. <em>Then build products.</em></h2>
       <p>One operating view for client delivery, partner relationships, cash discipline and product validation.</p>
      </div>
      <div className="welcome-orb" aria-hidden="true"><span/></div>
     </section>

     <section className="admin-metrics">
      <Metric label="New enquiries" value={String(allCounts.leads??'—')} note="Lead pipeline" icon={Users}/>
      <Metric label="Clients" value={String(allCounts.clients??'—')} note="Client records" icon={UserRoundCheck}/>
      <Metric label="Active projects" value={String(allCounts.projects??'—')} note="Delivery portfolio" icon={BriefcaseBusiness}/>
      <Metric label="Invoices" value={String(allCounts.invoices??'—')} note="Billing records" icon={CircleDollarSign}/>
      <Metric label="Applicants" value={String(allCounts.applications??'—')} note="Recruitment pipeline" icon={UserPlus}/>
      <Metric label="Store orders" value={String(allCounts.orders??'—')} note="Customer purchases" icon={ShoppingBag}/>
     </section>

     <section className="admin-lower-grid">
      <article className="admin-panel">
       <div className="panel-heading">
        <div><p className="eyebrow">BUSINESS ENGINE 01</p><h3>White-label production studio</h3></div>
        <span className="panel-icon"><Target size={18}/></span>
       </div>
       <div className="setup-list">
        <div><i>01</i><span><b>Acquire agency partners</b><small>UK, UAE and Pakistan agencies; recurring overflow delivery.</small></span><span className="setup-state">Sales</span></div>
        <div><i>02</i><span><b>Deliver with scope control</b><small>Web implementation, UI/UX and selected e-commerce work.</small></span><span className="setup-state">Delivery</span></div>
        <div><i>03</i><span><b>Protect contribution margin</b><small>Advance payments, change requests, QA and collections.</small></span><span className="setup-state">Finance</span></div>
       </div>
      </article>

      <article className="admin-panel">
       <div className="panel-heading">
        <div><p className="eyebrow">BUSINESS ENGINE 02</p><h3>Stage-gated product programme</h3></div>
        <span className="panel-icon"><Boxes size={18}/></span>
       </div>
       <div className="setup-list">
        <div><i>01</i><span><b>MediaOS validation</b><small>Prototype, returning users and willingness to pay.</small></span><span className="setup-state">First</span></div>
        <div><i>02</i><span><b>AI workspace research</b><small>Only proceed after buyer, API cost and repeat use are proven.</small></span><span className="setup-state">Later</span></div>
       </div>
      </article>
     </section>

     <section className="admin-metrics admin-finance">
      <Metric label="Tracked expenses" value={String(allCounts.expenses??'—')} note="Expense records" icon={Wallet}/>
      <Metric label="Tasks in system" value={String(allCounts.tasks??'—')} note="Production workload" icon={ClipboardList}/>
      <Metric label="Proposals" value={String(allCounts.proposals??'—')} note="Commercial offers" icon={FileText}/>
      <Metric label="Collected revenue" value={money(financeSummary.collected)} note="Recorded invoice payments" icon={CircleDollarSign}/>
      <Metric label="Receivables" value={money(financeSummary.receivables)} note="Unpaid invoice balance" icon={Wallet}/>
      <Metric label="Recorded expenses" value={money(financeSummary.expenses)} note="Expense entries; not full accounting" icon={Activity}/>
     </section>
    </>

   :active==='settings'?
    <section className="admin-panel ops-settings">
     <p className="eyebrow">WORKSPACE CONFIGURATION</p>
     <h2>Operating guardrails</h2>
     <ul>
      <li>Total capital ceiling: <b>PKR 1,000,000</b> (includes prior PKR 200,000).</li>
      <li>Protected cash reserve: <b>PKR 150,000–200,000</b>.</li>
      <li>Office rent: <b>PKR 0</b> (owned premises).</li>
      <li>Hiring gate: signed/collected workload covers at least three months of full role cost.</li>
      <li>Product spending: release only after service delivery is stable and customer demand is evidenced.</li>
     </ul>
     <p className="muted">Role provisioning must be performed by a trusted administrator. Never allow public sign-up to assign admin access.</p>
     <Link to="/" className="text-link">View public website <ArrowUpRight size={15}/></Link>
    </section>

   :active==='activity'?
    <section className="admin-panel">
     <p className="eyebrow">OPERATING RHYTHM</p>
     <h2>Weekly founder review</h2>
     <div className="setup-list">
      {[
       'Collected revenue and overdue receivables',
       'Qualified pipeline and partner conversations',
       'Project contribution and delivery on-time rate',
       'Defects, rework and client satisfaction',
       'Team utilisation and three-month payroll cover',
       'Product validation evidence and API cost',
      ].map((v,i)=>
       <div key={v}>
        <i>{String(i+1).padStart(2,'0')}</i>
        <span><b>{v}</b><small>Review weekly and record decisions in the relevant module.</small></span>
        <span className="setup-state">KPI</span>
       </div>
      )}
     </div>
    </section>

   :
    <section className="admin-panel ops-records">
     <div className="ops-module-heading">
      <div>
       <p className="eyebrow">BUSINESS OPERATIONS</p>
       <h2>{current.label}</h2>
       <p className="muted">{current.description}</p>
      </div>
      {active!=='audit'&&active!=='orders'&&active!=='systemAlerts'&&
       <button className="button button-small" onClick={()=>{
        setEditingId(null);
        setForm({});
        setShowForm(true);
       }}>
        <Plus size={15}/> Add record
       </button>
      }
     </div>

     <div className="ops-toolbar">
      <label>
       <Search size={16}/>
       <input value={search} onChange={e=>setSearch(e.target.value)} placeholder={`Search ${current.label.toLowerCase()}…`}/>
      </label>

      <button className="button button-ghost button-small" onClick={()=>{
       const csv=rowsToCsv(filtered);
       if(!csv){setNotice('There are no records to export.');return;}
       const blob=new Blob([csv],{type:'text/csv;charset=utf-8'});
       const url=URL.createObjectURL(blob);
       const a=document.createElement('a');
       a.href=url;
       a.download=`nexus-${active}-${new Date().toISOString().slice(0,10)}.csv`;
       a.click();
       URL.revokeObjectURL(url);
       setNotice('CSV export prepared.');
      }}>
       <ArrowUpRight size={14}/> Export CSV
      </button>

      <button className="icon-action" onClick={()=>void refresh()} aria-label="Refresh records">
       <RefreshCw size={16}/>
      </button>
     </div>

     {error&&<p className="ops-error">{error}</p>}
     {notice&&<p className="ops-success"><Check size={15}/>{notice}</p>}

     {loading?
      <p className="muted">Loading records…</p>
     :filtered.length===0?
      <div className="portal-empty">
       <div><current.icon size={24}/></div>
       <h3>No records yet</h3>
       <p className="muted">Create your first {current.label.toLowerCase()} record to start tracking this part of the business.</p>
       {active!=='systemAlerts'&&
        <button className="button button-small" onClick={()=>setShowForm(true)}>
         <Plus size={15}/> Create first record
        </button>
       }
      </div>
     :
      <div className="ops-table-wrap">
       <table className="ops-table">
        <thead>
         <tr>
          <th>Record</th>
          {current.fields.slice(1,5).map(f=><th key={f}>{f.replace(/([A-Z])/g,' $1')}</th>)}
          <th>Status</th>
          <th>Actions</th>
         </tr>
        </thead>
        <tbody>
         {filtered.map(r=>
          <tr key={r.id}>
           <td>
            <b>{r.name||r.title||r.number||r.orderNumber||r.employeeName||r.customerName||r.email||r.id.slice(0,8)}</b>
            <small>{r.email||r.company||r.category||r.service||r.source||''}</small>
           </td>

           {current.fields.slice(1,5).map(f=>
            <td key={f}>
             {f==='amount'||f==='budget'||f==='monthlyCost'?money(r[f]):String(r[f]??'—')}
            </td>
           )}

           <td>
            <select className="ops-status" disabled={active==='audit'||active==='orders'} value={r.status||'new'} onChange={e=>void changeStatus(r,e.target.value)}>
             <option value="new">New</option>
             <option value="draft">Draft</option>
             <option value="published">Published</option>
             <option value="applied">Applied</option>
             <option value="shortlisted">Shortlisted</option>
             <option value="interview">Interview</option>
             <option value="offered">Offered</option>
             <option value="qualified">Qualified</option>
             <option value="active">Active</option>
             <option value="in progress">In progress</option>
             <option value="pending">Pending</option>
             <option value="checkout_created">Checkout created</option>
             <option value="pending_payment">Pending payment</option>
             <option value="payment_failed">Payment failed</option>
             <option value="payment_review">Payment review</option>
             <option value="partially_refunded">Partially refunded</option>
             <option value="refunded">Refunded</option>
             <option value="sent">Sent</option>
             <option value="paid">Paid</option>
             <option value="completed">Completed</option>
             <option value="approved">Approved</option>
             <option value="rejected">Rejected</option>
             <option value="on hold">On hold</option>
             <option value="cancelled">Cancelled</option>
             <option value="overdue">Overdue</option>
             <option value="partially_paid">Partially paid</option>
             <option value="in_review">In review</option>
             <option value="signed">Signed</option>
             <option value="trial">Trial</option>
             <option value="suspended">Suspended</option>
            </select>
           </td>

           <td>
            <div className="ops-row-actions">
             {active!=='audit'&&active!=='orders'&&active!=='systemAlerts'&&
              <button className="icon-action" title="Edit record" aria-label="Edit record" onClick={()=>{
               setEditingId(r.id);
               setForm(Object.fromEntries(
                Object.entries(r)
                 .filter(([k])=>k!=='id'&&k!=='createdAt'&&k!=='updatedAt')
                 .map(([k,v])=>[k,typeof v==='string'?v:String(v??'')]),
               ));
               setShowForm(true);
              }}>
               <Pencil size={15}/>
              </button>
             }

             {['proposals','contracts','invoices'].includes(active)&&
              <button className="icon-action" title="Print / Save as PDF" aria-label="Print document" onClick={()=>{
               try{
                printBusinessDocument({
                 kind:active==='invoices'?'invoice':active==='contracts'?'contract':'proposal',
                 number:r.number||r.id.slice(0,8),
                 title:r.title||r.number||current.label,
                 clientName:r.clientName||r.customerName,
                 clientEmail:r.email,
                 projectName:r.projectName,
                 amount:Number(r.amount||0),
                 currency:r.currency||'PKR',
                 issueDate:r.issueDate,
                 dueDate:r.dueDate,
                 validUntil:r.validUntil,
                 scopeSummary:r.scopeSummary||r.terms,
                 terms:r.terms,
                 paidAmount:Number(r.paidAmount||0),
                 paymentStages:r.paymentStages,
                });
               }catch(e){
                setError(e instanceof Error?e.message:'Document could not be opened.');
               }
              }}>
               <FileText size={15}/>
              </button>
             }

             {active!=='audit'&&active!=='orders'&&active!=='systemAlerts'&&
              <button className="ops-delete" aria-label="Delete record" onClick={()=>void remove(r)}>
               <Trash2 size={15}/>
              </button>
             }
            </div>
           </td>
          </tr>
         )}
        </tbody>
       </table>
      </div>
     }
    </section>
   }

   <footer className="admin-footer">
    NEXUS.STUDIO · LODHRAN TECH STUDIO OPERATIONS
    <span>V4.8 BUSINESS OS</span>
   </footer>
  </main>

  {showForm&&
   <div className="ops-modal-backdrop" role="presentation" onMouseDown={e=>{
    if(e.target===e.currentTarget)setShowForm(false);
   }}>
    <section className="ops-modal" role="dialog" aria-modal="true" aria-labelledby="ops-modal-title">
     <header>
      <div>
       <p className="eyebrow">{editingId?'UPDATE BUSINESS RECORD':'NEW BUSINESS RECORD'}</p>
       <h2 id="ops-modal-title">{editingId?'Edit':'Add'} {current.label}</h2>
      </div>
      <button className="icon-action" onClick={()=>setShowForm(false)} aria-label="Close">
       <X size={18}/>
      </button>
     </header>

     <div className="ops-form-grid">
      {current.fields.map(f=>
       <Field key={f} name={f} value={form[f]||''} onChange={v=>setForm(s=>({...s,[f]:v}))}/>
      )}
     </div>

     <footer>
      <button className="button button-ghost" onClick={()=>{
       setShowForm(false);
       setEditingId(null);
      }}>
       Cancel
      </button>
      <button className="button button-small" onClick={()=>void save()}>
       <Check size={15}/> {editingId?'Update record':'Save record'}
      </button>
     </footer>
    </section>
   </div>
  }
 </div>;
}
