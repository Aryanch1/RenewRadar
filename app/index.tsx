import { useRouter } from 'expo-router';
import React, { useMemo, useState } from 'react';
import { Pressable, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';
import { FadeIn, GhostButton, PrimaryButton, RadarRefresh, ScreenShell } from '@/components/ui';
import { RadarMark } from '@/lib/icons';
import { useApp } from '@/lib/store';
import { palette, shadows, type, useResponsive } from '@/lib/theme';
import { dateLabel, daysLabel, daysLeft, expiryMs, monthKey, nextMonths, statusFor, statusLabel, DISCLAIMER, type DocStatus, type RenewDoc } from '@/lib/types';

export function statusColor(status: DocStatus): string {
  if (status === 'expired') return palette.error;
  if (status === 'urgent') return palette.marigoldDeep;
  if (status === 'soon') return palette.marigold;
  return palette.ok;
}
export function statusSoft(status: DocStatus): string {
  if (status === 'expired') return palette.errorSoft;
  if (status === 'urgent' || status === 'soon') return palette.warnSoft;
  return palette.okSoft;
}

export function DocCard({ doc, index, highlighted, wide }: { doc: RenewDoc; index: number; highlighted?: boolean; wide?: boolean }) {
  const router = useRouter();
  const days = daysLeft(expiryMs(doc));
  const status = statusFor(days);
  return (
    <FadeIn index={index}>
      <Pressable onPress={() => { void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); router.push({ pathname: '/detail', params: { id: doc.id } } as never); }} accessibilityRole="button" accessibilityLabel={doc.name + ', ' + daysLabel(days)}
        style={[styles.folderWrap, wide && styles.folderWide]}>
        <View style={[styles.folderTab, { backgroundColor: statusSoft(status) }]} />
        <View style={[styles.card, highlighted && styles.cardHighlighted]}>
          <View style={styles.cardHead}>
            <View style={{ flex: 1 }}>
              <Text style={styles.cardTitle}>{doc.name}{doc.isDemo ? '  DEMO' : ''}</Text>
              <Text style={styles.cardMeta}>{doc.type} · {doc.issuer}</Text>
            </View>
            <View style={[styles.statusPill, { backgroundColor: statusSoft(status) }]}>
              <Text style={[styles.statusText, { color: statusColor(status) }]}>{statusLabel(status)}</Text>
            </View>
          </View>
          <View style={styles.daysRow}>
            <Text style={[styles.daysNum, { color: statusColor(status) }]}>{days < 0 ? Math.abs(days) : days}</Text>
            <View>
              <Text style={styles.daysUnit}>{days < 0 ? 'days ago' : days === 1 ? 'day left' : 'days left'}</Text>
              <Text style={styles.cardMeta}>Expires {dateLabel(expiryMs(doc))}</Text>
            </View>
          </View>
        </View>
      </Pressable>
    </FadeIn>
  );
}

export default function DocumentsScreen() {
  const { docs, focusDocId } = useApp();
  const router = useRouter();
  const { pad, contentMaxWidth, twoPane, columns } = useResponsive();
  const [refreshing, setRefreshing] = useState(false);
  const onRefresh = () => { setRefreshing(true); setTimeout(() => setRefreshing(false), 900); };
  const sorted = useMemo(() => [...docs].sort((a, b) => expiryMs(a) - expiryMs(b)), [docs]);
  const months = useMemo(() => nextMonths(12), []);
  const counts = useMemo(() => {
    const urgent = sorted.filter((d) => statusFor(daysLeft(expiryMs(d))) === 'urgent' || statusFor(daysLeft(expiryMs(d))) === 'expired').length;
    const soon = sorted.filter((d) => statusFor(daysLeft(expiryMs(d))) === 'soon').length;
    const safe = sorted.filter((d) => statusFor(daysLeft(expiryMs(d))) === 'safe').length;
    return { urgent, soon, safe };
  }, [sorted]);
  const list = (
    <View style={twoPane || columns > 1 ? styles.grid : undefined}>
      {sorted.map((d, i) => (<DocCard key={d.id} doc={d} index={i} highlighted={focusDocId === d.id} wide={columns > 1} />))}
    </View>
  );
  return (
    <ScreenShell>
      <SafeAreaView style={styles.safe} edges={['top']}>
        <ScrollView refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={palette.forest} />}
          contentContainerStyle={[styles.content, { paddingHorizontal: pad, maxWidth: contentMaxWidth }]}>
          <FadeIn index={0}>
            <View style={styles.heroRow}>
              <View style={{ flex: 1 }}>
                <Text style={styles.kicker}>RENEWRADAR</Text>
                <Text style={styles.display}>Never get caught expired.</Text>
                <Text style={styles.body}>Every document, licence and policy on one radar, with the days left in big plain numbers.</Text>
              </View>
              <RadarRefresh active={refreshing} onPress={onRefresh} />
            </View>
          </FadeIn>
          <FadeIn index={1}>
            <Text style={styles.sectionLabel}>NEXT 12 MONTHS</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.strip}>
              {months.map((m) => {
                const inMonth = sorted.filter((d) => monthKey(expiryMs(d)) === m.key);
                const worst = inMonth.length ? statusFor(daysLeft(expiryMs(inMonth[0]))) : null;
                return (
                  <Pressable key={m.key} onPress={() => router.push('/timeline')} accessibilityRole="button" style={[styles.monthCell, worst && { borderColor: statusColor(worst), borderWidth: 2 }]}>
                    <Text style={styles.monthLabel}>{m.label}</Text>
                    <Text style={styles.monthCount}>{inMonth.length}</Text>
                    <Text style={styles.monthMeta}>{inMonth.length === 1 ? 'expiry' : 'expiries'}</Text>
                  </Pressable>
                );
              })}
            </ScrollView>
          </FadeIn>
          <FadeIn index={2}>
            <View style={styles.statRow}>
              <View style={[styles.stat, { backgroundColor: palette.errorSoft }]}><Text style={[styles.statNum, { color: palette.error }]}>{counts.urgent}</Text><Text style={styles.statLabel}>urgent or expired</Text></View>
              <View style={[styles.stat, { backgroundColor: palette.warnSoft }]}><Text style={[styles.statNum, { color: palette.marigoldDeep }]}>{counts.soon}</Text><Text style={styles.statLabel}>renew soon</Text></View>
              <View style={[styles.stat, { backgroundColor: palette.okSoft }]}><Text style={[styles.statNum, { color: palette.ok }]}>{counts.safe}</Text><Text style={styles.statLabel}>safe</Text></View>
            </View>
          </FadeIn>
          <View style={styles.listHead}>
            <Text style={styles.sectionLabel}>YOUR DOCUMENTS</Text>
            <RadarMark size={26} fill={0.5} />
          </View>
          {sorted.length === 0 ? (
            <View style={styles.card}>
              <Text style={styles.cardTitle}>Nothing on the radar yet</Text>
              <Text style={styles.body}>Add your first document and RenewRadar will count down to its expiry date for you.</Text>
              <View style={{ height: 12 }} />
              <PrimaryButton label="Add a document" onPress={() => router.push('/add')} />
            </View>
          ) : list}
          <View style={{ height: 10 }} />
          <GhostButton label="Open the renewal guide" onPress={() => router.push('/guide')} />
          <Text style={styles.finePrint}>{DISCLAIMER}</Text>
        </ScrollView>
      </SafeAreaView>
    </ScreenShell>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: palette.ground },
  content: { paddingTop: 8, paddingBottom: 28, alignSelf: 'center', width: '100%' },
  heroRow: { flexDirection: 'row', alignItems: 'center', gap: 14, marginBottom: 14 },
  kicker: { ...type.label, color: palette.marigoldDeep },
  display: { fontFamily: 'LibreFranklin_800ExtraBold', fontSize: 36, lineHeight: 42, color: palette.ink, marginTop: 4 },
  body: { ...type.body, color: palette.body, marginTop: 6 },
  finePrint: { ...type.caption, color: palette.inkLight, marginTop: 12, lineHeight: 17 },
  sectionLabel: { ...type.label, color: palette.inkSoft, marginBottom: 8 },
  strip: { gap: 10, paddingBottom: 6 },
  monthCell: { width: 92, backgroundColor: palette.paper, borderRadius: 20, padding: 12, borderWidth: 1, borderColor: palette.line, alignItems: 'center' },
  monthLabel: { ...type.caption, color: palette.inkSoft, textAlign: 'center' },
  monthCount: { fontFamily: 'LibreFranklin_800ExtraBold', fontSize: 26, lineHeight: 30, color: palette.forestDeep },
  monthMeta: { ...type.caption, color: palette.inkLight },
  statRow: { flexDirection: 'row', gap: 10, marginTop: 10 },
  stat: { flex: 1, borderRadius: 20, padding: 12, alignItems: 'center' },
  statNum: { fontFamily: 'LibreFranklin_800ExtraBold', fontSize: 26, lineHeight: 30 },
  statLabel: { ...type.caption, color: palette.inkSoft, textAlign: 'center' },
  listHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 18 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  folderWrap: { marginTop: 10 },
  folderWide: { width: '47%', flexGrow: 1 },
  folderTab: { width: 96, height: 14, borderTopLeftRadius: 12, borderTopRightRadius: 12, marginLeft: 14 },
  card: { backgroundColor: palette.paper, borderRadius: 24, padding: 18, borderWidth: 1, borderColor: palette.line, ...shadows.card },
  cardHighlighted: { borderColor: palette.forest, borderWidth: 2 },
  cardHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', gap: 10 },
  cardTitle: { ...type.subtitle, color: palette.ink },
  cardMeta: { ...type.caption, color: palette.inkSoft, marginTop: 2 },
  statusPill: { borderRadius: 999, paddingVertical: 5, paddingHorizontal: 11 },
  statusText: { fontSize: 12, fontWeight: '800' },
  daysRow: { flexDirection: 'row', alignItems: 'center', gap: 12, marginTop: 10 },
  daysNum: { fontFamily: 'LibreFranklin_800ExtraBold', fontSize: 52, lineHeight: 56 },
  daysUnit: { ...type.subtitle, color: palette.ink },
});
