import type { RenewDoc } from './types';
/** Seeded demo documents, clearly labelled DEMO in the app and clearable in Settings.
 * Expiry offsets from today: passport 214 days, driving licence 38 (Renew soon),
 * car registration 9 (Urgent), home insurance expired 4 days ago, gym membership
 * 96 days, professional licence 320 days. Dates are stored as epoch ms strings. */
export function seedDocs(now = Date.now()): RenewDoc[] {
  const day = 24 * 60 * 60 * 1000;
  const at = (days: number) => String(now + days * day);
  const issued = (daysAgo: number) => String(now - daysAgo * day);
  return [
    { id: 'demo-d1', name: 'Passport', type: 'Passport', issuer: 'US Department of State', issueDate: issued(3400), expiryDate: at(214), cost: '130', notes: 'Renew early if you plan international travel.', isDemo: true },
    { id: 'demo-d2', name: 'Driving licence', type: 'Driving licence', issuer: 'State motor vehicle office', issueDate: issued(1430), expiryDate: at(38), cost: '35', notes: 'Check whether a vision test is required.', isDemo: true },
    { id: 'demo-d3', name: 'Car registration', type: 'Car registration', issuer: 'State motor vehicle office', issueDate: issued(356), expiryDate: at(9), cost: '60', notes: 'Emissions check may be required first.', isDemo: true },
    { id: 'demo-d4', name: 'Home insurance', type: 'Insurance', issuer: 'Home insurer', issueDate: issued(369), expiryDate: at(-4), cost: '840', notes: 'Policy lapsed 4 days ago in this demo data.', isDemo: true },
    { id: 'demo-d5', name: 'Gym membership', type: 'Membership', issuer: 'Local gym', issueDate: issued(269), expiryDate: at(96), cost: '45', notes: 'Monthly plan, renews at the front desk or online.', isDemo: true },
    { id: 'demo-d6', name: 'Professional licence', type: 'Professional licence', issuer: 'State licensing board', issueDate: issued(700), expiryDate: at(320), cost: '120', notes: 'Continuing education credits may be required.', isDemo: true },
  ];
}
