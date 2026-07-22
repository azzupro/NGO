'use client';

import { useVoiceRecognition } from '@/hooks/use-voice-recognition';
import { parseCommand } from '@/lib/assistant/intent-engine';
import { useTheme } from 'next-themes';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

type TaskRecord = {
  id: string;
  kind: 'reminder' | 'note';
  text: string;
  when: string | null;
  done: boolean;
};

async function getTasks(kind: 'reminder' | 'note'): Promise<TaskRecord[]> {
  const res = await fetch(`/api/assistant/tasks?kind=${kind}`);
  if (!res.ok) return [];
  const data = await res.json();
  return data.tasks || [];
}

async function createTask(kind: 'reminder' | 'note', text: string, when: string | null) {
  await fetch('/api/assistant/tasks', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ kind, text, when }),
  });
}

async function resolveTaskId(query: string): Promise<TaskRecord | null> {
  const res = await fetch('/api/assistant/tasks');
  if (!res.ok) return null;
  const data = await res.json();
  const all: TaskRecord[] = data.tasks || [];
  const needle = query.toLowerCase();
  return all.find((t) => t.text.toLowerCase().includes(needle)) || null;
}

// Fully invisible, fully automatic voice assistant. There is no button
// and no chat window — it starts listening the moment the page loads,
// speaks its replies out loud, and keeps listening permanently on every
// page of the site (it re-arms itself any time the browser or the
// person's own speech pauses it).
export default function VoiceAssistant() {
  const router = useRouter();
  const { setTheme, resolvedTheme } = useTheme();

  const {
    isListening,
    transcript,
    isSupported,
    startListening,
    stopListening,
    resetTranscript,
  } = useVoiceRecognition();

  function resumeListening() {
    if (isSupported) startListening(true);
  }

  function speak(text: string) {
    if (typeof window === 'undefined' || !window.speechSynthesis) {
      resumeListening();
      return;
    }
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 1.02;
    // Mic is paused while speaking so the assistant doesn't hear itself,
    // then resumes automatically the instant it's done talking.
    utterance.onend = resumeListening;
    utterance.onerror = resumeListening;
    window.speechSynthesis.speak(utterance);
  }

  async function runCommand(rawText: string) {
    const text = rawText.trim();
    if (!text) return;
    // Pause the mic while thinking/speaking to avoid feedback loops.
    stopListening();

    const { reply, action } = parseCommand(text);
    let finalReply = reply;

    try {
      switch (action.type) {
        case 'navigate': {
          router.push(action.path);
          break;
        }
        case 'openLink': {
          window.open(action.url, '_blank', 'noopener,noreferrer');
          break;
        }
        case 'theme': {
          const next =
            action.mode === 'toggle'
              ? resolvedTheme === 'dark'
                ? 'light'
                : 'dark'
              : action.mode;
          setTheme(next);
          break;
        }
        case 'task-add': {
          await createTask(action.kind, action.text, action.when);
          break;
        }
        case 'task-list': {
          const kind = action.kind || 'reminder';
          const tasks = await getTasks(kind);
          if (tasks.length === 0) {
            finalReply = `You have no saved ${kind}s yet.`;
          } else {
            const lines = tasks
              .slice(0, 8)
              .map(
                (t, i) =>
                  `${i + 1}. ${t.text}${t.when ? ` (${t.when})` : ''}${t.done ? ' done' : ''}`
              )
              .join('\n');
            finalReply = `Your ${kind}s:\n${lines}`;
          }
          break;
        }
        case 'task-done': {
          const match = await resolveTaskId(action.query);
          if (match) {
            await fetch(`/api/assistant/tasks/${match.id}`, { method: 'PATCH' });
            finalReply = `Marked "${match.text}" as done.`;
          } else {
            finalReply = `I couldn't find a task matching "${action.query}".`;
          }
          break;
        }
        case 'task-delete': {
          const match = await resolveTaskId(action.query);
          if (match) {
            await fetch(`/api/assistant/tasks/${match.id}`, { method: 'DELETE' });
            finalReply = `Deleted "${match.text}".`;
          } else {
            finalReply = `I couldn't find anything matching "${action.query}" to delete.`;
          }
          break;
        }
        default:
          break;
      }
    } catch {
      finalReply = 'Something went wrong performing that task. Please try again.';
    }

    speak(finalReply);
  }

  // When voice recognition stops with a transcript, run it as a command.
  useEffect(() => {
    if (!isListening && transcript.trim()) {
      const text = transcript.trim();
      resetTranscript();
      runCommand(text);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isListening]);

  // Turn the assistant on automatically the moment the page loads — no
  // click required — and keep it listening permanently everywhere.
  useEffect(() => {
    if (isSupported) {
      startListening(true);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isSupported]);

  return null;
}
