import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Chip, FadeIn, Field, PrimaryButton, ScreenShell } from '@/components/ui';
import { useApp } from '@/lib/store';
import { palette, shadows, type, useResponsive } from '@/lib/theme';
import { DOC_TYPES, parseDateInput, toDateInput } from '@/lib/types';

export default function AddScreen() {
  const { addDoc } = useApp();
  const router = useRouter();
  const { pad, contentMaxWidth } = useResponsive();
  const [name, setName] = useState('');
  const [docType, setDocType] = useState<string>('Passport');
  const [issuer, setIssuer] = useState('');
  const [issueDate, setIssueDate] = useState('');
  const [expiryDate, setExpiryDate] = useState(() => toDateInput(Date.now() + 365 * 24 * 60 * 60 * 1000));
  const [cost, setCost] = useState('');
  const [notes, setNotes] = useState('');
  const [error, setError] = useState<string | null>(null);

  const submit = () => {
    if (!name.trim()) { setError('Give the document a name, for example Passport or Car registration.'); return; }
    if (!issuer.trim()) { setError('Add the issuer, the office or company that issued it.'); return; }
    const expiry = parseDateInput(expiryDate);
    if (expiry === null) { setError('Expiry date must be a real date written as YYYY-MM-DD.'); return; }
    let issue = '';
    if (issueDate.trim()) {
      const parsed = parseDateInput(issueDate);
      if (parsed === null) { setError('Issue date must be a real date written as YYYY-MM-DD, or left blank.'); return; }
      issue = String(parsed);
    }
    const created = addDoc({ name, type: docType, issuer, issueDate: issue, expiryDate: String(expiry), cost, notes });
    router.push({ pathname: '/detail', params: { id: created.id } } as never);
  };

  return (
    <ScreenShell>
      <SafeAreaView style={styles.safe} edges={['top']}>
        <ScrollView contentContainerStyle={[styles.content, { paddingHorizontal: pad, maxWidth: contentMaxWidth }]}>
          <Text style={styles.kicker}>ADD A DOCUMENT</Text>
          <Text style={styles.title}>Put it on the radar</Text>
          <Text style={styles.body}>Add the document once and RenewRadar counts down to its expiry date every day. Only the name, issuer and expiry date are required.</Text>
          <FadeIn index={0}>
            <View style={styles.card}>
              <Field label="Document name" placeholder="For example, Passport" value={name} onChangeText={setName} autoCapitalize="words" />
              <Text style={styles.fieldLabel}>TYPE</Text>
              <View style={styles.chipRow}>
                {DOC_TYPES.map((t) => (<Chip key={t} label={t} selected={docType === t} onPress={() => setDocType(t)} />))}
              </View>
              <Field label="Issuer" placeholder="Who issued it, for example State motor vehicle office" value={issuer} onChangeText={setIssuer} />
              <Field label="Issue date (YYYY-MM-DD, optional)" placeholder="2023-05-14" value={issueDate} onChangeText={setIssueDate} keyboardType="numbers-and-punctuation" />
              <Field label="Expiry date (YYYY-MM-DD)" placeholder="2027-05-14" value={expiryDate} onChangeText={setExpiryDate} keyboardType="numbers-and-punctuation" />
              <Field label="Renewal cost (optional)" placeholder="For example, 130" value={cost} onChangeText={setCost} keyboardType="decimal-pad" />
              <Field label="Notes (optional)" placeholder="Anything to remember at renewal time" value={notes} onChangeText={setNotes} multiline />
              {error ? <Text style={styles.error}>{error}</Text> : null}
              <PrimaryButton label="Add to the radar" onPress={submit} />
            </View>
          </FadeIn>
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
  fieldLabel: { ...type.label, color: palette.inkSoft, marginBottom: 7 },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', marginBottom: 6 },
  error: { ...type.bodyStrong, color: palette.error, marginBottom: 12 },
});
