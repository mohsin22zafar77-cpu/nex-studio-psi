import { createHash, createHmac, timingSafeEqual } from 'node:crypto';
import { initializeApp } from 'firebase-admin/app';
import { FieldValue, getFirestore } from 'firebase-admin/firestore';
import { defineSecret } from 'firebase-functions/params';
import { HttpsError, onCall, onRequest } from 'firebase-functions/v2/https';
import { logger } from 'firebase-functions';
import { onSchedule } from 'firebase-functions/v2/scheduler';

initializeApp();
const db = getFirestore();
const SAFEPAY_SECRET_KEY = defineSecret('SAFEPAY_SECRET_KEY');
const SAFEPAY_PUBLIC_KEY = defineSecret('SAFEPAY_PUBLIC_KEY');
const SAFEPAY_WEBHOOK_SECRET = defineSecret('SAFEPAY_WEBHOOK_SECRET');
const SAFEPAY_ENV = process.env.SAFEPAY_ENV === 'production' ? 'production' : 'sandbox';
const REQUIRE_APP_CHECK = process.env.NODE_ENV === 'production' || SAFEPAY_ENV === 'production';
const API_HOST = SAFEPAY_ENV === 'production' ? 'https://api.getsafepay.com' : 'https://sandbox.api.getsafepay.com';
const CHECKOUT_HOST = SAFEPAY_ENV === 'production' ? 'https://getsafepay.com' : 'https://sandbox.api.getsafepay.com';
const APP_ORIGIN = process.env.APP_ORIGIN || 'https://nexus.studio';

function safeText(value: unknown, max: number): string {
  return typeof value === 'string' ? value.trim().slice(0, max) : '';
}
function minorUnits(amount: number, currency: string): number {
  // Safepay expects the currency's lowest denomination (e.g. PKR 100.00 => 10000).
  const zeroDecimal = new Set(['JPY', 'KRW']);
  return Math.round(amount * (zeroDecimal.has(currency) ? 1 : 100));
}
async function enforcePublicRateLimit(scope: string, ip: string, email: string, maximum = 4): Promise<void> {
  const now = Date.now();
  const windowMs = 15 * 60 * 1000;
  const identities = [ip ? `ip:${ip}` : '', email ? `email:${email.toLowerCase()}` : ''].filter(Boolean);
  const refs = identities.map((identity) => db.collection('publicRateLimits').doc(createHash('sha256').update(`${scope}:${identity}`).digest('hex')));
  await db.runTransaction(async (tx) => {
    const snapshots = await Promise.all(refs.map((ref) => tx.get(ref)));
    for (const snapshot of snapshots) {
      const data = snapshot.data();
      const active = data && now - Number(data.windowStartedAt || 0) < windowMs;
      if ((active ? Number(data.count || 0) : 0) >= maximum) {
        throw new HttpsError('resource-exhausted', 'Too many submissions. Please wait and try again later.');
      }
    }
    snapshots.forEach((snapshot, index) => {
      const data = snapshot.data();
      const active = data && now - Number(data.windowStartedAt || 0) < windowMs;
      tx.set(refs[index], { windowStartedAt: active ? Number(data!.windowStartedAt) : now, count: active ? Number(data!.count || 0) + 1 : 1, expiresAt: new Date(now + windowMs), updatedAt: FieldValue.serverTimestamp() });
    });
  });
}

async function safepayFetch(path: string, body: unknown, secret: string): Promise<any> {
  const response = await fetch(`${API_HOST}${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'X-SFPY-MERCHANT-SECRET': secret },
    body: JSON.stringify(body ?? {}),
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    logger.error('Safepay API rejected request', { path, status: response.status });
    throw new Error(`Safepay request failed (${response.status})`);
  }
  return data;
}

export const submitPublicLead = onCall(
  { region: 'asia-south1', enforceAppCheck: REQUIRE_APP_CHECK, maxInstances: 10 },
  async (request) => {
    const data = request.data || {};
    const name = safeText(data.name, 100);
    const email = safeText(data.email, 254).toLowerCase();
    const message = safeText(data.message, 5000);
    const source = safeText(data.source, 20);
    const allowedSources = ['strategy', 'proposal', 'contact', 'inquiry', 'careers'];
    if (name.length < 2 || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email) || message.length < 10 || !allowedSources.includes(source)) {
      throw new HttpsError('invalid-argument', 'Please provide a valid name, email and project message.');
    }
    const link = safeText(data.link, 300);
    if (link && !/^https?:\/\/\S+\.\S+/i.test(link)) throw new HttpsError('invalid-argument', 'Portfolio link must start with http:// or https://.');
    const ip = safeText(request.rawRequest?.ip, 100);
    await enforcePublicRateLimit('lead', ip, email, 4);
    const optional = (key: string, max: number) => safeText(data[key], max);
    const ref = await db.collection('leads').add({
      name, email, message, source, status: 'new',
      company: optional('company', 120), service: optional('service', 120),
      budget: optional('budget', 80), timeline: optional('timeline', 80), link,
      createdAt: FieldValue.serverTimestamp(),
    });
    return { ok: true, id: ref.id };
  },
);

export const submitJobApplication = onCall(
  { region: 'asia-south1', enforceAppCheck: REQUIRE_APP_CHECK, maxInstances: 10 },
  async (request) => {
    const data = request.data || {};
    const name = safeText(data.name, 100);
    const email = safeText(data.email, 254).toLowerCase();
    const jobId = safeText(data.jobId, 128);
    const experience = safeText(data.experience, 5000);
    const portfolioUrl = safeText(data.portfolioUrl, 300);
    if (name.length < 2 || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email) || !jobId) {
      throw new HttpsError('invalid-argument', 'Please provide a valid name, email and published job.');
    }
    if (portfolioUrl && !/^https?:\/\/\S+\.\S+/i.test(portfolioUrl)) throw new HttpsError('invalid-argument', 'Portfolio link must start with http:// or https://.');
    const job = await db.collection('jobPosts').doc(jobId).get();
    if (!job.exists || job.get('status') !== 'published') throw new HttpsError('failed-precondition', 'This vacancy is no longer accepting applications.');
    const position = safeText(job.get('title'), 120);
    if (position.length < 2) throw new HttpsError('failed-precondition', 'This vacancy has an invalid title.');
    await enforcePublicRateLimit('application', safeText(request.rawRequest?.ip, 100), email, 3);
    const ref = await db.collection('applications').add({ name, email, position, jobId, experience, portfolioUrl, source: 'careers', status: 'applied', createdAt: FieldValue.serverTimestamp() });
    return { ok: true, id: ref.id };
  },
);

export const createSafepayCheckout = onCall(
  { region: 'asia-south1', secrets: [SAFEPAY_SECRET_KEY, SAFEPAY_PUBLIC_KEY], cors: [APP_ORIGIN], enforceAppCheck: REQUIRE_APP_CHECK, maxInstances: 10 },
  async (request) => {
    const productId = safeText(request.data?.productId, 128);
    const customerName = safeText(request.data?.customerName, 100);
    const email = safeText(request.data?.email, 254).toLowerCase();
    const company = safeText(request.data?.company, 120);
    const message = safeText(request.data?.message, 2000);
    if (!productId || customerName.length < 2 || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
      throw new HttpsError('invalid-argument', 'Please provide a valid product, name and email address.');
    }

    // Transactional rolling-window limits reduce checkout spam and accidental duplicate sessions.
    const ip = safeText(request.rawRequest?.ip, 100) || 'unknown-ip';
    const now = Date.now();
    const windowMs = 10 * 60 * 1000;
    const identities = [ip !== 'unknown-ip' ? `ip:${ip}` : '', `email:${email}`].filter(Boolean);
    const limitRefs = identities.map((value) => db.collection('checkoutRateLimits').doc(createHash('sha256').update(value.toLowerCase()).digest('hex')));
    await db.runTransaction(async (tx) => {
      const snapshots = await Promise.all(limitRefs.map((ref) => tx.get(ref)));
      for (let i = 0; i < snapshots.length; i++) {
        const data = snapshots[i].data();
        const activeWindow = data && now - Number(data.windowStartedAt || 0) < windowMs;
        const count = activeWindow ? Number(data.count || 0) : 0;
        if (count >= 5) throw new HttpsError('resource-exhausted', 'Too many checkout attempts. Please wait a few minutes and try again.');
      }
      snapshots.forEach((snapshot, i) => {
        const data = snapshot.data();
        const activeWindow = data && now - Number(data.windowStartedAt || 0) < windowMs;
        tx.set(limitRefs[i], { windowStartedAt: activeWindow ? Number(data!.windowStartedAt) : now, count: activeWindow ? Number(data!.count || 0) + 1 : 1, expiresAt: new Date(now + windowMs), updatedAt: FieldValue.serverTimestamp() });
      });
    });

    const productSnap = await db.collection('storeProducts').doc(productId).get();
    if (!productSnap.exists || productSnap.get('status') !== 'published') {
      throw new HttpsError('not-found', 'This product is no longer available.');
    }
    const product = productSnap.data()!;
    const amount = Number(product.price);
    const currency = String(product.currency || 'PKR').toUpperCase();
    if (!Number.isFinite(amount) || amount <= 0 || !['PKR', 'USD', 'GBP', 'AED'].includes(currency)) {
      throw new HttpsError('failed-precondition', 'This product has an invalid payment configuration.');
    }

    const orderRef = db.collection('orders').doc();
    const orderNumber = `NX-${Date.now().toString().slice(-6)}-${orderRef.id.slice(0, 5).toUpperCase()}`;
    await orderRef.set({
      orderNumber, productId, productName: safeText(product.name, 160),
      customerName, email, company, message, amount, currency,
      paymentMethod: 'safepay', status: 'checkout_created', fulfillmentStatus: 'unstarted',
      paymentProvider: 'safepay', paymentEnvironment: SAFEPAY_ENV,
      createdAt: FieldValue.serverTimestamp(), updatedAt: FieldValue.serverTimestamp(),
    });

    try {
      const secret = SAFEPAY_SECRET_KEY.value();
      const publicKey = SAFEPAY_PUBLIC_KEY.value();
      const trackerResponse = await safepayFetch('/order/payments/v3/', {
        merchant_api_key: publicKey,
        intent: 'CYBERSOURCE',
        mode: 'payment',
        currency,
        amount: minorUnits(amount, currency),
        // `user` is optional in Safepay Express Checkout. Do not send a fabricated shopper token.
        entry_mode: 'raw',
        metadata: { order_id: orderRef.id, order_number: orderNumber, product_id: productId },
      }, secret);
      const trackerToken = trackerResponse?.data?.tracker?.token || trackerResponse?.tracker?.token;
      if (typeof trackerToken !== 'string' || !trackerToken) throw new Error('Safepay did not return a tracker token.');

      const tokenResponse = await safepayFetch('/client/passport/v1/token', {}, secret);
      const timeBasedToken = typeof tokenResponse?.data === 'string' ? tokenResponse.data : tokenResponse?.data?.token;
      if (typeof timeBasedToken !== 'string' || !timeBasedToken) throw new Error('Safepay did not return a checkout token.');

      const redirectUrl = `${APP_ORIGIN}/payment/success?order=${encodeURIComponent(orderRef.id)}`;
      const cancelUrl = `${APP_ORIGIN}/payment/cancel?order=${encodeURIComponent(orderRef.id)}`;
      const checkout = new URL('/checkout/pay', CHECKOUT_HOST);
      checkout.searchParams.set('tracker', trackerToken);
      checkout.searchParams.set('tbt', timeBasedToken);
      checkout.searchParams.set('environment', SAFEPAY_ENV);
      checkout.searchParams.set('source', 'hosted');
      checkout.searchParams.set('redirect_url', redirectUrl);
      checkout.searchParams.set('cancel_url', cancelUrl);

      await orderRef.update({
        safepayTrackerToken: trackerToken,
        safepayCheckoutCreatedAt: FieldValue.serverTimestamp(),
        status: 'pending_payment',
        updatedAt: FieldValue.serverTimestamp(),
      });
      const checkoutUrl = checkout.toString();
      if (!checkoutUrl.startsWith(CHECKOUT_HOST + '/')) throw new Error('Invalid Safepay checkout URL.');
      return { checkoutUrl, orderNumber };
    } catch (error) {
      await orderRef.update({ status: 'checkout_error', paymentError: 'Unable to create checkout session', updatedAt: FieldValue.serverTimestamp() });
      logger.error('Could not create Safepay checkout', error);
      throw new HttpsError('unavailable', 'Secure checkout is temporarily unavailable. Please try again later.');
    }
  },
);

function validSignature(rawBody: Buffer, signature: string, secret: string): boolean {
  if (!signature) return false;
  const expected = createHmac('sha512', secret).update(rawBody).digest('hex');
  const normalized = signature.trim().replace(/^sha512=/i, '').toLowerCase();
  if (!/^[a-f0-9]{128}$/.test(normalized)) return false;
  return timingSafeEqual(Buffer.from(expected, 'hex'), Buffer.from(normalized, 'hex'));
}
function trackerFrom(event: any): string {
  const candidate = event?.data?.tracker ?? event?.notification?.tracker ?? event?.data?.notification?.tracker ?? event?.tracker;
  if (typeof candidate === 'string') return candidate;
  if (candidate && typeof candidate.token === 'string') return candidate.token;
  return '';
}
function eventName(event: any, headerType: string): string {
  return String(headerType || event?.type || event?.event || event?.webhook_event_type || event?.notification?.type || '').toLowerCase();
}

export const safepayWebhook = onRequest(
  { region: 'asia-south1', secrets: [SAFEPAY_WEBHOOK_SECRET, SAFEPAY_PUBLIC_KEY], maxInstances: 20, cors: false },
  async (req, res) => {
    if (req.method !== 'POST') { res.status(405).send('Method not allowed'); return; }
    const rawBody = req.rawBody;
    const signature = String(req.header('X-SFPY-SIGNATURE') || '');
    if (!rawBody || !validSignature(rawBody, signature, SAFEPAY_WEBHOOK_SECRET.value())) {
      res.status(401).send('Invalid webhook signature'); return;
    }

    let event: any;
    try { event = JSON.parse(rawBody.toString('utf8')); }
    catch { res.status(400).send('Invalid JSON'); return; }

    const type = eventName(event, String(req.header('X-SFPY-EVENT-TYPE') || ''));
    if (event?.merchant_api_key && event.merchant_api_key !== SAFEPAY_PUBLIC_KEY.value()) {
      res.status(401).send('Webhook merchant mismatch'); return;
    }
    const tracker = trackerFrom(event);
    if (!tracker) { res.status(200).send('Ignored: no tracker'); return; }
    const eventId = String(req.header('X-SFPY-EVENT-ID') || event?.id || event?.token || `${type}_${tracker}`);
    const eventRef = db.collection('safepayWebhookEvents').doc(eventId.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 140));

    try {
      try {
        await eventRef.create({ eventId, type, tracker, receivedAt: FieldValue.serverTimestamp(), processed: false });
      } catch {
        const duplicate = await eventRef.get();
        if (!duplicate.exists) throw new Error('Could not persist webhook event.');
        if (duplicate.get('processed') === true) { res.status(200).send('Duplicate'); return; }
        // An earlier delivery may have crashed after creating the event record.
        // Retry processing the unprocessed event rather than acknowledging it and losing the payment update.
      }

      const orders = await db.collection('orders').where('safepayTrackerToken', '==', tracker).limit(1).get();
      if (orders.empty) {
        await eventRef.update({ processed: true, result: 'order_not_found' });
        res.status(200).send('No matching order'); return;
      }
      const orderRef = orders.docs[0].ref;
      if (type === 'payment.succeeded' && event?.data?.state === 'TRACKER_ENDED') {
        await db.runTransaction(async (tx) => {
          const current = await tx.get(orderRef);
          if (!current.exists || current.get('status') === 'paid') return;
          const expectedAmount = minorUnits(Number(current.get('amount') || 0), String(current.get('currency') || 'PKR'));
          const receivedAmount = Number(event?.data?.amount);
          const expectedCurrency = String(current.get('currency') || 'PKR').toUpperCase();
          const receivedCurrency = String(event?.data?.currency || '').toUpperCase();
          if (!Number.isFinite(receivedAmount) || receivedAmount !== expectedAmount || receivedCurrency !== expectedCurrency) {
            tx.update(orderRef, { status: 'payment_review', paymentStatus: 'review_required', paymentReviewReason: 'Safepay amount or currency mismatch', safepayEventId: eventId, updatedAt: FieldValue.serverTimestamp() });
            return;
          }
          tx.update(orderRef, {
            status: 'paid', paymentStatus: 'paid', paidAmount: current.get('amount'),
            paymentProvider: 'safepay', paymentVerifiedAt: FieldValue.serverTimestamp(),
            safepayEventId: eventId, safepayPaymentReference: event?.data?.reference || event?.notification?.reference || null,
            updatedAt: FieldValue.serverTimestamp(),
          });
        });
      } else if (type === 'payment.failed') {
        await db.runTransaction(async (tx) => {
          const current = await tx.get(orderRef);
          if (!current.exists || current.get('status') === 'paid') return;
          tx.update(orderRef, { status: 'payment_failed', paymentStatus: 'failed', safepayEventId: eventId, updatedAt: FieldValue.serverTimestamp() });
        });
      } else if (type === 'payment.refunded') {
        await db.runTransaction(async (tx) => {
          const current = await tx.get(orderRef);
          if (!current.exists) return;
          const partial = event?.data?.state === 'TRACKER_PARTIAL_REFUND' || Number(event?.data?.balance || 0) > 0;
          tx.update(orderRef, { status: partial ? 'partially_refunded' : 'refunded', paymentStatus: partial ? 'partially_refunded' : 'refunded', refundAmount: Number(event?.data?.refund_amount || 0), refundedBalance: Number(event?.data?.balance || 0), refundedAt: FieldValue.serverTimestamp(), safepayEventId: eventId, updatedAt: FieldValue.serverTimestamp() });
        });
      }
      await eventRef.update({ processed: true, processedAt: FieldValue.serverTimestamp() });
      res.status(200).send('OK');
    } catch (error) {
      logger.error('Safepay webhook processing failed', error);
      res.status(500).send('Webhook processing failed');
    }
  },
);


// Client approval decisions are serialized server-side to prevent duplicate or stale sign-offs.
export const submitClientApproval = onCall(
  { region: 'asia-south1', enforceAppCheck: true, maxInstances: 10 },
  async (request) => {
    if (!request.auth) throw new HttpsError('unauthenticated', 'Please sign in.');
    const approvalId = safeText(request.data?.approvalId, 128);
    const decision = safeText(request.data?.decision, 32);
    const comment = safeText(request.data?.comment, 1000);
    if (!approvalId || !['approved', 'changes_requested'].includes(decision)) throw new HttpsError('invalid-argument', 'Invalid approval decision.');
    const clientRef = db.collection('clients').doc(request.auth.uid);
    const approvalRef = db.collection('clientApprovals').doc(approvalId);
    await db.runTransaction(async (tx) => {
      const [client, approval] = await Promise.all([tx.get(clientRef), tx.get(approvalRef)]);
      if (!client.exists || (client.get('status') && client.get('status') !== 'active')) throw new HttpsError('permission-denied', 'Active client access is required.');
      if (!approval.exists || approval.get('clientId') !== request.auth!.uid) throw new HttpsError('not-found', 'Approval was not found.');
      if (approval.get('status') !== 'pending') throw new HttpsError('failed-precondition', 'This item is no longer awaiting approval.');
      const decisionRef = db.collection('approvalDecisions').doc(approvalId);
      tx.create(decisionRef, { approvalId, clientId: request.auth!.uid, projectId: approval.get('projectId') || '', decision, comment, createdAt: FieldValue.serverTimestamp() });
      tx.update(approvalRef, { status: decision, decidedAt: FieldValue.serverTimestamp() });
    });
    return { ok: true };
  },
);

// Admin-only operational health snapshot. Does not expose secrets or customer data.
export const getPlatformHealth = onCall(
  { region: 'asia-south1', enforceAppCheck: true, maxInstances: 3 },
  async (request) => {
    if (!request.auth || !(await db.collection('admins').doc(request.auth.uid).get()).exists) {
      throw new HttpsError('permission-denied', 'Administrator access is required.');
    }
    const checks = await Promise.all([
      db.collection('admins').limit(1).get().then(() => ({ name: 'firestore', status: 'ok' })).catch(() => ({ name: 'firestore', status: 'error' })),
      db.collection('projects').limit(1).get().then(() => ({ name: 'projectData', status: 'ok' })).catch(() => ({ name: 'projectData', status: 'error' })),
    ]);
    return { status: checks.every((item) => item.status === 'ok') ? 'operational' : 'degraded', checkedAt: new Date().toISOString(), checks };
  },
);

// Public, App Check-protected status probe. Returns service state only, never records or customer data.
export const getPublicPlatformStatus = onCall(
  { region: 'asia-south1', enforceAppCheck: REQUIRE_APP_CHECK, maxInstances: 2 },
  async () => {
    const checks = await Promise.all([
      db.collection('admins').limit(1).get().then(() => ({ name: 'Database connectivity', status: 'operational' })).catch(() => ({ name: 'Database connectivity', status: 'degraded' })),
      db.collection('projects').limit(1).get().then(() => ({ name: 'Project data service', status: 'operational' })).catch(() => ({ name: 'Project data service', status: 'degraded' })),
    ]);
    return { status: checks.every((item) => item.status === 'operational') ? 'operational' : 'degraded', checkedAt: new Date().toISOString(), checks };
  },
);

// Daily trusted operational scan. It creates deduplicated admin alerts only; it does not change invoice or milestone state.
export const dailyOperationsScan = onSchedule(
  { schedule: 'every day 08:00', timeZone: 'Asia/Karachi', region: 'asia-south1', maxInstances: 1 },
  async () => {
    const today = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Karachi' }).format(new Date());
    const [invoices, milestones] = await Promise.all([
      db.collection('invoices').where('status', 'in', ['sent', 'partially_paid', 'overdue']).limit(200).get(),
      db.collection('milestones').where('status', 'in', ['pending', 'in progress']).limit(200).get(),
    ]);
    const batch = db.batch();
    let created = 0;
    for (const snap of invoices.docs) {
      const due = String(snap.get('dueDate') || '');
      if (!due || due >= today) continue;
      const ref = db.collection('systemAlerts').doc(`invoice-${snap.id}-${today}`);
      batch.set(ref, { type: 'overdue_invoice', entityId: snap.id, clientId: snap.get('clientId') || '', title: 'Invoice requires review', dueDate: due, createdAt: FieldValue.serverTimestamp(), status: 'open' }, { merge: true });
      created++;
    }
    for (const snap of milestones.docs) {
      const due = String(snap.get('dueDate') || '');
      if (!due || due >= today) continue;
      const ref = db.collection('systemAlerts').doc(`milestone-${snap.id}-${today}`);
      batch.set(ref, { type: 'overdue_milestone', entityId: snap.id, clientId: snap.get('clientId') || '', title: 'Milestone requires review', dueDate: due, createdAt: FieldValue.serverTimestamp(), status: 'open' }, { merge: true });
      created++;
    }
    if (created) await batch.commit();
    logger.info('Daily operations scan completed', { date: today, candidateAlerts: created });
  },
);
