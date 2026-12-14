import { getFunctions, httpsCallable } from 'firebase/functions';
import { firebaseApp } from './firebase';

export type LeadInput = {
  name: string;
  email: string;
  company?: string;
  service?: string;
  budget?: string;
  timeline?: string;
  message: string;
  link?: string;
  source: 'strategy' | 'proposal' | 'contact' | 'inquiry' | 'careers';
};

const LIMITS: Record<string, number> = {
  name: 100,
  email: 254,
  company: 120,
  service: 120,
  budget: 80,
  timeline: 80,
  link: 300,
  message: 5000,
};

export async function submitLead(input: LeadInput) {
  if (!firebaseApp) {
    console.warn('Firebase is not configured. Add your VITE_FIREBASE_* values to the .env file.');
    throw new Error('Sorry, we could not send your enquiry right now. Please email hello@nexus.studio instead.');
  }

  // Normalize and bound every user-controlled string before it reaches Firestore.
  const clean = Object.fromEntries(
    Object.entries(input).map(([key, value]) => {
      if (typeof value !== 'string') return [key, value];
      const normalized = value.trim().replace(/\s+/g, ' ');
      return [key, key === 'email' ? normalized.toLowerCase() : normalized.slice(0, LIMITS[key] ?? 5000)];
    }),
  ) as LeadInput;

  if (clean.link && !/^https?:\/\/\S+\.\S+/i.test(clean.link)) {
    throw new Error('Please enter a full portfolio link starting with http:// or https://.');
  }

  if (clean.name.length < 2 || !/^\S+@\S+\.\S+$/.test(clean.email) || clean.message.length < 10) {
    throw new Error('Please check your name, email address and project message, then try again.');
  }

  const submit = httpsCallable(getFunctions(firebaseApp, 'asia-south1'), 'submitPublicLead');
  await submit(clean);
}
