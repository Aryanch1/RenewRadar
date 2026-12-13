import { useWindowDimensions } from 'react-native';
/**
 * RenewRadar design tokens.
 * Identity: official document desk. Cool paper ground #EEF4FF,
 * cobalt blue #1D4ED8 primary, alert orange #EA580C, ink #16233F.
 * Display face Libre Franklin (700/800) via
 * @expo-google-fonts/libre-franklin. Deliberately unlike FocusGarden
 * (warm paper #FFF8EC, forest green and marigold, Poppins, top
 * segmented control, no bottom bar, circular timer dial, sprout
 * refresh): RenewRadar uses a FLAT labelled bottom tab bar with a
 * cobalt active pill, a horizontal 12 month timeline strip, big
 * days left numbers, file folder shaped document cards, a full
 * screen detail takeover with a coloured status banner, and a
 * radar sweep refresh motif.
 */
export const palette = {
  ground: '#EEF4FF', groundDeep: '#DCE8FB',
  paper: '#FFFFFF', surface: '#FFFFFF', surfaceSoft: '#DCE8FB',
  forest: '#1D4ED8', forestDeep: '#12307A', forestSoft: '#DCE8FB',
  marigold: '#EA580C', marigoldDeep: '#C2410C', marigoldSoft: '#FFEDD5',
  cream: '#EEF4FF', creamSoft: '#DCE8FB',
  ink: '#16233F', inkSoft: '#4A5B7A', inkLight: '#8A9BB8',
  ok: '#15803D', okSoft: '#DCF2E3', warn: '#EA580C', warnSoft: '#FFEDD5',
  error: '#B91C1C', errorSoft: '#FDE3E3', success: '#15803D', successSoft: '#DCF2E3',
  body: '#33415C', muted: '#B9C8E4', line: 'rgba(29, 78, 216, 0.16)',
  glass: 'rgba(255, 255, 255, 0.78)', glassStrong: 'rgba(255, 255, 255, 0.95)',
  sheet: 'rgba(255, 255, 255, 0.98)', aurora: ['#EEF4FF', '#DCE8FB', '#FFEDD5'] as const,
  teal: '#1D4ED8', tealDeep: '#EEF4FF', tealSoft: '#DCE8FB',
  aqua: '#1D4ED8', aquaDeep: '#12307A', aquaSoft: '#DCE8FB',
  mist: '#DCE8FB', mistCard: '#FFFFFF', plum: '#1D4ED8', plumDeep: '#12307A', plumSoft: '#DCE8FB',
  peach: '#EA580C', peachDeep: '#C2410C', peachSoft: '#FFEDD5',
} as const;
export const spacing = { xs: 4, sm: 8, md: 16, lg: 24, xl: 32, xxl: 48 } as const;
export const radii = { sm: 12, md: 18, card: 24, sheet: 36, pill: 999, input: 22 } as const;
export const font = { display: 'LibreFranklin_700Bold', displayHeavy: 'LibreFranklin_800ExtraBold', bold: 'LibreFranklin_700Bold' } as const;
export const type = {
  display: { fontFamily: font.displayHeavy, fontSize: 36, lineHeight: 42, letterSpacing: 0.2 },
  displayWide: { fontFamily: font.displayHeavy, fontSize: 50, lineHeight: 56, letterSpacing: 0.2 },
  title: { fontFamily: font.display, fontSize: 24, lineHeight: 30, letterSpacing: 0.2 },
  subtitle: { fontSize: 17, lineHeight: 24, fontWeight: '700' as const },
  body: { fontSize: 15, lineHeight: 22, fontWeight: '400' as const },
  bodyStrong: { fontSize: 15, lineHeight: 22, fontWeight: '700' as const },
  caption: { fontSize: 12, lineHeight: 16, fontWeight: '600' as const, letterSpacing: 0.6 },
  label: { fontSize: 11, lineHeight: 14, fontWeight: '700' as const, letterSpacing: 1.1 },
} as const;
export const shadows = {
  card: { shadowColor: '#12307A', shadowOffset: { width: 0, height: 10 }, shadowOpacity: 0.14, shadowRadius: 24, elevation: 6 },
  glow: { shadowColor: '#1D4ED8', shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.35, shadowRadius: 18, elevation: 8 },
  float: { shadowColor: '#12307A', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.12, shadowRadius: 12, elevation: 3 },
} as const;
export type Breakpoint = 'compact' | 'medium' | 'wide' | 'desktop';
export interface Responsive { breakpoint: Breakpoint; width: number; contentMaxWidth: number; pad: number; columns: number; twoPane: boolean; display: typeof type.display | typeof type.displayWide; }
export function useResponsive(): Responsive {
  const { width } = useWindowDimensions();
  if (width < 600) return { breakpoint: 'compact', width, contentMaxWidth: width, pad: 18, columns: 1, twoPane: false, display: type.display };
  if (width < 840) return { breakpoint: 'medium', width, contentMaxWidth: 620, pad: 24, columns: 2, twoPane: false, display: type.displayWide };
  if (width < 1280) return { breakpoint: 'wide', width, contentMaxWidth: 980, pad: 30, columns: 2, twoPane: true, display: type.displayWide };
  return { breakpoint: 'desktop', width, contentMaxWidth: 1080, pad: 36, columns: 3, twoPane: true, display: type.displayWide };
}
