'use client';

import { useCallback, useEffect, useRef, useState } from 'react';

// Minimal Web Speech API types (not included in default TS DOM lib).
interface SpeechRecognitionResultItem {
  transcript: string;
}
interface SpeechRecognitionResult {
  isFinal: boolean;
  [index: number]: SpeechRecognitionResultItem;
}
interface SpeechRecognitionResultList {
  length: number;
  [index: number]: SpeechRecognitionResult;
}
interface SpeechRecognitionEvent extends Event {
  resultIndex: number;
  results: SpeechRecognitionResultList;
}
interface SpeechRecognitionErrorEvent extends Event {
  error: string;
}
interface SpeechRecognition extends EventTarget {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  start: () => void;
  stop: () => void;
  abort: () => void;
  onresult: ((event: SpeechRecognitionEvent) => void) | null;
  onerror: ((event: SpeechRecognitionErrorEvent) => void) | null;
  onend: (() => void) | null;
}
type SpeechRecognitionConstructor = new () => SpeechRecognition;

type VoiceRecognitionState = {
  isListening: boolean;
  transcript: string;
  interimTranscript: string;
  isSupported: boolean;
  error: string | null;
};

type UseVoiceRecognitionReturn = VoiceRecognitionState & {
  /** Pass `true` to keep the mic on permanently — it auto-restarts itself
   * whenever the browser stops recognition, until stopListening() is called. */
  startListening: (persist?: boolean) => void;
  stopListening: () => void;
  resetTranscript: () => void;
};

export function useVoiceRecognition(): UseVoiceRecognitionReturn {
  const [state, setState] = useState<VoiceRecognitionState>({
    isListening: false,
    transcript: '',
    interimTranscript: '',
    isSupported: false,
    error: null,
  });

  const recognitionRef = useRef<SpeechRecognition | null>(null);
  // When true, the assistant should keep itself listening forever —
  // restarting automatically any time the browser stops recognition
  // (silence timeout, no-speech error, network hiccup, etc.).
  const keepAliveRef = useRef(false);
  const restartTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const SpeechRecognitionAPI = (
      window as unknown as {
        SpeechRecognition?: SpeechRecognitionConstructor;
        webkitSpeechRecognition?: SpeechRecognitionConstructor;
      }
    ).SpeechRecognition ||
      (
        window as unknown as {
          webkitSpeechRecognition?: SpeechRecognitionConstructor;
        }
      ).webkitSpeechRecognition;

    if (!SpeechRecognitionAPI) {
      setState((prev) => ({ ...prev, isSupported: false }));
      return;
    }

    setState((prev) => ({ ...prev, isSupported: true }));

    const recognition = new SpeechRecognitionAPI();
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = 'en-US';

    recognition.onresult = (event: SpeechRecognitionEvent) => {
      let finalTranscript = '';
      let interimTranscript = '';

      for (let i = event.resultIndex; i < event.results.length; i++) {
        const transcript = event.results[i][0].transcript;
        if (event.results[i].isFinal) {
          finalTranscript += transcript;
        } else {
          interimTranscript += transcript;
        }
      }

      setState((prev) => ({
        ...prev,
        transcript: prev.transcript + finalTranscript,
        interimTranscript,
        error: null,
      }));
    };

    recognition.onerror = (event: SpeechRecognitionErrorEvent) => {
      // 'no-speech' and 'aborted' fire constantly in always-on mode
      // (e.g. nobody is talking right now) — they aren't real failures,
      // so we don't surface them as errors; onend still runs right after
      // and takes care of restarting.
      const benign = event.error === 'no-speech' || event.error === 'aborted';

      setState((prev) => ({
        ...prev,
        error: benign
          ? prev.error
          : event.error === 'not-allowed'
          ? 'Microphone access denied. Please allow microphone access.'
          : `Voice error: ${event.error}`,
      }));

      if (event.error === 'not-allowed') {
        keepAliveRef.current = false;
      }
    };

    recognition.onend = () => {
      setState((prev) => ({ ...prev, isListening: false, interimTranscript: '' }));

      // This assistant is meant to run permanently in the background.
      // The browser stops recognition after silence / a completed phrase,
      // so immediately spin it back up whenever keep-alive mode is on.
      if (keepAliveRef.current) {
        if (restartTimerRef.current) clearTimeout(restartTimerRef.current);
        restartTimerRef.current = setTimeout(() => {
          if (!keepAliveRef.current || !recognitionRef.current) return;
          try {
            recognitionRef.current.start();
            setState((prev) => ({ ...prev, isListening: true, error: null }));
          } catch {
            // already running; ignore
          }
        }, 300);
      }
    };

    recognitionRef.current = recognition;

    return () => {
      keepAliveRef.current = false;
      if (restartTimerRef.current) clearTimeout(restartTimerRef.current);
      recognition.abort();
    };
  }, []);

  const startListening = useCallback((persist: boolean = false) => {
    if (!recognitionRef.current) return;
    if (persist) keepAliveRef.current = true;
    setState((prev) => ({ ...prev, isListening: true, error: null, transcript: '', interimTranscript: '' }));
    try {
      recognitionRef.current.start();
    } catch {
      // already started
    }
  }, []);

  const stopListening = useCallback(() => {
    keepAliveRef.current = false;
    if (restartTimerRef.current) clearTimeout(restartTimerRef.current);
    if (!recognitionRef.current) return;
    recognitionRef.current.stop();
    setState((prev) => ({ ...prev, isListening: false }));
  }, []);

  const resetTranscript = useCallback(() => {
    setState((prev) => ({ ...prev, transcript: '', interimTranscript: '' }));
  }, []);

  return {
    ...state,
    startListening,
    stopListening,
    resetTranscript,
  };
}
