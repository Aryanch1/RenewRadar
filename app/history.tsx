import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { GhostButton, HubHeader, ScreenShell } from '@/components/ui';
import { useApp } from '@/lib/store';
import { palette, shadows, type, useResponsive } from '@/lib/theme';
import { timeLabel } from '@/lib/types';

export default function HistoryScreen() {
  const { history, reuseHistory, clearHistory, docs } = useApp();
  const router = useRouter();
  const { pad, contentMaxWidth } = useResponsive();
  const [note, setNote] = useState<string | null>(null);
  const reuse = (entryId: string) => {
    const entry = history.find((h) => h.id === entryId);
    if (!entry) return;
    reuseHistory(entry);
    if (entry.refId && docs.some((d) => d.id === entry.refId)) {
      router.push({ pathname: '/detail', params: { id: entry.refId } } as never);
    } else {
      setNote('Reused: ' + entry.title + '. That document is no longer on the radar, so here is the history entry again.');
    }
  };
  return (
    <ScreenShell>
      <SafeAreaView style={styles.safe} edges={['top']}>
        <ScrollView contentContainerStyle={[styles.content, { paddingHorizontal: pad, maxWidth: contentMaxWidth }]}>
          <HubHeader title="History" />
          <Text style={styles.kicker}>SAVED ACTIONS</Text>
          <Text style={styles.title}>Your radar history</Text>
          <Text style={styles.body}>Documents you added and guides you built, newest first. Tap one to jump back to that document. Your picks start fresh every visit; this history is what carries over.</Text>
          <View style={styles.card}>
            <Text style={styles.cardTitle}>History</Text>
            {history.length === 0 ? (
              <Text style={styles.body}>Nothing logged yet. Add a document or build a renewal guide and it will appear here.</Text>
            ) : history.map((h) => (
              <Pressable key={h.id} style={styles.row} onPress={() => reuse(h.id)}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.rowLabel}>{h.title}</Text>
                  <Text style={styles.rowMeta}>{timeLabel(h.at)}</Text>
                </View>
                <Text style={styles.reuse}>Open</Text>
              </Pressable>
            ))}
            {note ? <Text style={styles.note}>{note}</Text> : null}
            <View style={{ height: 10 }} />
            <GhostButton label="Clear history" onPress={() => { clearHistory(); setNote('History cleared.'); }} />
          </View>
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
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 10, minHeight: 52 },
  rowLabel: { ...type.bodyStrong, color: palette.ink },
  rowMeta: { ...type.caption, color: palette.inkSoft },
  reuse: { ...type.bodyStrong, color: palette.forest },
  note: { ...type.bodyStrong, color: palette.forest, marginTop: 10 },
});
