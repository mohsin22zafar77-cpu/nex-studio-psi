import { Link, useLocation } from 'react-router-dom';
import { CheckCircle2, Clock3, XCircle } from 'lucide-react';
export function PaymentResult(){
 const location=useLocation(); const cancelled=location.pathname.endsWith('/cancel');
 return <main className="store-page"><header className="store-nav"><Link to="/" className="store-brand"><span className="brand-mark">N</span>NEXUS<span>.</span>STUDIO</Link></header><section className="store-modal" style={{maxWidth:620,margin:'12vh auto',textAlign:'center'}}>{cancelled?<XCircle size={46}/>:<Clock3 size={46}/>}<p className="eyebrow">{cancelled?'CHECKOUT CANCELLED':'PAYMENT PROCESSING'}</p><h1>{cancelled?'Your checkout was cancelled.':'We are confirming your payment.'}</h1><p>{cancelled?'No successful payment has been recorded. You can return to the store and try again.':'Thank you. Safepay sends payment confirmation directly to our secure server. Your order will only be marked paid after that notification is verified.'}</p><Link className="button" to="/store">{cancelled?'Return to store':'Back to NEXUS.STUDIO'}</Link></section></main>;
}
