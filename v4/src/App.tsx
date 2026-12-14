import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Layout } from './components/Layout';
import { Home, Work, CaseStudy, Services, ServiceDetail, GenericPage, Pricing, Contact, NotFound, InsightArticle, CareersApply, ProjectInquiry, StatusPage } from './pages/Pages';
import { AccessProvider } from './platform/access';
import { AccessGate } from './platform/AccessGate';
import { AdminDashboard } from './platform/Admin';
import { ClientPortal } from './platform/Portal';
import { EmployeePortal } from './platform/EmployeePortal';
import { Store } from './platform/Store';
import { CareersBoard } from './platform/Careers';
import { PaymentResult } from './platform/PaymentResult';
function App(){return <BrowserRouter><AccessProvider><Routes>
  <Route path="/admin/login" element={<AccessGate audience="admin"><Navigate to="/admin" replace/></AccessGate>}/>
  <Route path="/admin/*" element={<AccessGate audience="admin"><AdminDashboard/></AccessGate>}/>
  <Route path="/portal/*" element={<AccessGate audience="client"><ClientPortal/></AccessGate>}/>
  <Route path="/employee/*" element={<AccessGate audience="employee"><EmployeePortal/></AccessGate>}/>
  <Route path="/store" element={<Store/>}/>
  <Route path="/payment/success" element={<PaymentResult/>}/>
  <Route path="/payment/cancel" element={<PaymentResult/>}/>
  <Route element={<Layout/>}><Route path="careers" element={<CareersBoard/>}/>
    <Route index element={<Home/>}/><Route path="work" element={<Work/>}/><Route path="case-studies" element={<Navigate to="/work" replace/>}/><Route path="case-studies/:id" element={<CaseStudy/>}/><Route path="services" element={<Services/>}/><Route path="services/:slug" element={<ServiceDetail/>}/><Route path="pricing" element={<Pricing/>}/><Route path="contact" element={<Contact/>}/><Route path="about" element={<GenericPage/>}/><Route path="approach" element={<GenericPage/>}/><Route path="team" element={<GenericPage/>}/><Route path="careers/apply" element={<CareersApply/>}/><Route path="project-inquiry" element={<ProjectInquiry/>}/><Route path="industries" element={<GenericPage/>}/><Route path="insights" element={<GenericPage/>}/><Route path="insights/:slug" element={<InsightArticle/>}/><Route path="process" element={<GenericPage/>}/><Route path="faq" element={<GenericPage/>}/><Route path="privacy" element={<GenericPage/>}/><Route path="terms" element={<GenericPage/>}/><Route path="why-nexus" element={<GenericPage/>}/><Route path="technology" element={<GenericPage/>}/><Route path="engagement-models" element={<GenericPage/>}/><Route path="support" element={<GenericPage/>}/><Route path="resources" element={<GenericPage/>}/><Route path="status" element={<StatusPage/>}/><Route path="book-a-call" element={<GenericPage/>}/><Route path="request-proposal" element={<ProjectInquiry/>}/><Route path="*" element={<NotFound/>}/>
  </Route>
</Routes></AccessProvider></BrowserRouter>}
export default App;
