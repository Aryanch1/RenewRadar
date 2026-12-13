import { Platform } from 'react-native';
import { API_BASE } from './config';
import { buildDemoGuide, type GuideInput } from './demoGuide';
import type { GuideResult } from './types';
/**
 * RenewRadar guide client. The Java backend serves POST /api/guide
 * and returns a source of live or demo. When it does not answer, the
 * call falls back to the on-device demo guide in lib/demoGuide.ts
 * and is labelled DEMO, so the guide always works and demo output
 * is never shown as live.
 */
function baseUrl(): string { if (API_BASE) return API_BASE; if (Platform.OS === 'web') return ''; return ''; }
export function backendConfigured(): boolean { return baseUrl().length > 0 || Platform.OS === 'web'; }
async function postJson(path: string, body: unknown, timeoutMs = 12000): Promise<unknown | null> {
  const controller = new AbortController(); const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(baseUrl() + path, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body), signal: controller.signal });
    if (!res.ok) return null; return (await res.json()) as unknown;
  } catch { return null; } finally { clearTimeout(timer); }
}
export async function fetchGuide(input: GuideInput): Promise<GuideResult> {
  const data = (await postJson('/api/guide', { docType: input.docType, docName: input.docName ?? '', noticeText: input.noticeText ?? '', daysLeft: input.daysLeft ?? 0 })) as Partial<GuideResult> | null;
  if (data && typeof data.summary === 'string' && data.summary.trim().length > 0 && Array.isArray(data.steps)) {
    return {
      summary: data.summary,
      steps: data.steps as string[],
      documentsNeeded: Array.isArray(data.documentsNeeded) ? (data.documentsNeeded as string[]) : [],
      timeline: typeof data.timeline === 'string' ? data.timeline : '',
      feesNote: typeof data.feesNote === 'string' ? data.feesNote : '',
      source: data.source === 'live' ? 'live' : 'demo',
    };
  }
  return buildDemoGuide(input);
}
