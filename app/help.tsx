import { useRouter } from 'expo-router';
import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { GhostButton, GlassCard, HubHeader, ScreenShell } from '@/components/ui';
import { palette, type, useResponsive } from '@/lib/theme';
import { DEMO_NOTE, DISCLAIMER } from '@/lib/types';

const QA = [
  { q: 'How does RenewRadar work?', a: 'Add a document with its expiry date on the Add tab. The Documents tab counts down the days left in big numbers, the Timeline tab lays every expiry across the next 12 months, and each document detail screen shows its status: Safe, Renew soon, Urgent or Expired.' },
  { q: 'What do the statuses mean?', a: 'Safe means more than 60 days left. Renew soon means 15 to 60 days left. Urgent means 14 days or fewer. Expired means the date has passed. The same colours appear on the timeline strip and the status banner.' },
  { q: 'How does the renewal guide work?', a: 'Pick one of your documents, or just a document type, and paste a renewal notice if you have one. The guide gives plain steps, the documents typically needed, a typical timeline and a fees note for that type of document.' },
  { q: 'What do DEMO and LIVE AI mean?', a: DEMO_NOTE + ' Guides are labelled DEMO when they come from the on-device demo guide, and LIVE AI when the hosted service answers.' },
  { q: 'Is this official advice?', a: DISCLAIMER },
  { q: 'Who can see my documents?', a: 'Your documents stay on your device in this build. When accounts are set up, your data lives under your own account only, and nobody else can read it.' },
  { q: 'Do my choices carry over between visits?', a: 'Your guide picks start fresh every visit. Your history of added documents and guides is saved and shown in History and Settings, where you can reuse a past entry or clear the history at any time.' },
];
export default function HelpScreen() {
  const router = useRouter();
  const { pad, contentMaxWidth } = useResponsive();
  return (<ScreenShell><SafeAreaView style={styles.safe} edges={['top']}><ScrollView contentContainerStyle={[styles.content, { paddingHorizontal: pad, maxWidth: contentMaxWidth }]}><HubHeader title="Help" /><Text style={styles.body}>{DISCLAIMER}</Text><View style={{ height: 12 }} />{QA.map((item) => (<View key={item.q} style={{ marginBottom: 12 }}><GlassCard><Text style={type.subtitle}>{item.q}</Text><Text style={styles.body}>{item.a}</Text></GlassCard></View>))}<GhostButton label="Back to Settings" onPress={() => router.replace('/settings')} /></ScrollView></SafeAreaView></ScreenShell>);
}
const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: palette.ground },
  content: { paddingTop: 10, paddingBottom: 32, alignSelf: 'center', width: '100%' },
  body: { ...type.body, color: palette.body, marginTop: 6 },
});
