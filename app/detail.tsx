import { useLocalSearchParams, useRouter } from 'expo-router';
import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { GhostButton, HubHeader, PrimaryButton, ScreenShell } from '@/components/ui';
import { statusColor, statusSoft } from './index';
import { useApp } from '@/lib/store';
import { palette, shadows, type, useResponsive } from '@/lib/theme';
import { dateLabel, daysLabel, daysLeft, expiryMs, statusFor, statusLabel, DISCLAIMER } from '@/lib/types';

export default function DetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { docs, removeDoc } = useApp();
  const router = useRouter();
  const { pad, contentMaxWidth } = useResponsive();
  const doc = docs.find((d) => d.id === id);
  if (!doc) {
    return (
      <ScreenShell>
        <SafeAreaView style={styles.safe} edges={['top']}>
          <ScrollView contentContainerStyle={[styles.content, { paddingHorizontal: pad, maxWidth: contentMaxWidth }]}>
            <HubHeader title="Document" />
            <View style={styles.card}>
              <Text style={styles.cardTitle}>This document is no longer on the radar</Text>
              <Text style={styles.body}>It may have been removed. Head back to your documents and pick another one.</Text>
              <View style={{ height: 12 }} />
              <PrimaryButton label="Back to documents" onPress={() => router.replace('/')} />
            </View>
          </ScrollView>
        </SafeAreaView>
      </ScreenShell>
    );
  }
  const days = daysLeft(expiryMs(doc));
  const status = statusFor(days);
  const issue = doc.issueDate ? Number(doc.issueDate) : null;
  return (
    <ScreenShell>
      <SafeAreaView style={styles.safe} edges={['top']}>
        <ScrollView contentContainerStyle={[styles.content, { paddingHorizontal: pad, maxWidth: contentMaxWidth }]}>
          <HubHeader title="Document detail" />
          <View style={[styles.banner, { backgroundColor: statusSoft(status) }]}>
            <Text style={[styles.bannerStatus, { color: statusColor(status) }]}>{statusLabel(status).toUpperCase()}</Text>
            <Text style={[styles.bannerDays, { color: statusColor(status) }]}>{days < 0 ? Math.abs(days) : days}</Text>
            <Text style={styles.bannerLabel}>{daysLabel(days)} · expires {dateLabel(expiryMs(doc))}</Text>
          </View>
          <View style={styles.card}>
            <Text style={styles.cardTitle}>{doc.name}{doc.isDemo ? '  DEMO' : ''}</Text>
            <Text style={styles.body}>Type: {doc.type}</Text>
            <Text style={styles.body}>Issuer: {doc.issuer}</Text>
            {issue !== null && Number.isFinite(issue) ? <Text style={styles.body}>Issued: {dateLabel(issue)}</Text> : null}
            <Text style={styles.body}>Expires: {dateLabel(expiryMs(doc))}</Text>
            {doc.cost ? <Text style={styles.body}>Renewal cost you noted: {doc.cost}</Text> : null}
            {doc.notes ? <Text style={styles.body}>Notes: {doc.notes}</Text> : null}
          </View>
          <PrimaryButton label="Get the renewal guide" onPress={() => router.push({ pathname: '/guide', params: { id: doc.id } } as never)} />
          <View style={{ height: 10 }} />
          <GhostButton label="Remove this document" onPress={() => { removeDoc(doc.id); router.replace('/'); }} />
          <Text style={styles.finePrint}>{DISCLAIMER}</Text>
        </ScrollView>
      </SafeAreaView>
    </ScreenShell>
  );
}
const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: palette.ground },
  content: { paddingTop: 10, paddingBottom: 28, alignSelf: 'center', width: '100%' },
  banner: { borderRadius: 24, padding: 22, alignItems: 'center', marginBottom: 16 },
  bannerStatus: { ...type.label },
  bannerDays: { fontFamily: 'LibreFranklin_800ExtraBold', fontSize: 84, lineHeight: 90 },
  bannerLabel: { ...type.subtitle, color: palette.ink, textAlign: 'center' },
  card: { backgroundColor: palette.paper, borderRadius: 24, padding: 18, marginBottom: 16, borderWidth: 1, borderColor: palette.line, ...shadows.card },
  cardTitle: { ...type.subtitle, color: palette.ink },
  body: { ...type.body, color: palette.body, marginTop: 6 },
  finePrint: { ...type.caption, color: palette.inkLight, marginTop: 12, lineHeight: 17 },
});
