import AsyncStorage from '@react-native-async-storage/async-storage';
import { useCallback, useEffect, useRef, useState } from 'react';
import { emptyDraft, readSavedDraft } from './workDocMath';
import type { WorkDocDraft } from './workDocTypes';

const keyFor = (jobId: string) => `technician-work-docs:${jobId}`;
const SAVE_DELAY_MS = 600;

type SaveState = 'idle' | 'saving' | 'saved' | 'error';

// Loads the draft for one job and saves it again a moment after every change,
// so nothing is lost if the technician switches apps or loses signal on site.
export function useWorkDocDraft(jobId: string) {
  const [draft, setDraft] = useState<WorkDocDraft>(() => emptyDraft(jobId));
  const [loadedFor, setLoadedFor] = useState<string | null>(null);
  const [saveState, setSaveState] = useState<SaveState>('idle');
  const [savedAt, setSavedAt] = useState<Date | null>(null);
  const changedSinceLoad = useRef(false);

  useEffect(() => {
    let cancelled = false;
    changedSinceLoad.current = false;
    AsyncStorage.getItem(keyFor(jobId))
      .then((saved) => {
        if (cancelled) return;
        let parsed: unknown = null;
        try {
          parsed = saved ? JSON.parse(saved) : null;
        } catch {
          parsed = null;
        }
        setDraft(readSavedDraft(parsed, jobId));
        setLoadedFor(jobId);
      })
      .catch(() => {
        if (cancelled) return;
        setDraft(emptyDraft(jobId));
        setLoadedFor(jobId);
      });
    return () => {
      cancelled = true;
    };
  }, [jobId]);

  const ready = loadedFor === jobId;

  useEffect(() => {
    if (!ready || !changedSinceLoad.current) return;
    const timer = setTimeout(() => {
      setSaveState('saving');
      AsyncStorage.setItem(keyFor(jobId), JSON.stringify(draft))
        .then(() => {
          setSaveState('saved');
          setSavedAt(new Date());
        })
        .catch(() => setSaveState('error'));
    }, SAVE_DELAY_MS);
    return () => clearTimeout(timer);
  }, [draft, jobId, ready]);

  const update = useCallback((change: (current: WorkDocDraft) => WorkDocDraft) => {
    changedSinceLoad.current = true;
    setDraft((current) => ({ ...change(current), updatedAt: new Date().toISOString() }));
  }, []);

  const clearDraft = useCallback(async () => {
    changedSinceLoad.current = false;
    await AsyncStorage.removeItem(keyFor(jobId)).catch(() => undefined);
    setDraft(emptyDraft(jobId));
    setSavedAt(null);
    setSaveState('idle');
  }, [jobId]);

  return { draft, ready, update, clearDraft, saveState, savedAt };
}
