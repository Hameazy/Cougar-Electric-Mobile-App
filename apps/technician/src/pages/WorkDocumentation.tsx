// CE-46: Estimate and work documentation forms for the technician on site.
// Four steps that follow the client's "On Site" design: estimate, materials
// and labor, before/after photos, and customer sign-off. Drafts save on the
// phone automatically. Sending them to dispatch is planned for CSC 191,
// because the Firestore rules don't let technicians write job records yet.
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View, type ScrollViewInstance } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import EstimateStep from '../components/workDocs/EstimateStep';
import PhotosStep from '../components/workDocs/PhotosStep';
import SignOffStep from '../components/workDocs/SignOffStep';
import { Button, C } from '../components/workDocs/ui';
import WorkStep from '../components/workDocs/WorkStep';
import { useAssignedServiceRequests } from '../serviceRequests/useAssignedServiceRequests';
import { DEMO_WORK_DOC_JOB, type WorkDocJob } from '../workDocs/demoJob';
import { useWorkDocDraft } from '../workDocs/useWorkDocDraft';
import {
  estimateTotals,
  formatDuration,
  formatMoney,
  laborMinutesAt,
  missingByStep,
} from '../workDocs/workDocMath';
import { WORK_DOC_STEPS, type WorkDocStep } from '../workDocs/workDocTypes';

type Params = {
  requestId?: string | string[];
  demo?: string | string[];
  section?: string | string[];
};

const first = (value?: string | string[]) => (Array.isArray(value) ? value[0] : value);

function isStep(value: string | undefined): value is WorkDocStep {
  return WORK_DOC_STEPS.some((step) => step.id === value);
}

function goBack() {
  if (router.canGoBack()) router.back();
  else router.replace('/');
}

// Re-renders every second while the labor timer runs, so the time stays live
function useNow(running: boolean) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    if (!running) return;
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, [running]);
  return now;
}

export default function WorkDocumentation() {
  const params = useLocalSearchParams<Params>();
  const demoMode = __DEV__ && first(params.demo) === '1';
  const requestId = first(params.requestId);
  const section = first(params.section);
  const assignments = useAssignedServiceRequests(requestId, !demoMode);

  let job: WorkDocJob | null = null;
  let state: 'loading' | 'signed-out' | 'error' | 'choose' | 'none' | 'ready' = 'ready';

  if (demoMode) {
    job = DEMO_WORK_DOC_JOB;
  } else if (assignments.loading) {
    state = 'loading';
  } else if (!assignments.authenticated) {
    state = 'signed-out';
  } else if (assignments.errorMessage) {
    state = 'error';
  } else {
    const match = requestId
      ? assignments.requests.find((request) => request.id === requestId)
      : assignments.requests.length === 1 ? assignments.requests[0] : undefined;
    if (match) {
      job = {
        id: match.id,
        customerName: '',
        issue: 'Assigned service request',
        address: `${match.address}, ${match.city}, ${match.state} ${match.zip}`,
      };
    } else if (requestId) {
      // the job may have moved past "en-route"; keep the forms usable for it
      job = { id: requestId, customerName: '', issue: 'Assigned service request', address: '' };
    } else {
      state = assignments.requests.length > 1 ? 'choose' : 'none';
    }
  }

  if (job) {
    return (
      <WorkDocForms
        key={job.id}
        job={job}
        demoMode={demoMode}
        initialStep={isStep(section) ? section : 'estimate'}
      />
    );
  }

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.content}>
        <Header />
        <View style={styles.messageCard}>
          {state === 'loading' && <Text style={styles.messageText}>Loading your assigned job…</Text>}
          {state === 'signed-out' && <Text style={styles.messageText}>Sign in to the technician app to document a job.</Text>}
          {state === 'error' && <Text accessibilityRole="alert" style={styles.messageText}>{assignments.errorMessage}</Text>}
          {state === 'none' && (
            <Text style={styles.messageText}>
              You don’t have an assigned job right now. These forms open from the job you’re working on.
            </Text>
          )}
          {state === 'choose' && (
            <View style={{ gap: 10 }}>
              <Text style={styles.messageText}>You have more than one job. Which one are you documenting?</Text>
              {assignments.requests.map((request) => (
                <Button
                  key={request.id}
                  kind="ghost"
                  label={`${request.address}, ${request.city}`}
                  onPress={() => router.setParams({ requestId: request.id })}
                />
              ))}
            </View>
          )}
        </View>
        <Button kind="ghost" label="BACK TO HOME" onPress={() => router.replace('/')} />
      </ScrollView>
    </SafeAreaView>
  );
}

function Header() {
  return (
    <View style={{ gap: 8 }}>
      <Pressable accessibilityRole="button" accessibilityLabel="Go back" onPress={goBack} style={styles.back}>
        <Text style={styles.backText}>‹ Back</Text>
      </Pressable>
      <Text style={styles.brand}>ON-SITE JOB TOOLS</Text>
      <Text accessibilityRole="header" style={styles.title}>Estimate & Work Docs</Text>
    </View>
  );
}

function WorkDocForms({
  job,
  demoMode,
  initialStep,
}: {
  job: WorkDocJob;
  demoMode: boolean;
  initialStep: WorkDocStep;
}) {
  const { draft, ready, update, clearDraft, saveState, savedAt } = useWorkDocDraft(job.id);
  const [step, setStep] = useState<WorkDocStep>(initialStep);
  const [signing, setSigning] = useState(false);
  const [confirmClear, setConfirmClear] = useState(false);
  const scrollRef = useRef<ScrollViewInstance>(null);
  const now = useNow(!!draft.timerStartedAt);

  const missing = missingByStep(draft, new Date(now));
  const doneCount = WORK_DOC_STEPS.filter((item) => missing[item.id].length === 0).length;
  const allDone = doneCount === WORK_DOC_STEPS.length;
  const stepIndex = WORK_DOC_STEPS.findIndex((item) => item.id === step);
  const totals = estimateTotals(draft);

  const goTo = (next: WorkDocStep) => {
    setStep(next);
    scrollRef.current?.scrollTo({ y: 0, animated: true });
  };

  const saveText = saveState === 'saving'
    ? 'Saving…'
    : saveState === 'error'
      ? 'Could not save on this device. Keep this screen open.'
      : savedAt
        ? `Saved on this device · ${savedAt.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}`
        : draft.updatedAt ? 'Saved on this device' : 'Changes save automatically';

  if (!ready) {
    return (
      <SafeAreaView style={styles.safe}>
        <View style={styles.content}>
          <Header />
          <Text style={styles.messageText}>Opening your saved forms…</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (draft.completedAt) {
    return (
      <SafeAreaView style={styles.safe}>
        <ScrollView contentContainerStyle={styles.content}>
          <Header />
          <View style={styles.doneCard}>
            <View style={styles.doneIcon}><Text style={styles.doneCheck}>✓</Text></View>
            <Text style={styles.doneTitle}>Job documented</Text>
            <Text style={styles.doneText}>
              {formatMoney(totals.total)} · {formatDuration(draft.laborMinutes)} labor · signed by {draft.customerName}
            </Text>
            <Text style={styles.doneNote}>Saved on this device. Sending it to dispatch and the customer’s receipt comes in CSC 191.</Text>
          </View>
          <Button label="BACK TO HOME" onPress={() => router.replace('/')} />
          <Button
            kind="ghost"
            label="REOPEN TO MAKE CHANGES"
            onPress={() => update((current) => ({ ...current, completedAt: undefined }))}
          />
        </ScrollView>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView ref={scrollRef} scrollEnabled={!signing} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <Header />

        {demoMode && (
          <View accessibilityRole="alert" style={styles.demoBanner}>
            <Text style={styles.demoTitle}>DEMO DATA</Text>
            <Text style={styles.demoText}>Local preview only. Nothing here is sent to Firebase.</Text>
          </View>
        )}

        <View style={styles.jobCard}>
          {!!job.customerName && <Text style={styles.jobCustomer}>{job.customerName}</Text>}
          <Text style={styles.jobIssue}>{job.issue}</Text>
          {!!job.address && <Text style={styles.jobAddress}>⌖ {job.address}</Text>}
          <Text accessibilityLiveRegion="polite" style={[styles.saved, saveState === 'error' && { color: C.red }]}>
            {saveText}
          </Text>
        </View>

        <View style={{ gap: 10 }}>
          <View style={styles.progressRow}>
            <Text style={styles.progressText}>{doneCount} of {WORK_DOC_STEPS.length} steps done</Text>
            {draft.timerStartedAt && (
              <Text style={styles.timerPill}>● {formatDuration(laborMinutesAt(draft, new Date(now)))}</Text>
            )}
          </View>
          <View style={styles.progressTrack}>
            <View style={[styles.progressFill, { width: `${(doneCount / WORK_DOC_STEPS.length) * 100}%` }]} />
          </View>
          <View accessibilityRole="tablist" style={styles.tabs}>
            {WORK_DOC_STEPS.map((item, index) => {
              const active = item.id === step;
              const done = missing[item.id].length === 0;
              return (
                <Pressable
                  key={item.id}
                  accessibilityRole="tab"
                  accessibilityState={{ selected: active }}
                  accessibilityLabel={`${item.title}${done ? ', done' : ''}`}
                  onPress={() => goTo(item.id)}
                  style={[styles.tab, active && styles.tabActive]}
                >
                  <View style={[styles.tabDot, done && styles.tabDotDone, active && !done && styles.tabDotActive]}>
                    <Text style={[styles.tabDotText, (done || active) && { color: C.bg }]}>{done ? '✓' : index + 1}</Text>
                  </View>
                  <Text numberOfLines={1} style={[styles.tabText, active && { color: C.white }]}>{item.short}</Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        <Text accessibilityRole="header" style={styles.stepTitle}>
          {stepIndex + 1}. {WORK_DOC_STEPS[stepIndex].title}
        </Text>

        {step === 'estimate' && <EstimateStep draft={draft} update={update} />}
        {step === 'work' && <WorkStep draft={draft} update={update} now={now} />}
        {step === 'photos' && <PhotosStep draft={draft} update={update} />}
        {step === 'signoff' && (
          <SignOffStep
            draft={draft}
            update={update}
            now={now}
            suggestedName={job.customerName || undefined}
            missing={missing}
            onJump={goTo}
            onDrawingChange={setSigning}
          />
        )}

        <View style={styles.clearRow}>
          {confirmClear ? (
            <>
              <Text style={styles.clearAsk}>Erase everything for this job?</Text>
              <Button kind="danger" label="YES, ERASE" onPress={() => { void clearDraft(); setConfirmClear(false); goTo('estimate'); }} />
              <Button kind="ghost" label="KEEP" onPress={() => setConfirmClear(false)} />
            </>
          ) : (
            <Pressable accessibilityRole="button" onPress={() => setConfirmClear(true)}>
              <Text style={styles.clearLink}>Start this job’s forms over</Text>
            </Pressable>
          )}
        </View>
      </ScrollView>

      <View style={styles.footer}>
        <View style={styles.footerInner}>
          <View style={styles.footerTotalBox}>
            <Text style={styles.footerLabel}>TOTAL</Text>
            <Text numberOfLines={1} style={styles.footerTotal}>{formatMoney(totals.total)}</Text>
          </View>
          <View style={styles.footerButtons}>
            {stepIndex > 0 && (
              <View style={{ width: 78 }}>
                <Button kind="ghost" label="BACK" onPress={() => goTo(WORK_DOC_STEPS[stepIndex - 1].id)} />
              </View>
            )}
            <View style={{ flex: 1 }}>
              {step === 'signoff' ? (
                <Button
                  label={allDone ? 'COMPLETE JOB' : `${missingCount(missing)} LEFT`}
                  disabled={!allDone}
                  accessibilityHint="Saves the finished job documentation"
                  onPress={() => update((current) => ({
                    ...current,
                    completedAt: new Date().toISOString(),
                    timerStartedAt: undefined,
                  }))}
                />
              ) : (
                <Button label="NEXT ›" onPress={() => goTo(WORK_DOC_STEPS[stepIndex + 1].id)} />
              )}
            </View>
          </View>
        </View>
      </View>
    </SafeAreaView>
  );
}

function missingCount(missing: Record<WorkDocStep, string[]>) {
  return Object.values(missing).reduce((count, list) => count + list.length, 0);
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: C.bg },
  content: {
    width: '100%',
    maxWidth: 620,
    alignSelf: 'center',
    padding: 22,
    paddingBottom: 40,
    gap: 18,
    flexGrow: 1,
  },
  back: { alignSelf: 'flex-start', paddingVertical: 8 },
  backText: { color: C.yellow, fontSize: 15, fontWeight: '700' },
  brand: { color: C.yellow, fontSize: 10, fontWeight: '800', letterSpacing: 2 },
  title: { color: C.white, fontSize: 30, fontWeight: '900', letterSpacing: -0.5 },
  messageCard: {
    backgroundColor: C.card,
    borderColor: C.border,
    borderWidth: 1,
    borderRadius: 20,
    padding: 20,
  },
  messageText: { color: C.text, fontSize: 15, lineHeight: 22 },
  demoBanner: {
    backgroundColor: C.yellowSoft,
    borderColor: '#886B0B',
    borderWidth: 1,
    borderRadius: 14,
    padding: 12,
    gap: 2,
  },
  demoTitle: { color: C.yellow, fontSize: 11, fontWeight: '900', letterSpacing: 1.5 },
  demoText: { color: C.text, fontSize: 13 },
  jobCard: {
    backgroundColor: C.card,
    borderColor: C.border,
    borderWidth: 1,
    borderRadius: 20,
    padding: 18,
    gap: 6,
  },
  jobCustomer: { color: C.white, fontSize: 18, fontWeight: '800' },
  jobIssue: { color: C.text, fontSize: 14, lineHeight: 20 },
  jobAddress: { color: C.muted, fontSize: 13 },
  saved: { color: C.greenText, fontSize: 12, fontWeight: '700', marginTop: 4 },
  progressRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  progressText: { color: C.muted, fontSize: 13, fontWeight: '700' },
  timerPill: { color: C.greenText, fontSize: 13, fontWeight: '800' },
  progressTrack: { height: 6, borderRadius: 3, backgroundColor: C.border, overflow: 'hidden' },
  progressFill: { height: '100%', backgroundColor: C.green, borderRadius: 3 },
  tabs: {
    flexDirection: 'row',
    backgroundColor: C.card,
    borderColor: C.border,
    borderWidth: 1,
    borderRadius: 16,
    padding: 4,
    gap: 4,
  },
  tab: {
    flex: 1,
    alignItems: 'center',
    gap: 6,
    paddingVertical: 10,
    borderRadius: 12,
    minHeight: 64,
  },
  tabActive: { backgroundColor: C.cardRaised },
  tabDot: {
    width: 26,
    height: 26,
    borderRadius: 13,
    borderWidth: 1,
    borderColor: C.faint,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabDotActive: { backgroundColor: C.yellow, borderColor: C.yellow },
  tabDotDone: { backgroundColor: C.green, borderColor: C.green },
  tabDotText: { color: C.muted, fontSize: 12, fontWeight: '900' },
  tabText: { color: C.muted, fontSize: 12, fontWeight: '700' },
  stepTitle: { color: C.white, fontSize: 20, fontWeight: '800' },
  clearRow: { alignItems: 'center', gap: 10, paddingTop: 8 },
  clearAsk: { color: C.text, fontSize: 14 },
  clearLink: { color: C.faint, fontSize: 13, textDecorationLine: 'underline' },
  footer: {
    borderTopColor: C.border,
    borderTopWidth: 1,
    backgroundColor: '#0A1424',
  },
  footerInner: {
    width: '100%',
    maxWidth: 620,
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 22,
    paddingVertical: 12,
  },
  footerTotalBox: { flexShrink: 0, minWidth: 96 },
  footerButtons: { flex: 1, flexDirection: 'row', gap: 8 },
  footerLabel: { color: C.faint, fontSize: 10, fontWeight: '800', letterSpacing: 1.5 },
  footerTotal: { color: C.white, fontSize: 20, fontWeight: '900' },
  doneCard: {
    backgroundColor: C.card,
    borderColor: '#1E6B4C',
    borderWidth: 1,
    borderRadius: 24,
    padding: 24,
    alignItems: 'center',
    gap: 10,
  },
  doneIcon: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: C.green,
    alignItems: 'center',
    justifyContent: 'center',
  },
  doneCheck: { color: C.bg, fontSize: 38, fontWeight: '900' },
  doneTitle: { color: C.white, fontSize: 24, fontWeight: '900' },
  doneText: { color: C.text, fontSize: 15, textAlign: 'center' },
  doneNote: { color: C.muted, fontSize: 13, textAlign: 'center', lineHeight: 19 },
});
