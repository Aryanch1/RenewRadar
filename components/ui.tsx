import { BlurView } from 'expo-blur';
import * as Haptics from 'expo-haptics';
import { LinearGradient } from 'expo-linear-gradient';
import { usePathname, useRouter } from 'expo-router';
import React, { useEffect } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View, type TextInputProps, type ViewStyle } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withRepeat, withSpring, withTiming } from 'react-native-reanimated';
import { RadarMark } from '@/lib/icons';
import { palette, radii, shadows, type } from '@/lib/theme';

/** Two-layer frosted glass: outer view carries background + shadow, inner overflow:hidden view clips the BlurView. A bare BlurView paints a hard plate on Android. */
export function GlassCard({ children, style }: { children: React.ReactNode; style?: ViewStyle }) {
  return (
    <View style={[styles.glassOuter, style]}>
      <View style={styles.glassClip}>
        <BlurView intensity={36} tint="light" style={StyleSheet.absoluteFill} />
        <View style={styles.glassInner}>{children}</View>
      </View>
    </View>
  );
}
export function PrimaryButton({ label, onPress, disabled }: { label: string; onPress: () => void; disabled?: boolean }) {
  const scale = useSharedValue(1);
  const animated = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));
  return (
    <Animated.View style={[animated, { opacity: disabled ? 0.55 : 1 }]}>
      <Pressable onPress={() => { void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); onPress(); }}
        onPressIn={() => { scale.value = withSpring(0.95, { damping: 12, stiffness: 300 }); }}
        onPressOut={() => { scale.value = withSpring(1, { damping: 10, stiffness: 260 }); }}
        disabled={disabled} accessibilityRole="button">
        <LinearGradient colors={[palette.forest, palette.forestDeep]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={[styles.primaryButton, shadows.glow]}>
          <Text style={styles.primaryButtonText}>{label}</Text>
        </LinearGradient>
      </Pressable>
    </Animated.View>
  );
}
export function GhostButton({ label, onPress }: { label: string; onPress: () => void }) {
  const scale = useSharedValue(1);
  const animated = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));
  return (
    <Animated.View style={animated}>
      <Pressable onPress={onPress}
        onPressIn={() => { scale.value = withSpring(0.95, { damping: 12, stiffness: 300 }); }}
        onPressOut={() => { scale.value = withSpring(1, { damping: 10, stiffness: 260 }); }}
        accessibilityRole="button" style={styles.ghostButton}>
        <Text style={styles.ghostButtonText}>{label}</Text>
      </Pressable>
    </Animated.View>
  );
}
export function Chip({ label, selected, onPress }: { label: string; selected: boolean; onPress: () => void }) {
  const scale = useSharedValue(1);
  const animated = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));
  return (
    <Animated.View style={animated}>
      <Pressable onPress={() => { scale.value = withSpring(1.12, { damping: 8, stiffness: 400 }, () => { scale.value = withSpring(1, { damping: 10, stiffness: 300 }); }); onPress(); }}
        accessibilityRole="button" style={[styles.chip, selected ? styles.chipSelected : styles.chipPlain]}>
        <Text style={[styles.chipText, selected ? styles.chipTextSelected : styles.chipTextPlain]}>{label}</Text>
      </Pressable>
    </Animated.View>
  );
}
export function Field({ label, ...props }: { label: string } & TextInputProps) {
  return (
    <View style={styles.fieldWrap}>
      <Text style={styles.fieldLabel}>{label}</Text>
      <TextInput placeholderTextColor={palette.inkLight} style={styles.fieldInput} {...props} />
    </View>
  );
}
export function SectionTitle({ children }: { children: string }) {
  return <Text style={styles.sectionTitle}>{children}</Text>;
}
export function Badge({ label, tone = 'demo' }: { label: string; tone?: 'demo' | 'live' }) {
  return <View style={[styles.badge, tone === 'live' ? styles.badgeLive : styles.badgeDemo]}><Text style={styles.badgeText}>{label}</Text></View>;
}
/** Radar sweep refresh motif: the sweep rotates while refreshing; on web a header radar button triggers the same animation. */
export function RadarRefresh({ active, onPress }: { active: boolean; onPress?: () => void }) {
  const spin = useSharedValue(0);
  useEffect(() => {
    if (active) { spin.value = withRepeat(withTiming(1, { duration: 900 }), -1, false); }
    else { spin.value = withSpring(0, { damping: 12, stiffness: 220 }); }
  }, [active, spin]);
  const animated = useAnimatedStyle(() => ({ transform: [{ rotate: String(spin.value * 360) + 'deg' }] }));
  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel="Refresh radar">
      <View style={styles.refreshWrap}>
        <Animated.View style={animated}>
          <RadarMark size={38} fill={active ? 1 : 0.45} />
        </Animated.View>
      </View>
    </Pressable>
  );
}
export const SproutRefresh = RadarRefresh;
export const MoonRefresh = RadarRefresh;
/** Staggered entrance wrapper: children rise and fade in with a spring, delayed by index. */
export function FadeIn({ index = 0, children }: { index?: number; children: React.ReactNode }) {
  const v = useSharedValue(0);
  useEffect(() => { v.value = withSpring(1, { damping: 16, stiffness: 120 }); }, [v]);
  const style = useAnimatedStyle(() => ({ opacity: v.value, transform: [{ translateY: (1 - v.value) * (14 + index * 2) }] }));
  return <Animated.View style={style}>{children}</Animated.View>;
}
export function BouncingDots() {
  const d1 = useSharedValue(0); const d2 = useSharedValue(0); const d3 = useSharedValue(0);
  useEffect(() => {
    d1.value = withRepeat(withTiming(1, { duration: 420 }), -1, true);
    d2.value = withRepeat(withTiming(1, { duration: 420 }), -1, true);
    d3.value = withRepeat(withTiming(1, { duration: 420 }), -1, true);
  }, [d1, d2, d3]);
  const s1 = useAnimatedStyle(() => ({ transform: [{ translateY: -4 * d1.value }] }));
  const s2 = useAnimatedStyle(() => ({ transform: [{ translateY: -4 * d2.value }] }));
  const s3 = useAnimatedStyle(() => ({ transform: [{ translateY: -4 * d3.value }] }));
  return (
    <View style={{ flexDirection: 'row', gap: 6, justifyContent: 'center', paddingVertical: 14 }} accessibilityLabel="Working">
      {[s1, s2, s3].map((s, i) => (<Animated.View key={i} style={[s, { width: 9, height: 9, borderRadius: 5, backgroundColor: palette.forest }]} />))}
    </View>
  );
}
/** Simple inner-screen header with a back button and title. */
export function HubHeader({ title }: { title: string; current?: string }) {
  const router = useRouter();
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 16 }}>
      <Pressable onPress={() => router.back()} accessibilityRole="button" style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: palette.surface, alignItems: 'center', justifyContent: 'center' }}>
        <Text style={{ fontSize: 18, color: palette.forest, fontWeight: '800' }}>{'<'}</Text>
      </Pressable>
      <Text style={{ ...type.title, color: palette.ink }}>{title}</Text>
    </View>
  );
}
/** Flat labelled bottom tab bar: Documents | Add | Timeline | Settings, cobalt active pill. Deliberately unlike FocusGarden's top segmented control. */
const TABS = [
  { label: 'Documents', path: '/' },
  { label: 'Add', path: '/add' },
  { label: 'Timeline', path: '/timeline' },
  { label: 'Settings', path: '/settings' },
] as const;
export function BottomNav() {
  const router = useRouter(); const pathname = usePathname();
  if (pathname === '/welcome') return null;
  return (
    <View style={styles.bottomBar}>
      {TABS.map((t) => {
        const activeTab = pathname === t.path;
        return (
          <Pressable key={t.path} onPress={() => { void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); router.push(t.path as never); }} accessibilityRole="button"
            style={[styles.tab, activeTab && styles.tabActive]}>
            <Text style={[styles.tabText, activeTab && styles.tabTextActive]}>{t.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}
export function TopNav() { return null; }
export function TabBar() { return <BottomNav />; }
export function DemoBadge() { return <Badge label="DEMO" tone="demo" />; }
export function LiveBadge() { return <Badge label="LIVE AI" tone="live" />; }
/** Shell: cool paper ground, screen content above a flat labelled bottom tab bar. */
export function ScreenShell({ children }: { children: React.ReactNode }) {
  return <View style={{ flex: 1, backgroundColor: palette.ground }}><View style={{ flex: 1 }}>{children}</View><BottomNav /></View>;
}
const styles = StyleSheet.create({
  glassOuter: { borderRadius: radii.card, backgroundColor: palette.glass, ...shadows.card },
  glassClip: { borderRadius: radii.card, overflow: 'hidden', borderWidth: 1, borderColor: 'rgba(29,78,216,0.16)' },
  glassInner: { padding: 18 },
  primaryButton: { borderRadius: radii.pill, paddingVertical: 15, paddingHorizontal: 26, alignItems: 'center' },
  primaryButtonText: { color: '#FFFFFF', fontSize: 16, fontWeight: '800', letterSpacing: 0.3 },
  ghostButton: { borderRadius: radii.pill, paddingVertical: 13, paddingHorizontal: 22, alignItems: 'center', backgroundColor: palette.surface },
  ghostButtonText: { color: palette.forestDeep, fontSize: 15, fontWeight: '700' },
  chip: { borderRadius: radii.pill, paddingVertical: 9, paddingHorizontal: 16, marginRight: 8, marginBottom: 8 },
  chipSelected: { backgroundColor: palette.forest },
  chipPlain: { backgroundColor: palette.surface, borderWidth: 1, borderColor: palette.line },
  chipText: { fontSize: 13, fontWeight: '700' },
  chipTextSelected: { color: '#FFFFFF' },
  chipTextPlain: { color: palette.inkSoft },
  fieldWrap: { marginBottom: 14 },
  fieldLabel: { ...type.label, color: palette.inkSoft, marginBottom: 7, textTransform: 'uppercase' },
  fieldInput: { backgroundColor: palette.surface, borderWidth: 1, borderColor: palette.line, borderRadius: radii.input, paddingHorizontal: 16, paddingVertical: 13, fontSize: 15, color: palette.ink },
  sectionTitle: { ...type.subtitle, color: palette.ink, marginTop: 22, marginBottom: 10 },
  badge: { alignSelf: 'flex-start', borderRadius: radii.pill, paddingVertical: 4, paddingHorizontal: 10 },
  badgeDemo: { backgroundColor: palette.warnSoft },
  badgeLive: { backgroundColor: palette.okSoft },
  badgeText: { fontSize: 11, fontWeight: '800', color: palette.forestDeep, letterSpacing: 0.6 },
  refreshWrap: { width: 48, height: 48, borderRadius: 24, backgroundColor: palette.surface, alignItems: 'center', justifyContent: 'center' },
  bottomBar: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 10, paddingTop: 8, paddingBottom: 10, backgroundColor: palette.paper, borderTopWidth: 1, borderTopColor: palette.line },
  tab: { flex: 1, alignItems: 'center', justifyContent: 'center', minHeight: 44, borderRadius: radii.pill },
  tabActive: { backgroundColor: palette.forest },
  tabText: { fontSize: 13, fontWeight: '700', color: palette.inkSoft },
  tabTextActive: { color: '#FFFFFF' },
});
