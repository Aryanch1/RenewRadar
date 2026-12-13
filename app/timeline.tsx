import { useRouter } from 'expo-router';
import React, { useMemo } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { FadeIn, GhostButton, ScreenShell } from '@/components/ui';
import { useApp } from '@/lib/store';
import { palette, shadows, type, useResponsive } from '@/lib/theme';
import { dateLabel, daysLabel, daysLeft, expiryMs, monthKey, nextMonths, statusFor } from '@/lib/types';
import { statusColor } from './index';

export default function TimelineScreen() {
  const { docs } = useApp();
  const router = useRouter();
  const { pad, contentMaxWidth } = useResponsive();
  const months = useMemo(() => nextMonths(12), []);
  const sorted = useMemo(() => [...docs].sort((a, b) => expiryMs(a) - expiryMs(b)), [docs]);
  const expired = sorted.filter((d) => daysLeft(expiryMs(d)) < 0);
  return (
    <ScreenShell>
      <SafeAreaView style={styles.safe} edges={['top']}>
        <ScrollView contentContainerStyle={[styles.content, { paddingHorizontal: pad, maxWidth: contentMaxWidth }]}>
          <Text style={styles.kicker}>12 MONTH TIMELINE</Text>
          <Text style={styles.title}>The year ahead</Text>
          <Text style={styles.body}>Every expiry on your radar, month by month, so nothing lands on you by surprise.</Text>
          {expired.length > 0 ? (
            <View style={styles.card}>
              <Text style={styles.cardTitle}>Already expired</Text>
              {expired.map((d) => (
                <Pressable key={d.id} onPress={() => router.push({ pathname: '/detail', params: { id: d.id } } as never)} accessibilityRole="button" style={styles.row}>
                  <View style={[styles.dot, { backgroundColor: statusColor('expired') }]} />
                  <View style={{ flex: 1 }}>
                    <Text style={styles.rowLabel}>{d.name}{d.isDemo ? ' DEMO' : ''}</Text>
                    <Text style={styles.rowMeta}>{dateLabel(expiryMs(d))} · {daysLabel(daysLeft(expiryMs(d)))}</Text>
                  </View>
                </Pressable>
              ))}
            </View>
          ) : null}
          {months.map((m, i) => {
            const inMonth = sorted.filter((d) => monthKey(expiryMs(d)) === m.key && daysLeft(expiryMs(d)) >= 0);
            return (
              <FadeIn key={m.key} index={i}>
                <View style={styles.card}>
                  <Text style={styles.cardTitle}>{m.label}</Text>
                  {inMonth.length === 0 ? (
                    <Text style={styles.body}>Nothing expires this month.</Text>
                  ) : inMonth.map((d) => (
                    <Pressable key={d.id} onPress={() => router.push({ pathname: '/detail', params: { id: d.id } } as never)} accessibilityRole="button" style={styles.row}>
                      <View style={[styles.dot, { backgroundColor: statusColor(statusFor(daysLeft(expiryMs(d)))) }]} />
                      <View style={{ flex: 1 }}>
                        <Text style={styles.rowLabel}>{d.name}{d.isDemo ? ' DEMO' : ''}</Text>
                        <Text style={styles.rowMeta}>{d.type} · {dateLabel(expiryMs(d))} · {daysLabel(daysLeft(expiryMs(d)))}</Text>
                      </View>
                    </Pressable>
                  ))}
                </View>
              </FadeIn>
            );
          })}
          {docs.length === 0 ? (
            <View style={styles.card}>
              <Text style={styles.cardTitle}>Nothing on the radar yet</Text>
              <Text style={styles.body}>Add a document and it will appear on this timeline.</Text>
              <View style={{ height: 10 }} />
              <GhostButton label="Add a document" onPress={() => router.push('/add')} />
            </View>
          ) : null}
        </ScrollView>
      </SafeAreaView>
    </ScreenShell>
  );
}
const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: palette.ground },
  content: { paddingTop: 10, paddingBottom: 28, alignSelf: 'center', width: '100%' },
  kicker: { ...type.label, color: palette.marigoldDeep },
  title: { fontFamily: 'LibreFranklin_800ExtraBold', fontSize: 32, lineHeight: 38, color: palette.ink, marginTop: 6 },
  body: { ...type.body, color: palette.body, marginTop: 6 },
  card: { backgroundColor: palette.paper, borderRadius: 24, padding: 18, marginTop: 16, borderWidth: 1, borderColor: palette.line, ...shadows.card },
  cardTitle: { ...type.subtitle, color: palette.ink, marginBottom: 6 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 52 },
  dot: { width: 14, height: 14, borderRadius: 7 },
  rowLabel: { ...type.bodyStrong, color: palette.ink },
  rowMeta: { ...type.caption, color: palette.inkSoft },
});
