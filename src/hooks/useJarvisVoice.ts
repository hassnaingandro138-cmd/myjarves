import { useState, useEffect, useRef, useCallback } from 'react';
import {
  JarvisStatus,
  JarvisSettings,
  ChatMessageMemory,
  AudioMetrics,
} from '../types/jarvis';
import { loadSettings, saveSettings } from '../utils/storage';
import { sfx } from '../utils/sfx';

export function useJarvisVoice() {
  const [status, setStatus] = useState<JarvisStatus>('READY');
  const [isActive, setIsActive] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isTextFallbackActive, setIsTextFallbackActive] = useState<boolean>(false);
  const [settings, setSettings] = useState<JarvisSettings>(loadSettings);
  const [sessionUptime, setSessionUptime] = useState<number>(0);
  const [audioMetrics, setAudioMetrics] = useState<AudioMetrics>({
    frequency: 0,
    energy: 0,
    rms: 0,
    peak: 0,
  });

  // Conversation memory for context across follow-ups (strictly in-memory, never in LocalStorage or UI)
  const conversationMemory = useRef<ChatMessageMemory[]>([]);

  // Web Audio refs
  const audioContextRef = useRef<AudioContext | null>(null);
  const micStreamRef = useRef<MediaStream | null>(null);
  const micAnalyserRef = useRef<AnalyserNode | null>(null);
  const ttsAnalyserRef = useRef<AnalyserNode | null>(null);
  const activeSourceNodeRef = useRef<AudioBufferSourceNode | null>(null);
  const animFrameRef = useRef<number | null>(null);

  // Synchronous state refs to prevent race conditions in event callbacks
  const statusRef = useRef<JarvisStatus>('READY');
  const isActiveRef = useRef<boolean>(false);
  const isMutedRef = useRef<boolean>(settings.isMuted);
  const settingsRef = useRef<JarvisSettings>(settings);

  // Speech Recognition management
  const recognitionRef = useRef<any>(null);
  const isRecognizingRef = useRef<boolean>(false);
  const recognitionRestartTimeoutRef = useRef<any>(null);
  const speechResumeIntervalRef = useRef<any>(null);
  const isIntentionalStopRef = useRef<boolean>(false);

  // Synchronous status updater
  const updateStatus = useCallback((newStatus: JarvisStatus) => {
    statusRef.current = newStatus;
    setStatus(newStatus);
  }, []);

  // Keep refs in sync with settings & state
  useEffect(() => {
    isActiveRef.current = isActive;
  }, [isActive]);

  useEffect(() => {
    isMutedRef.current = settings.isMuted;
    settingsRef.current = settings;
    saveSettings(settings);
  }, [settings]);

  // Session timer
  useEffect(() => {
    let timer: any = null;
    if (isActive) {
      timer = setInterval(() => {
        setSessionUptime((prev) => prev + 1);
      }, 1000);
    } else {
      setSessionUptime(0);
    }
    return () => clearInterval(timer);
  }, [isActive]);

  // Initialize or get Web Audio Context
  const getAudioContext = useCallback(() => {
    if (!audioContextRef.current || audioContextRef.current.state === 'closed') {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (AudioCtx) {
        audioContextRef.current = new AudioCtx();
      }
    }
    if (audioContextRef.current && audioContextRef.current.state === 'suspended') {
      audioContextRef.current.resume().catch(() => {});
    }
    return audioContextRef.current;
  }, []);

  // Stop any currently playing speech audio immediately
  const stopCurrentAudio = useCallback(() => {
    if (activeSourceNodeRef.current) {
      try {
        activeSourceNodeRef.current.stop();
        activeSourceNodeRef.current.disconnect();
      } catch (e) {}
      activeSourceNodeRef.current = null;
    }
    if (typeof window !== 'undefined' && window.speechSynthesis) {
      window.speechSynthesis.cancel();
    }
    if (speechResumeIntervalRef.current) {
      clearInterval(speechResumeIntervalRef.current);
      speechResumeIntervalRef.current = null;
    }
  }, []);

  // Find the most distinguished British or natural English voice available
  const getBestJarvisVoice = useCallback(() => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return null;
    const voices = window.speechSynthesis.getVoices();
    if (!voices || voices.length === 0) return null;

    const ukMale = voices.find(
      (v) =>
        (v.lang === 'en-GB' || v.lang === 'en_GB') &&
        (v.name.toLowerCase().includes('male') ||
          v.name.toLowerCase().includes('daniel') ||
          v.name.toLowerCase().includes('george') ||
          v.name.toLowerCase().includes('oliver') ||
          v.name.toLowerCase().includes('arthur'))
    );
    if (ukMale) return ukMale;

    const ukAny = voices.find((v) => v.lang.startsWith('en-GB') || v.lang.startsWith('en_GB'));
    if (ukAny) return ukAny;

    const naturalEn = voices.find(
      (v) => v.lang.startsWith('en') && (v.name.includes('Natural') || v.name.includes('Enhanced'))
    );
    if (naturalEn) return naturalEn;

    const anyEn = voices.find((v) => v.lang.startsWith('en'));
    return anyEn || voices[0];
  }, []);

  // Resilient speech recognition starter
  const safeStartRecognition = useCallback(() => {
    if (!isActiveRef.current || isMutedRef.current || statusRef.current !== 'LISTENING' || isTextFallbackActive) {
      return;
    }

    if (recognitionRestartTimeoutRef.current) {
      clearTimeout(recognitionRestartTimeoutRef.current);
    }

    recognitionRestartTimeoutRef.current = setTimeout(() => {
      if (!recognitionRef.current || isRecognizingRef.current) return;
      try {
        isIntentionalStopRef.current = false;
        recognitionRef.current.start();
        isRecognizingRef.current = true;
      } catch (err: any) {
        if (err.name !== 'InvalidStateError') {
          console.warn('Speech recognition start note:', err.message);
        }
      }
    }, 150);
  }, [isTextFallbackActive]);

  // Resilient speech recognition stopper
  const safeStopRecognition = useCallback(() => {
    if (recognitionRestartTimeoutRef.current) {
      clearTimeout(recognitionRestartTimeoutRef.current);
    }
    if (recognitionRef.current && isRecognizingRef.current) {
      try {
        isIntentionalStopRef.current = true;
        recognitionRef.current.stop();
      } catch (e) {}
      isRecognizingRef.current = false;
    }
  }, []);

  const handleUserQueryRef = useRef<(text: string) => Promise<void>>(async () => {});

  // Speak response out loud and automatically resume listening when complete
  const speakResponse = useCallback(
    async (textToSpeak: string) => {
      stopCurrentAudio();
      safeStopRecognition();
      updateStatus('SPEAKING');
      sfx.speak(settingsRef.current.sfxEnabled);

      const ctx = getAudioContext();

      const onSpeechComplete = () => {
        if (statusRef.current === 'SPEAKING' && isActiveRef.current) {
          updateStatus('LISTENING');
          sfx.listen(settingsRef.current.sfxEnabled);
          if (!isTextFallbackActive) {
            safeStartRecognition();
          }
        }
      };

      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();

        const utterance = new SpeechSynthesisUtterance(textToSpeak);
        const selectedVoice = getBestJarvisVoice();
        if (selectedVoice) {
          utterance.voice = selectedVoice;
        }

        utterance.rate = settingsRef.current.speechRate;
        utterance.pitch = settingsRef.current.speechPitch;

        utterance.onend = () => {
          if (speechResumeIntervalRef.current) {
            clearInterval(speechResumeIntervalRef.current);
            speechResumeIntervalRef.current = null;
          }
          onSpeechComplete();
        };

        utterance.onerror = (e) => {
          console.warn('SpeechSynthesis event:', e);
          if (speechResumeIntervalRef.current) {
            clearInterval(speechResumeIntervalRef.current);
            speechResumeIntervalRef.current = null;
          }
          onSpeechComplete();
        };

        speechResumeIntervalRef.current = setInterval(() => {
          if (window.speechSynthesis && window.speechSynthesis.speaking) {
            window.speechSynthesis.pause();
            window.speechSynthesis.resume();
          }
        }, 8000);

        window.speechSynthesis.speak(utterance);
      } else {
        setTimeout(onSpeechComplete, 2000);
      }
    },
    [getAudioContext, getBestJarvisVoice, isTextFallbackActive, safeStartRecognition, safeStopRecognition, stopCurrentAudio, updateStatus]
  );

  // Send question to Gemini AI backend
  const handleUserQuery = useCallback(
    async (userText: string) => {
      const cleanPrompt = userText.trim();
      if (!cleanPrompt) return;

      safeStopRecognition();
      updateStatus('THINKING');
      sfx.think(settingsRef.current.sfxEnabled);
      stopCurrentAudio();

      try {
        const response = await fetch('/api/chat', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            message: cleanPrompt,
            history: conversationMemory.current,
          }),
        });

        if (!response.ok) {
          const errData = await response.json().catch(() => ({}));
          throw new Error(errData.error || `Server responded with ${response.status}`);
        }

        const data = await response.json();
        const aiReply = data.reply || 'At your service, sir. All systems are operational.';

        conversationMemory.current.push(
          { role: 'user', text: cleanPrompt },
          { role: 'model', text: aiReply }
        );
        if (conversationMemory.current.length > 16) {
          conversationMemory.current = conversationMemory.current.slice(-16);
        }

        await speakResponse(aiReply);
      } catch (err: any) {
        console.error('Error handling user query with Gemini:', err);
        updateStatus('ERROR');
        sfx.error(settingsRef.current.sfxEnabled);
        setErrorMessage(err?.message || 'Neural link communication error.');

        const apology = 'Apologies, sir. I experienced a momentary communication disruption. I am listening.';
        await speakResponse(apology);
      }
    },
    [safeStopRecognition, speakResponse, stopCurrentAudio, updateStatus]
  );

  handleUserQueryRef.current = handleUserQuery;

  // Public method for text input fallback
  const submitTextMessage = useCallback((text: string) => {
    handleUserQueryRef.current(text);
  }, []);

  // Voice Interruption trigger
  const interrupt = useCallback(() => {
    if (statusRef.current === 'SPEAKING' || statusRef.current === 'THINKING') {
      stopCurrentAudio();
      sfx.interrupt(settingsRef.current.sfxEnabled);
      updateStatus('LISTENING');
      if (!isTextFallbackActive) {
        safeStartRecognition();
      }
    }
  }, [isTextFallbackActive, safeStartRecognition, stopCurrentAudio, updateStatus]);

  // Set up Web Speech Recognition
  const setupSpeechRecognition = useCallback(() => {
    const SpeechRec =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (!SpeechRec) {
      return null;
    }

    const recognition = new SpeechRec();
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = 'en-US';
    recognition.maxAlternatives = 1;

    let finalTranscript = '';
    let speechDebounceTimer: any = null;

    recognition.onstart = () => {
      isRecognizingRef.current = true;
    };

    recognition.onend = () => {
      isRecognizingRef.current = false;
      if (
        isActiveRef.current &&
        !isMutedRef.current &&
        statusRef.current === 'LISTENING' &&
        !isIntentionalStopRef.current &&
        !isTextFallbackActive
      ) {
        safeStartRecognition();
      }
    };

    recognition.onerror = (event: any) => {
      if (event.error === 'not-allowed' || event.error === 'service-not-allowed') {
        // Clean catch without blocking error screen
        setIsTextFallbackActive(true);
      } else if (event.error === 'no-speech') {
        // Normal silence timeout
      } else if (event.error === 'network') {
        safeStartRecognition();
      }
    };

    recognition.onresult = (event: any) => {
      if (isMutedRef.current || isTextFallbackActive) return;

      if (statusRef.current === 'SPEAKING') {
        interrupt();
      }

      let interim = '';
      for (let i = event.resultIndex; i < event.results.length; ++i) {
        const transcriptChunk = event.results[i][0].transcript;
        if (event.results[i].isFinal) {
          finalTranscript += transcriptChunk + ' ';
        } else {
          interim += transcriptChunk;
        }
      }

      if (finalTranscript.trim().length > 0) {
        const query = finalTranscript.trim();
        finalTranscript = '';
        clearTimeout(speechDebounceTimer);
        handleUserQueryRef.current(query);
      } else if (interim.trim().length > 0) {
        clearTimeout(speechDebounceTimer);
        speechDebounceTimer = setTimeout(() => {
          if (interim.trim().length > 0 && statusRef.current === 'LISTENING') {
            const query = interim.trim();
            interim = '';
            handleUserQueryRef.current(query);
          }
        }, 1100);
      }
    };

    return recognition;
  }, [interrupt, isTextFallbackActive, safeStartRecognition]);

  // Audio meter loop for real-time Arc Reactor & visualizer animation
  useEffect(() => {
    let running = true;

    const updateAudioData = () => {
      if (!running) return;

      let analyser: AnalyserNode | null = null;
      if (statusRef.current === 'SPEAKING') {
        if (ttsAnalyserRef.current && activeSourceNodeRef.current) {
          analyser = ttsAnalyserRef.current;
        } else {
          const t = Date.now() * 0.009;
          const cadence = Math.abs(Math.sin(t * 3.2) * Math.cos(t * 1.8));
          const vocalEnergy = Math.max(35, Math.min(95, Math.round(45 + cadence * 45 + Math.random() * 6)));
          setAudioMetrics({
            frequency: Math.round(480 + cadence * 260),
            energy: vocalEnergy,
            rms: vocalEnergy * 0.75,
            peak: vocalEnergy * 1.3,
          });
          animFrameRef.current = requestAnimationFrame(updateAudioData);
          return;
        }
      } else if (statusRef.current === 'LISTENING' && micAnalyserRef.current && !isMutedRef.current) {
        analyser = micAnalyserRef.current;
      }

      if (analyser) {
        const bufferLength = analyser.frequencyBinCount;
        const dataArray = new Uint8Array(bufferLength);
        analyser.getByteFrequencyData(dataArray);

        let sum = 0;
        let peakVal = 0;
        for (let i = 0; i < bufferLength; i++) {
          const val = dataArray[i];
          sum += val;
          if (val > peakVal) peakVal = val;
        }
        const avg = sum / bufferLength;
        const normalizedEnergy = Math.min(100, Math.round((avg / 128) * 100));

        if (
          statusRef.current === 'SPEAKING' &&
          micAnalyserRef.current &&
          !isMutedRef.current
        ) {
          const micData = new Uint8Array(micAnalyserRef.current.frequencyBinCount);
          micAnalyserRef.current.getByteFrequencyData(micData);
          let micSum = 0;
          for (let i = 0; i < micData.length; i++) micSum += micData[i];
          const micAvg = micSum / micData.length;
          if (micAvg > (settingsRef.current.micSensitivity || 50)) {
            interrupt();
          }
        }

        setAudioMetrics({
          frequency: Math.round(peakVal * 16),
          energy: normalizedEnergy,
          rms: avg,
          peak: peakVal,
        });
      } else {
        setAudioMetrics(() => ({
          frequency: 440,
          energy: statusRef.current === 'THINKING' ? 65 : 12,
          rms: 10,
          peak: 20,
        }));
      }

      animFrameRef.current = requestAnimationFrame(updateAudioData);
    };

    animFrameRef.current = requestAnimationFrame(updateAudioData);

    return () => {
      running = false;
      if (animFrameRef.current) {
        cancelAnimationFrame(animFrameRef.current);
      }
    };
  }, [interrupt]);

  // Start voice session with media device enumeration & graceful NotFoundError/NotAllowedError catching
  const startSession = useCallback(async () => {
    try {
      setErrorMessage(null);
      setIsTextFallbackActive(false);
      const ctx = getAudioContext();

      // 1. Before calling getUserMedia, check enumerateDevices to verify if audio input device is available
      let hasAudioInput = true;
      if (navigator.mediaDevices && navigator.mediaDevices.enumerateDevices) {
        try {
          const devices = await navigator.mediaDevices.enumerateDevices();
          const audioInputs = devices.filter((d) => d.kind === 'audioinput');
          if (audioInputs.length === 0) {
            hasAudioInput = false;
          }
        } catch (e) {
          // ignore enumeration restrictions
        }
      }

      let stream: MediaStream | null = null;

      if (hasAudioInput) {
        try {
          stream = await navigator.mediaDevices.getUserMedia({
            audio: {
              echoCancellation: true,
              noiseSuppression: true,
              autoGainControl: true,
            },
          });
        } catch (mediaErr: any) {
          // 2. Catch NotFoundError, NotAllowedError, NotReadableError cleanly without showing a blocking error screen
          if (
            mediaErr.name === 'NotFoundError' ||
            mediaErr.name === 'NotAllowedError' ||
            mediaErr.name === 'PermissionDeniedError' ||
            mediaErr.name === 'NotReadableError' ||
            mediaErr.name === 'SecurityError' ||
            mediaErr.message?.includes('Requested device not found')
          ) {
            console.warn('Microphone unavailable or permission denied, enabling text fallback chat bar:', mediaErr);
            setIsTextFallbackActive(true);
            stream = null;
          } else {
            throw mediaErr;
          }
        }
      } else {
        setIsTextFallbackActive(true);
      }

      micStreamRef.current = stream;

      if (ctx && stream) {
        try {
          const source = ctx.createMediaStreamSource(stream);
          const analyser = ctx.createAnalyser();
          analyser.fftSize = 256;
          source.connect(analyser);
          micAnalyserRef.current = analyser;
        } catch (e) {}
      }

      setIsActive(true);
      isActiveRef.current = true;
      updateStatus('LISTENING');
      sfx.boot(settingsRef.current.sfxEnabled);

      // Initialize speech recognition if mic is active and no fallback
      if (!isTextFallbackActive && stream) {
        if (!recognitionRef.current) {
          recognitionRef.current = setupSpeechRecognition();
        }
        safeStartRecognition();
      }

      // Initial friendly greeting from JARVIS
      setTimeout(() => {
        const intro = isTextFallbackActive
          ? 'Online in text-command mode, sir. Type your instructions below and I shall respond in voice.'
          : 'Online and ready, sir. What is on your mind?';
        speakResponse(intro);
      }, 500);
    } catch (err: any) {
      console.error('Failed to start JARVIS session:', err);
      // Clean fallback without blocking
      setIsTextFallbackActive(true);
      setIsActive(true);
      isActiveRef.current = true;
      updateStatus('LISTENING');
      setTimeout(() => {
        speakResponse('System online in text-input mode, sir. How may I assist you?');
      }, 500);
    }
  }, [getAudioContext, safeStartRecognition, setupSpeechRecognition, speakResponse, updateStatus]);

  // Stop voice session
  const stopSession = useCallback(() => {
    setIsActive(false);
    isActiveRef.current = false;
    updateStatus('READY');
    stopCurrentAudio();
    safeStopRecognition();
    sfx.boot(settingsRef.current.sfxEnabled);

    if (micStreamRef.current) {
      micStreamRef.current.getTracks().forEach((track) => track.stop());
      micStreamRef.current = null;
    }
  }, [safeStopRecognition, stopCurrentAudio, updateStatus]);

  // Toggle mute
  const toggleMute = useCallback(() => {
    setSettings((prev) => {
      const nextMuted = !prev.isMuted;
      isMutedRef.current = nextMuted;
      if (nextMuted) {
        safeStopRecognition();
      } else {
        if (isActiveRef.current && statusRef.current === 'LISTENING' && !isTextFallbackActive) {
          safeStartRecognition();
        }
      }
      return { ...prev, isMuted: nextMuted };
    });
  }, [isTextFallbackActive, safeStartRecognition, safeStopRecognition]);

  // Reset session
  const resetSession = useCallback(() => {
    conversationMemory.current = [];
    stopCurrentAudio();
    sfx.reset(settingsRef.current.sfxEnabled);
    if (isActiveRef.current) {
      speakResponse('Session memory purged. Ready for fresh instructions, sir.');
    } else {
      updateStatus('READY');
    }
  }, [speakResponse, stopCurrentAudio, updateStatus]);

  // Update settings
  const updateSettings = useCallback((updates: Partial<JarvisSettings>) => {
    setSettings((prev) => {
      const updated = { ...prev, ...updates };
      saveSettings(updated);
      return updated;
    });
  }, []);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      stopCurrentAudio();
      safeStopRecognition();
      if (micStreamRef.current) {
        micStreamRef.current.getTracks().forEach((t) => t.stop());
      }
      if (audioContextRef.current && audioContextRef.current.state !== 'closed') {
        audioContextRef.current.close().catch(() => {});
      }
    };
  }, [safeStopRecognition, stopCurrentAudio]);

  return {
    status,
    isActive,
    errorMessage,
    isTextFallbackActive,
    settings,
    sessionUptime,
    audioMetrics,
    micAnalyser: micAnalyserRef.current,
    ttsAnalyser: ttsAnalyserRef.current,
    startSession,
    stopSession,
    toggleMute,
    interrupt,
    resetSession,
    updateSettings,
    submitTextMessage,
  };
}
