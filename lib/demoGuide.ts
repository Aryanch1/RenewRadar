import type { GuideResult } from './types';
/**
 * RenewRadar on-device demo renewal guide. Mirrors the Java backend
 * (backend/, POST /api/guide) so the app works fully offline. Guides
 * are honest, rule based and labelled DEMO: plain steps, documents
 * typically needed, a typical timeline and a fees note per document
 * type, plus an urgency line from the days left. General information
 * only, always confirm with the issuing authority.
 */
export interface GuideInput {
  docType: string;
  docName?: string;
  noticeText?: string;
  daysLeft?: number;
}
interface GuideBody { steps: string[]; documentsNeeded: string[]; timeline: string; feesNote: string; }
const BODIES: Record<string, GuideBody> = {
  passport: {
    steps: ['Check whether you can renew by mail or online, or whether you must apply in person.', 'Fill in the current renewal form for your country and check every detail against your current passport.', 'Get a new passport photo that meets the official size and background rules.', 'Send or take in your current passport, the form, the photo and the fee.', 'Track the application and keep the receipt until the new passport arrives.'],
    documentsNeeded: ['Current passport', 'Completed renewal form', 'New passport photo', 'Payment for the fee'],
    timeline: 'Routine processing often takes several weeks, and busy seasons run longer. Start at least 6 months before travel if you can.',
    feesNote: 'Adult passport renewal fees are commonly in the range of a typical government fee schedule and change over time. Check the official fee table before you pay.',
  },
  'driving licence': {
    steps: ['Check your renewal notice or the motor vehicle office website for your options: online, by mail or in person.', 'Confirm whether you need a vision test or a new photo this cycle.', 'Complete the renewal form and update your address if it changed.', 'Pay the fee and keep the temporary licence or receipt they give you.', 'Watch the mail for the new card and check the expiry date on it when it arrives.'],
    documentsNeeded: ['Current driving licence', 'Renewal notice if you received one', 'Proof of address if your address changed', 'Payment for the fee'],
    timeline: 'Online renewals are often confirmed the same day, with the new card arriving by mail in about 1 to 3 weeks.',
    feesNote: 'Licence renewal fees are usually modest and set by your state or region. The exact amount is printed on the renewal notice.',
  },
  'car registration': {
    steps: ['Check whether an emissions or safety inspection is required before you can renew.', 'Complete any required inspection and keep the pass certificate.', 'Renew online, by mail or in person with the vehicle details and fee.', 'Put the new sticker or plate document in the car as soon as it arrives.', 'Set your next reminder a month before the new expiry date.'],
    documentsNeeded: ['Current registration document', 'Inspection or emissions certificate if required', 'Insurance details for the vehicle', 'Payment for the fee'],
    timeline: 'Most renewals complete the same day online, with stickers or documents arriving by mail within about 2 weeks.',
    feesNote: 'Registration fees depend on the vehicle type, weight and region, and late renewals can add a penalty. Renew before the expiry date to avoid extra charges.',
  },
  insurance: {
    steps: ['Read the renewal notice and compare the new premium and coverage with what you have now.', 'Tell the insurer about changes: new drivers, address changes, renovations or new valuables.', 'Ask about discounts for bundling, alarms or paying the year in full.', 'Confirm the renewal in writing before the current policy ends so coverage never lapses.', 'Save the new policy documents and check the new expiry date.'],
    documentsNeeded: ['Current policy documents', 'Renewal notice', 'Details of any changes to the home, car or drivers', 'Payment method for the premium'],
    timeline: 'Renewals are usually confirmed the same day you accept. Start 2 to 4 weeks early so you can compare quotes without a coverage gap.',
    feesNote: 'Premiums change at renewal based on claims, coverage and market rates. A lapsed policy can cost more to restart, so renew before the end date.',
  },
  permit: {
    steps: ['Read the permit conditions and find the renewal window for your permit type.', 'Gather any reports, inspections or training records the renewal requires.', 'Submit the renewal application before the deadline on the permit.', 'Pay the fee and keep the submission receipt.', 'Display or file the renewed permit as the conditions require.'],
    documentsNeeded: ['Current permit', 'Application form for renewal', 'Any required inspection or training records', 'Payment for the fee'],
    timeline: 'Permit renewals can take several weeks when an inspection or review is involved. Apply as soon as the renewal window opens.',
    feesNote: 'Permit fees vary widely by type and place. Late applications may need a fresh application instead of a renewal, which usually costs more.',
  },
  membership: {
    steps: ['Check the membership terms: renewal date, price changes and cancellation rules.', 'Decide whether the current tier still fits how often you use it.', 'Renew online, in the app or at the front desk before the expiry date.', 'Confirm the new end date and keep the receipt.', 'Turn off auto renewal if you would rather decide again next term.'],
    documentsNeeded: ['Membership card or account login', 'Payment method'],
    timeline: 'Membership renewals are normally instant once payment goes through.',
    feesNote: 'Membership prices often rise at renewal. Ask about student, annual or off peak rates before you pay the standard price.',
  },
  warranty: {
    steps: ['Find the warranty terms and note what is covered and what is excluded.', 'Decide whether extending makes sense for the age and condition of the item.', 'Contact the provider before the warranty end date to extend or renew.', 'Keep proof of purchase and the new warranty document together.', 'Record the new end date here so the radar can warn you next time.'],
    documentsNeeded: ['Proof of purchase', 'Current warranty document', 'Product serial number'],
    timeline: 'Extensions usually activate immediately once paid, but they must be bought before the current warranty expires.',
    feesNote: 'Extension prices depend on the product and coverage length. Compare the extension cost with the likely repair cost before buying.',
  },
  'professional licence': {
    steps: ['Check the licensing board rules for your renewal cycle and deadline.', 'Complete any continuing education credits the renewal requires and save the certificates.', 'Submit the renewal application on the board portal or form.', 'Pay the renewal fee and keep the confirmation.', 'Verify your new licence record shows the updated expiry date.'],
    documentsNeeded: ['Current licence', 'Continuing education certificates if required', 'Renewal application', 'Payment for the fee'],
    timeline: 'Board renewals often take 2 to 6 weeks, and missing the deadline can add reinstatement steps. Start at least 2 months early.',
    feesNote: 'Licence renewal fees are set by the board and late renewals commonly add a penalty fee. Check the board fee schedule for your cycle.',
  },
};
const GENERIC: GuideBody = {
  steps: ['Find the issuing authority for this document and open its official renewal page or notice.', 'Write down the expiry date, the renewal window and anything that must be done before you apply.', 'Gather the documents the authority lists and complete its renewal form.', 'Submit the renewal and pay the fee, keeping the receipt or confirmation.', 'Check the new document when it arrives and record its new expiry date here.'],
  documentsNeeded: ['The current document', 'The renewal notice if you received one', 'Proof of identity', 'Payment for the fee'],
  timeline: 'Timelines vary by document and place. Starting 1 to 3 months before expiry is a safe general rule for most renewals.',
  feesNote: 'Fees are set by the issuing authority and change over time. Use the official fee schedule, never a third party estimate.',
};
export function guideBodyFor(docType: string): GuideBody {
  const key = (docType || '').trim().toLowerCase();
  return BODIES[key] ?? GENERIC;
}
export function buildDemoGuide(input: GuideInput): GuideResult {
  const type = (input.docType || 'Other').trim() || 'Other';
  const body = guideBodyFor(type);
  const days = typeof input.daysLeft === 'number' && Number.isFinite(input.daysLeft) ? Math.round(input.daysLeft) : null;
  let urgency: string;
  if (days === null) urgency = 'Check the expiry date on the document itself so you know how much time you have.';
  else if (days < 0) urgency = 'This document expired ' + Math.abs(days) + (Math.abs(days) === 1 ? ' day' : ' days') + ' ago, so treat the renewal as urgent and check whether a late process or penalty applies.';
  else if (days === 0) urgency = 'This document expires today, so start the renewal right now.';
  else if (days <= 14) urgency = 'Only ' + days + (days === 1 ? ' day is' : ' days are') + ' left, so start the renewal today and choose the fastest option the authority offers.';
  else if (days <= 60) urgency = 'You have ' + days + ' days left, which is a good window: start this week and you should avoid late fees and rush charges.';
  else urgency = 'You have ' + days + ' days left, so there is no rush. A calm start now still beats a last minute scramble.';
  const noticeNote = input.noticeText && input.noticeText.trim().length > 0
    ? ' You pasted a renewal notice: work through the steps below and cross check them against the notice, because the notice from the issuing authority wins if anything differs.'
    : '';
  return {
    summary: 'Renewal guide for your ' + type.toLowerCase() + '. ' + urgency + noticeNote,
    steps: body.steps, documentsNeeded: body.documentsNeeded,
    timeline: body.timeline, feesNote: body.feesNote, source: 'demo',
  };
}
