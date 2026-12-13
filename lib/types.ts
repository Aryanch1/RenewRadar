import Constants from 'expo-constants';

export type DocStatus = 'safe' | 'soon' | 'urgent' | 'expired';
export interface RenewDoc {
  id: string; name: string; type: string; issuer: string;
  issueDate: string; expiryDate: string; cost: string; notes: string; isDemo: boolean;
}
export interface HistoryEntry { id: string; at: number; title: string; refId: string | null; docName: string | null; }
export interface GuideResult {
  summary: string; steps: string[]; documentsNeeded: string[];
  timeline: string; feesNote: string; source: 'live' | 'demo';
}
export interface UserProfile { uid: string; name: string | null; email: string | null; photo: string | null; provider: string | null; }

export const DISCLAIMER = 'General information only, not official advice. Renewal rules, fees and timelines change and differ by place, so always confirm the details with the issuing authority before you act. RenewRadar tracks dates you enter; it cannot see or change any official record.';
export const DEMO_NOTE = 'Demo documents are shown so you can see how RenewRadar works. They are labelled DEMO and can be cleared in Settings. Add your own documents and the radar tracks those dates instead.';
export const DOC_TYPES = [
  'Passport', 'Driving licence', 'Car registration', 'Insurance',
  'Permit', 'Membership', 'Warranty', 'Professional licence', 'Other',
] as const;

const DAY = 24 * 60 * 60 * 1000;
export function startOfDay(ms: number): number { const d = new Date(ms); d.setHours(0, 0, 0, 0); return d.getTime(); }
export function expiryMs(doc: RenewDoc): number { const n = Number(doc.expiryDate); return Number.isFinite(n) ? n : Date.parse(doc.expiryDate); }
export function daysLeft(expiry: number, now = Date.now()): number {
  return Math.round((startOfDay(expiry) - startOfDay(now)) / DAY);
}
export function statusFor(days: number): DocStatus {
  if (days < 0) return 'expired';
  if (days <= 14) return 'urgent';
  if (days <= 60) return 'soon';
  return 'safe';
}
export function statusLabel(status: DocStatus): string {
  if (status === 'expired') return 'Expired';
  if (status === 'urgent') return 'Urgent';
  if (status === 'soon') return 'Renew soon';
  return 'Safe';
}
export function daysLabel(days: number): string {
  if (days < 0) return Math.abs(days) + (Math.abs(days) === 1 ? ' day ago' : ' days ago');
  if (days === 0) return 'expires today';
  return days + (days === 1 ? ' day left' : ' days left');
}
export function parseDateInput(text: string): number | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(text.trim());
  if (!m) return null;
  const d = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
  if (Number.isNaN(d.getTime())) return null;
  if (d.getFullYear() !== Number(m[1]) || d.getMonth() !== Number(m[2]) - 1 || d.getDate() !== Number(m[3])) return null;
  return d.getTime();
}
export function toDateInput(ms: number): string {
  const d = new Date(ms);
  return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
}
export function dateLabel(ms: number): string {
  return new Date(ms).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}
export function timeLabel(at: number): string {
  const d = new Date(at); const h24 = d.getHours(); const h = h24 % 12 === 0 ? 12 : h24 % 12;
  const m = String(d.getMinutes()).padStart(2, '0');
  return h + ':' + m + ' ' + (h24 >= 12 ? 'PM' : 'AM');
}
export function monthKey(ms: number): string {
  const d = new Date(ms);
  return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0');
}
export function nextMonths(count = 12, now = Date.now()): { key: string; label: string; start: number }[] {
  const out: { key: string; label: string; start: number }[] = [];
  const base = new Date(now); base.setDate(1); base.setHours(0, 0, 0, 0);
  for (let i = 0; i < count; i += 1) {
    const d = new Date(base.getFullYear(), base.getMonth() + i, 1);
    out.push({ key: monthKey(d.getTime()), label: d.toLocaleDateString('en-US', { month: 'short', year: 'numeric' }), start: d.getTime() });
  }
  return out;
}
export const appVersionLabel: string = Constants.expoConfig?.version ?? '1.0.0';
