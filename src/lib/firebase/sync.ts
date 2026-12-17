import { doc, onSnapshot, setDoc, type Unsubscribe } from 'firebase/firestore';
import { db } from './client';
import type {
  AgentConfig,
  ChatMessage,
  GemyProfileState,
} from '@/lib/gemy/types';

export interface CloudGemyState {
  profile: GemyProfileState;
  agents: AgentConfig[];
  messages: ChatMessage[];
  updatedAt: number;
}

export function subscribeGemyState(
  uid: string,
  onData: (state: CloudGemyState) => void,
  onError?: (err: Error) => void,
): Unsubscribe | null {
  if (!db) return null;
  const ref = doc(db, 'users', uid, 'gemy', 'state');
  return onSnapshot(
    ref,
    (snap) => {
      if (snap.exists()) {
        onData(snap.data() as CloudGemyState);
      }
    },
    (err) => {
      onError?.(err);
    },
  );
}

export async function saveGemyState(
  uid: string,
  state: Omit<CloudGemyState, 'updatedAt'>,
): Promise<void> {
  if (!db) return;
  const ref = doc(db, 'users', uid, 'gemy', 'state');
  await setDoc(
    ref,
    {
      ...state,
      messages: state.messages.slice(-60),
      updatedAt: Date.now(),
    },
    { merge: true },
  );
}
