import { addDoc, collection, serverTimestamp } from 'firebase/firestore';
import type { User } from 'firebase/auth';
import { db } from '../lib/firebase';

export type AuditAction = 'create' | 'update' | 'delete' | 'status_change' | 'payment_recorded';
export async function writeAuditEvent(actor: User | null, action: AuditAction, entity: string, entityId: string, summary: string) {
  if (!db || !actor) return;
  await addDoc(collection(db, 'auditLogs'), {
    actorId: actor.uid,
    actorEmail: actor.email ?? '',
    action,
    entity,
    entityId,
    summary: summary.slice(0, 500),
    createdAt: serverTimestamp(),
  });
}
