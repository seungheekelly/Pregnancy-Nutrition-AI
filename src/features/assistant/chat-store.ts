import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';

import type { ChatMessage } from '@/src/lib/ai/types';

const STORAGE_KEY = 'nourish.assistant.chats';
export const DEFAULT_CHAT_TITLE = 'New chat';

export interface ChatThread {
  id: string;
  title: string;
  titleIsCustom: boolean;
  messages: ChatMessage[];
  createdAt: string;
  updatedAt: string;
}

interface ChatState {
  threads: ChatThread[];
  activeThreadId: string | null;
  isReady: boolean;
  initialize: () => Promise<void>;
  createThread: () => string;
  setActiveThread: (id: string) => void;
  deleteThread: (id: string) => void;
  renameThread: (id: string, title: string) => void;
  appendMessage: (threadId: string, message: ChatMessage) => void;
}

function nowIso() {
  return new Date().toISOString();
}

export function createEmptyThread(): ChatThread {
  const timestamp = nowIso();
  return {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    title: DEFAULT_CHAT_TITLE,
    titleIsCustom: false,
    messages: [],
    createdAt: timestamp,
    updatedAt: timestamp,
  };
}

function isThread(value: unknown): value is ChatThread {
  if (!value || typeof value !== 'object') return false;
  const thread = value as ChatThread;
  return (
    typeof thread.id === 'string' &&
    typeof thread.title === 'string' &&
    Array.isArray(thread.messages)
  );
}

async function persist(threads: ChatThread[], activeThreadId: string | null) {
  await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify({ threads, activeThreadId }));
}

export const useChatStore = create<ChatState>((set, get) => ({
  threads: [],
  activeThreadId: null,
  isReady: false,

  initialize: async () => {
    if (get().isReady) return;
    try {
      const raw = await AsyncStorage.getItem(STORAGE_KEY);
      const parsed = raw ? (JSON.parse(raw) as { threads?: unknown; activeThreadId?: unknown }) : null;
      const threads = Array.isArray(parsed?.threads) ? parsed.threads.filter(isThread) : [];
      const activeThreadId =
        typeof parsed?.activeThreadId === 'string' && threads.some((thread) => thread.id === parsed.activeThreadId)
          ? parsed.activeThreadId
          : threads[0]?.id ?? null;

      if (threads.length === 0) {
        const first = createEmptyThread();
        set({ threads: [first], activeThreadId: first.id, isReady: true });
        await persist([first], first.id);
        return;
      }

      set({ threads, activeThreadId, isReady: true });
    } catch {
      const first = createEmptyThread();
      set({ threads: [first], activeThreadId: first.id, isReady: true });
    }
  },

  createThread: () => {
    const current = get().threads.find((thread) => thread.id === get().activeThreadId);
    if (current && current.messages.length === 0 && !current.titleIsCustom) {
      return current.id;
    }

    const next = createEmptyThread();
    const threads = [next, ...get().threads];
    set({ threads, activeThreadId: next.id });
    void persist(threads, next.id);
    return next.id;
  },

  setActiveThread: (id) => {
    if (!get().threads.some((thread) => thread.id === id)) return;
    set({ activeThreadId: id });
    void persist(get().threads, id);
  },

  deleteThread: (id) => {
    const remaining = get().threads.filter((thread) => thread.id !== id);
    const threads = remaining.length > 0 ? remaining : [createEmptyThread()];
    const activeThreadId =
      get().activeThreadId === id ? threads[0].id : (get().activeThreadId ?? threads[0].id);
    set({ threads, activeThreadId });
    void persist(threads, activeThreadId);
  },

  renameThread: (id, title) => {
    const trimmed = title.trim() || DEFAULT_CHAT_TITLE;
    const threads = get().threads.map((thread) =>
      thread.id === id
        ? {
            ...thread,
            title: trimmed,
            titleIsCustom: trimmed !== DEFAULT_CHAT_TITLE,
            updatedAt: nowIso(),
          }
        : thread,
    );
    set({ threads });
    void persist(threads, get().activeThreadId);
  },

  appendMessage: (threadId, message) => {
    const threads = get().threads.map((thread) =>
      thread.id === threadId
        ? { ...thread, messages: [...thread.messages, message], updatedAt: nowIso() }
        : thread,
    );
    set({ threads });
    void persist(threads, get().activeThreadId);
  },
}));
