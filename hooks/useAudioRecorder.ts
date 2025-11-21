"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import { useSocket } from "./useSocket";

export type AudioSource = "microphone" | "tab" | "screen";
export type RecordingState = "idle" | "recording" | "paused" | "processing";

interface TranscriptionChunk {
  sequence: number;
  transcript: string;
  timestamp: number;
}

interface UseAudioRecorderOptions {
  sessionId: string;
  audioSource: AudioSource;
  onTranscription?: (chunk: TranscriptionChunk) => void;
  onError?: (error: Error) => void;
}

/**
 * Custom hook for audio recording and streaming
 * Handles MediaRecorder API, chunking, and WebSocket transmission
 * Supports microphone, tab sharing, and screen sharing
 */
export function useAudioRecorder({
  sessionId,
  audioSource,
  onTranscription,
  onError,
}: UseAudioRecorderOptions) {
  const { socket, isConnected } = useSocket();
  const [state, setState] = useState<RecordingState>("idle");
  const [duration, setDuration] = useState(0);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const sequenceRef = useRef(0);
  const startTimeRef = useRef<number>(0);
  const durationIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const sessionIdRef = useRef<string>(sessionId); // Store sessionId in ref
  const recognitionRef = useRef<{ stop: () => void; start: () => void } | null>(null); // Web Speech API recognition
  const interimTranscriptRef = useRef<string>(""); // Store interim results

  // Update sessionId ref whenever it changes
  useEffect(() => {
    sessionIdRef.current = sessionId;
  }, [sessionId]);

  /**
   * Initialize media stream based on audio source
   */
  const initMediaStream = async (): Promise<MediaStream> => {
    try {
      // This hook now only handles microphone
      return await navigator.mediaDevices.getUserMedia({ audio: true });
    } catch (error) {
      throw new Error(`Failed to access microphone: ${error}`);
    }
  };



  /**
   * Start recording audio
   */
  const startRecording = useCallback(async () => {
    if (!isConnected || !socket) {
      onError?.(new Error("Socket not connected"));
      return;
    }

    try {
      const stream = await initMediaStream();
      mediaStreamRef.current = stream;

      // Initialize Web Speech API for microphone transcription
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      if (SpeechRecognition) {
        const recognition = new SpeechRecognition();
        recognition.continuous = true;
        recognition.interimResults = true;
        recognition.lang = 'en-US';

        recognition.onresult = (event: { resultIndex: number; results: { length: number; [key: number]: { isFinal: boolean; [key: number]: { transcript: string } } } }) => {
          let interimTranscript = '';
          let finalTranscript = '';

          for (let i = event.resultIndex; i < event.results.length; i++) {
            const transcript = event.results[i][0].transcript;
            if (event.results[i].isFinal) {
              finalTranscript += transcript + ' ';
            } else {
              interimTranscript += transcript;
            }
          }

          // Send final transcripts to server
          if (finalTranscript) {
            const currentSessionId = sessionIdRef.current;
            if (currentSessionId && currentSessionId !== "pending") {
              sequenceRef.current++;
              const timestamp = Math.floor((Date.now() - startTimeRef.current) / 1000);

              console.log("Sending transcription chunk:", { sessionId: currentSessionId, sequence: sequenceRef.current });

              // Emit the transcript directly (no need for audio:chunk)
              socket.emit("transcription:text", {
                sessionId: currentSessionId,
                sequence: sequenceRef.current,
                transcript: finalTranscript.trim(),
                timestamp,
              });
            }
          }

          interimTranscriptRef.current = interimTranscript;
        };

        recognition.onerror = (event: { error: string }) => {
          console.error("Speech recognition error:", event.error);
          if (event.error !== 'no-speech') {
            onError?.(new Error(`Speech recognition error: ${event.error}`));
          }
        };

        recognition.start();
        recognitionRef.current = recognition;
        console.log("Speech recognition started for microphone");
      } else {
        console.warn("Web Speech API not supported, transcription will be limited");
      }

      // MediaRecorder is not needed for microphone since Web Speech API handles it
      // Keeping minimal setup for potential future use
      const mediaRecorder = new MediaRecorder(stream, {
        mimeType: "audio/webm;codecs=opus",
      });

      mediaRecorderRef.current = mediaRecorder;
      chunksRef.current = [];
      sequenceRef.current = 0;
      startTimeRef.current = Date.now();

      // Not processing MediaRecorder chunks since Web Speech API handles transcription
      mediaRecorder.ondataavailable = async (event) => {
        if (event.data.size > 0) {
          chunksRef.current.push(event.data);
        }
      };

      mediaRecorder.onerror = (event) => {
        console.error("MediaRecorder error:", event);
        onError?.(new Error("Recording error"));
      };

      // Start recording without timeslice since Web Speech API handles transcription
      mediaRecorder.start();
      setState("recording");

      // Start duration counter
      durationIntervalRef.current = setInterval(() => {
        setDuration((prev) => prev + 1);
      }, 1000);

      console.log("Recording started");
    } catch (error) {
      console.error("Error starting recording:", error);
      onError?.(error as Error);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isConnected, socket, sessionId, audioSource, onError]);

  /**
   * Pause recording
   */
  const pauseRecording = useCallback(() => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state === "recording") {
      mediaRecorderRef.current.pause();
      setState("paused");

      if (durationIntervalRef.current) {
        clearInterval(durationIntervalRef.current);
      }

      socket?.emit("session:pause", { sessionId: sessionIdRef.current });
      console.log("Recording paused");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [socket, sessionId]);

  /**
   * Resume recording
   */
  const resumeRecording = useCallback(() => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state === "paused") {
      mediaRecorderRef.current.resume();
      setState("recording");

      durationIntervalRef.current = setInterval(() => {
        setDuration((prev) => prev + 1);
      }, 1000);

      socket?.emit("session:resume", { sessionId: sessionIdRef.current });
      console.log("Recording resumed");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [socket, sessionId]);

  /**
   * Stop recording and trigger post-processing
   */
  const stopRecording = useCallback(() => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== "inactive") {
      mediaRecorderRef.current.stop();
      setState("processing");

      if (durationIntervalRef.current) {
        clearInterval(durationIntervalRef.current);
      }

      // Stop speech recognition
      if (recognitionRef.current) {
        recognitionRef.current.stop();
        recognitionRef.current = null;
      }

      // Stop all tracks
      if (mediaStreamRef.current) {
        mediaStreamRef.current.getTracks().forEach((track) => track.stop());
      }

      socket?.emit("session:stop", { sessionId: sessionIdRef.current });
      console.log("Recording stopped");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [socket, sessionId]);

  /**
   * Listen for transcription updates
   */
  useEffect(() => {
    if (!socket) return;

    socket.on("transcription:chunk", (data) => {
      onTranscription?.(data);
    });

    socket.on("session:completed", () => {
      setState("idle");
    });

    return () => {
      socket.off("transcription:chunk");
      socket.off("session:completed");
    };
  }, [socket, onTranscription]);

  /**
   * Cleanup on unmount
   */
  useEffect(() => {
    return () => {
      if (mediaRecorderRef.current && mediaRecorderRef.current.state !== "inactive") {
        mediaRecorderRef.current.stop();
      }
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
      if (mediaStreamRef.current) {
        mediaStreamRef.current.getTracks().forEach((track) => track.stop());
      }
      if (durationIntervalRef.current) {
        clearInterval(durationIntervalRef.current);
      }
    };
  }, []);

  return {
    state,
    duration,
    startRecording,
    pauseRecording,
    resumeRecording,
    stopRecording,
    isConnected,
  };
}
