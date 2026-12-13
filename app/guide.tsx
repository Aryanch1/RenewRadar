import { useLocalSearchParams } from 'expo-router';
import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Badge, BouncingDots, Chip, FadeIn, HubHeader, PrimaryButton, ScreenShell } from '@/components/ui';
import { fetchGuide } from '@/lib/ai';
import { buildDemoGuide } from '@/lib/demoGuide';
import { useApp } from '@/lib/store';
import { palette, shadows, type, useResponsive } from '@/lib/theme';
import { daysLeft, expiryMs, DISCLAIMER, DOC_TYPES, type GuideResult } from '@/lib/types';

export default function GuideScreen() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const { docs, recordHistory } = useApp();
  const { pad, contentMaxWidth } = useResponsive();
  const [docId, setDocId] = useState<string | null>(id ?? null);
  const [typeOverride, setTypeOverride] = useState<string | null>(null);
  const selectedDoc = docs.find((d) => d.id === docId) ?? null;
  const docType: string = typeOverride ?? (selectedDoc ? selectedDoc.type : 'Passport');
  const [notice, setNotice] = useState('');
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<GuideResult | null>(null);

  const pickDoc = (docIdValue: string | null, typeValue: string) => { setDocId(docIdValue); setTypeOverride(typeValue); setResult(null); };

  const generate = async () => {
    const doc = docs.find((d) => d.id === docId) ?? null;
    const input = { docType, docName: doc ? doc.name : '', noticeText: notice, daysLeft: doc ? daysLeft(expiryMs(doc)) : undefined };
    setBusy(true);
    try {
      const guide = await fetchGuide(input);
      setResult(guide);
      recordHistory('Renewal guide for ' + (doc ? doc.name : docType), doc ? doc.id : null, doc ? doc.name : docType);
    } catch {
      setResult(buildDemoGuide(input));
    } finally { setBusy(false); }
  };

  return (
    <ScreenShell>
      <SafeAreaView style={styles.safe} edges={['top']}>
        <ScrollView contentContainerStyle={[styles.content, { paddingHorizontal: pad, maxWidth: contentMaxWidth }]}>
          <HubHeader title="Renewal guide" />
          <Text style={styles.kicker}>PLAIN LANGUAGE GUIDE</Text>
          <Text style={styles.title}>How to renew, step by step</Text>
          <Text style={styles.body}>Pick one of your documents, or just a document type, and paste a renewal notice if you have one. The guide gives plain steps, the documents typically needed, a typical timeline and a fees note.</Text>
          <FadeIn index={0}>
            <View style={styles.card}>
              <Text style={styles.cardTitle}>Your documents</Text>
              <View style={styles.chipRow}>
                <Chip label="Type only" selected={docId === null} onPress={() => pickDoc(null, docType)} />
                {docs.map((d) => (<Chip key={d.id} label={d.name} selected={docId === d.id} onPress={() => pickDoc(d.id, d.type)} />))}
              </View>
              <Text style={styles.cardTitle}>Document type</Text>
              <View style={styles.chipRow}>
                {DOC_TYPES.map((t) => (<Chip key={t} label={t} selected={docType === t} onPress={() => { setTypeOverride(t); setResult(null); }} />))}
              </View>
              <Text style={styles.fieldLabel}>RENEWAL NOTICE (OPTIONAL, PASTE THE TEXT)</Text>
              <TextInput value={notice} onChangeText={setNotice} multiline placeholder="Paste the text of a renewal letter or notice here" placeholderTextColor={palette.inkLight} style={styles.noticeInput} accessibilityLabel="Renewal notice text" />
              {busy ? <BouncingDots /> : <PrimaryButton label="Build my renewal guide" onPress={() => { void generate(); }} />}
            </View>
          </FadeIn>
          {result ? (
            <FadeIn index={1}>
              <View style={styles.card}>
                <View style={styles.resultHead}>
                  <Text style={styles.cardTitle}>Your guide</Text>
                  <Badge label={result.source === 'live' ? 'LIVE AI' : 'DEMO'} tone={result.source === 'live' ? 'live' : 'demo'} />
                </View>
                <Text style={styles.body}>{result.summary}</Text>
                <Text style={styles.subhead}>Steps</Text>
                {result.steps.map((s, i) => (<Text key={i} style={styles.body}>{i + 1}. {s}</Text>))}
                <Text style={styles.subhead}>Documents typically needed</Text>
                {result.documentsNeeded.map((s, i) => (<Text key={i} style={styles.body}>• {s}</Text>))}
                <Text style={styles.subhead}>Typical timeline</Text>
                <Text style={styles.body}>{result.timeline}</Text>
                <Text style={styles.subhead}>Fees note</Text>
                <Text style={styles.body}>{result.feesNote}</Text>
              </View>
            </FadeIn>
          ) : null}
          <Text style={styles.finePrint}>{DISCLAIMER}</Text>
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
  finePrint: { ...type.caption, color: palette.inkLight, marginTop: 12, lineHeight: 17 },
  card: { backgroundColor: palette.paper, borderRadius: 24, padding: 18, marginTop: 16, borderWidth: 1, borderColor: palette.line, ...shadows.card },
  cardTitle: { ...type.subtitle, color: palette.ink, marginBottom: 8 },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', marginBottom: 8 },
  fieldLabel: { ...type.label, color: palette.inkSoft, marginBottom: 7, marginTop: 8 },
  noticeInput: { backgroundColor: palette.surface, borderWidth: 1, borderColor: palette.line, borderRadius: 22, paddingHorizontal: 16, paddingVertical: 13, fontSize: 15, color: palette.ink, minHeight: 96, textAlignVertical: 'top', marginBottom: 14 },
  resultHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  subhead: { ...type.subtitle, color: palette.ink, marginTop: 16 },
});
