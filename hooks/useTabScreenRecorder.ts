"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import { useSocket } from "./useSocket";

export type AudioSource = "tab" | "screen";
export type RecordingState = "idle" | "recording" | "paused" | "processing";

interface TranscriptionChunk {
  sequence: number;
  transcript: string;
  timestamp: number;
}

interface UseTabScreenRecorderOptions {
  sessionId: string;
  audioSource: AudioSource;
  onTranscription?: (chunk: TranscriptionChunk) => void;
  onError?: (error: Error) => void;
}

/**
 * Tab/Screen recorder with server-side AssemblyAI transcription
 * Captures audio via MediaRecorder and sends to server for real transcription
 */
export function useTabScreenRecorder({
  sessionId,
  audioSource,
  onTranscription,
  onError,
}: UseTabScreenRecorderOptions) {
  const { socket, isConnected } = useSocket();
  const [state, setState] = useState<RecordingState>("idle");
  const [duration, setDuration] = useState(0);

  const mediaStreamRef = useRef<MediaStream | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const sequenceRef = useRef(0);
  const startTimeRef = useRef<number>(0);
  const durationIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const sessionIdRef = useRef<string>(sessionId);
  const isRecordingRef = useRef<boolean>(false);

  useEffect(() => {
    sessionIdRef.current = sessionId;
  }, [sessionId]);

  /**
   * Initialize tab/screen media stream
   */
  const initMediaStream = async (): Promise<MediaStream> => {
    try {
      const stream = await navigator.mediaDevices.getDisplayMedia({
        video: true,
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          sampleRate: 44100,
        } as MediaTrackConstraints,
      });

      if (stream.getAudioTracks().length === 0) {
        throw new Error(
          audioSource === "tab"
            ? "No audio captured. Select 'Share audio' in the dialog."
            : "No system audio captured. Select 'Share system audio'."
        );
      }

      console.log("✅ Audio tracks captured:", stream.getAudioTracks().length);
      return stream;
    } catch (error) {
      throw new Error(`Failed to access ${audioSource}: ${error}`);
    }
  };

  /**
   * Setup MediaRecorder to capture and send audio chunks for transcription
   */
  const setupMediaRecorder = (stream: MediaStream) => {
    try {
      // Extract audio track
      const audioTrack = stream.getAudioTracks()[0];
      const audioStream = new MediaStream([audioTrack]);

      // Create MediaRecorder
      const mimeType = MediaRecorder.isTypeSupported("audio/webm;codecs=opus")
        ? "audio/webm;codecs=opus"
        : "audio/webm";

      const mediaRecorder = new MediaRecorder(audioStream, {
        mimeType,
        audioBitsPerSecond: 128000,
      });

      mediaRecorderRef.current = mediaRecorder;

      // Handle audio data
      mediaRecorder.ondataavailable = async (event) => {
        if (event.data.size > 0 && isRecordingRef.current) {
          const currentSessionId = sessionIdRef.current;
          if (currentSessionId && currentSessionId !== "pending") {
            sequenceRef.current++;
            const timestamp = Math.floor((Date.now() - startTimeRef.current) / 1000);

            // Convert blob to base64
            const reader = new FileReader();
            reader.onloadend = () => {
              const base64Audio = (reader.result as string).split(",")[1];

              console.log("📤 Sending audio to AssemblyAI:", {
                sessionId: currentSessionId,
                sequence: sequenceRef.current,
                size: event.data.size,
                timestamp,
              });

              // Send to server for AssemblyAI transcription
              socket?.emit("audio:transcribe", {
                sessionId: currentSessionId,
                sequence: sequenceRef.current,
                audioData: base64Audio,
                mimeType,
                timestamp,
              });
            };
            reader.readAsDataURL(event.data);
          }
        }
      };

      mediaRecorder.onerror = (error) => {
        console.error("MediaRecorder error:", error);
        onError?.(new Error("Recording error occurred"));
      };

      // Capture audio every 5 seconds for transcription
      mediaRecorder.start(5000);
      console.log("🎙️ MediaRecorder started (5-second chunks for AssemblyAI)");
    } catch (error) {
      console.error("Error setting up MediaRecorder:", error);
      throw error;
    }
  };

  const startRecording = useCallback(async () => {
    if (!isConnected || !socket) {
      onError?.(new Error("Socket not connected"));
      return;
    }

    try {
      const stream = await initMediaStream();
      mediaStreamRef.current = stream;

      sequenceRef.current = 0;
      startTimeRef.current = Date.now();

      setupMediaRecorder(stream);

      setState("recording");
      isRecordingRef.current = true;

      durationIntervalRef.current = setInterval(() => {
        setDuration((d) => d + 1);
      }, 1000);

      console.log("✅ Recording started with AssemblyAI transcription");
    } catch (error) {
      console.error("Error starting recording:", error);
      onError?.(error as Error);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isConnected, socket, audioSource, onError]);

  const pauseRecording = useCallback(() => {
    setState("paused");
    isRecordingRef.current = false;

    if (durationIntervalRef.current) clearInterval(durationIntervalRef.current);

    if (mediaRecorderRef.current && mediaRecorderRef.current.state === "recording") {
      mediaRecorderRef.current.pause();
    }

    socket?.emit("session:pause", { sessionId: sessionIdRef.current });
    console.log("⏸️ Recording paused");
  }, [socket]);

  const resumeRecording = useCallback(() => {
    setState("recording");
    isRecordingRef.current = true;

    durationIntervalRef.current = setInterval(() => {
      setDuration((d) => d + 1);
    }, 1000);

    if (mediaRecorderRef.current && mediaRecorderRef.current.state === "paused") {
      mediaRecorderRef.current.resume();
    }

    socket?.emit("session:resume", { sessionId: sessionIdRef.current });
    console.log("▶️ Recording resumed");
  }, [socket]);

  const stopRecording = useCallback(() => {
    setState("processing");
    isRecordingRef.current = false;

    if (durationIntervalRef.current) clearInterval(durationIntervalRef.current);

    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== "inactive") {
      mediaRecorderRef.current.stop();
    }

    if (mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach((t) => t.stop());
    }

    socket?.emit("session:stop", { sessionId: sessionIdRef.current });
    console.log("⏹️ Recording stopped");
  }, [socket]);

  useEffect(() => {
    if (!socket) return;

    // Handle transcription chunks
    socket.on("transcription:chunk", (data) => {
      console.log("📥 Received transcription:", data);
      onTranscription?.(data);
    });

    socket.on("session:completed", () => setState("idle"));

    return () => {
      socket.off("transcription:chunk");
      socket.off("session:completed");
    };
  }, [socket, onTranscription]);

  useEffect(() => {
    return () => {
      if (mediaRecorderRef.current && mediaRecorderRef.current.state !== "inactive") {
        mediaRecorderRef.current.stop();
      }
      if (mediaStreamRef.current) {
        mediaStreamRef.current.getTracks().forEach((t) => t.stop());
      }
      if (durationIntervalRef.current) clearInterval(durationIntervalRef.current);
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
