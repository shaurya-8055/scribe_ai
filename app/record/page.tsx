"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useAudioRecorder, AudioSource } from "@/hooks/useAudioRecorder";
import { useTabScreenRecorder } from "@/hooks/useTabScreenRecorder";

export default function RecordPage() {
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [audioSource, setAudioSource] = useState<AudioSource>("microphone");
  const [transcripts, setTranscripts] = useState<string[]>([]);
  const [error, setError] = useState("");
  const router = useRouter();

  // Use different hooks based on audio source
  const micRecorder = useAudioRecorder({
    sessionId: sessionId || "pending",
    audioSource: "microphone",
    onTranscription: (chunk) => {
      setTranscripts((prev) => [...prev, chunk.transcript]);
    },
    onError: (err) => {
      setError(err.message);
    },
  });

  const tabScreenRecorder = useTabScreenRecorder({
    sessionId: sessionId || "pending",
    audioSource: audioSource === "tab" ? "tab" : "screen",
    onTranscription: (chunk) => {
      setTranscripts((prev) => [...prev, chunk.transcript]);
    },
    onError: (err) => {
      setError(err.message);
    },
  });

  // Select the appropriate recorder
  const recorder = audioSource === "microphone" ? micRecorder : tabScreenRecorder;
  const { state, duration, startRecording, pauseRecording, resumeRecording, stopRecording } = recorder;

  const handleStartSession = async () => {
    try {
      // Map client-side audio source names to database enum values
      const audioSourceMap = {
        microphone: "MICROPHONE",
        tab: "TAB_SHARE",
        screen: "SCREEN_SHARE",
      } as const;

      const response = await fetch("/api/sessions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: `Recording ${new Date().toLocaleString()}`,
          audioSource: audioSourceMap[audioSource],
        }),
      });

      if (!response.ok) throw new Error("Failed to create session");

      const data = await response.json();
      const newSessionId = data.session.id;
      
      console.log("Session created:", newSessionId);
      setSessionId(newSessionId);
      setTranscripts([]);
      setError("");

      // Start recording immediately with the new session ID
      // The next render will have the correct sessionId
      await new Promise(resolve => setTimeout(resolve, 100));
      startRecording();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to start session");
    }
  };

  const handleStop = async () => {
    stopRecording();
    // Redirect to session view after a delay
    setTimeout(() => {
      if (sessionId) {
        router.push(`/sessions/${sessionId}`);
      }
    }, 2000);
  };

  const formatDuration = (seconds: number) => {
    const hrs = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    return `${hrs.toString().padStart(2, "0")}:${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  };

  return (
    <div className="min-h-screen bg-[#f6f7f8] dark:bg-[#101922]">
      {/* Header */}
      <header className="border-b border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex justify-between items-center">
            <h1 className="text-2xl font-bold text-slate-800 dark:text-slate-200">New Recording</h1>
            <button
              onClick={() => router.push("/dashboard")}
              className="text-slate-600 dark:text-slate-400 hover:text-[#137fec] dark:hover:text-[#137fec] font-medium"
            >
              ← Back to Dashboard
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {error && (
          <div className="rounded-xl border border-red-200 dark:border-red-800 bg-red-50 dark:bg-red-900/30 text-red-600 dark:text-red-400 p-4 mb-6">
            {error}
          </div>
        )}

        {/* Recording Controls */}
        <div className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800/50 p-8 mb-6">
          {state === "idle" && (
            <div className="space-y-6">
              <div>
                <label className="block text-sm font-bold text-slate-800 dark:text-slate-200 mb-3">
                  Audio Source
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <button
                    onClick={() => setAudioSource("microphone")}
                    className={`p-4 rounded-xl border-2 transition-all ${
                      audioSource === "microphone"
                        ? "border-[#137fec] bg-[#137fec]/5 dark:bg-[#137fec]/10"
                        : "border-slate-200 dark:border-slate-700 hover:border-[#137fec]"
                    }`}
                  >
                    <div className="text-center">
                      <div className="text-3xl mb-2">🎤</div>
                      <div className="font-bold text-slate-800 dark:text-slate-200">Microphone</div>
                      <div className="text-xs text-slate-600 dark:text-slate-400 mt-1">Auto-transcription</div>
                    </div>
                  </button>

                  <button
                    onClick={() => setAudioSource("tab")}
                    className={`p-4 rounded-xl border-2 transition-all ${
                      audioSource === "tab"
                        ? "border-[#137fec] bg-[#137fec]/5 dark:bg-[#137fec]/10"
                        : "border-slate-200 dark:border-slate-700 hover:border-[#137fec]"
                    }`}
                  >
                    <div className="text-center">
                      <div className="text-3xl mb-2">🖥️</div>
                      <div className="font-bold text-slate-800 dark:text-slate-200">Tab Share</div>
                      <div className="text-xs text-slate-600 dark:text-slate-400 mt-1">Google Meet, Zoom</div>
                    </div>
                  </button>

                  <button
                    onClick={() => setAudioSource("screen")}
                    className={`p-4 rounded-xl border-2 transition-all ${
                      audioSource === "screen"
                        ? "border-[#137fec] bg-[#137fec]/5 dark:bg-[#137fec]/10"
                        : "border-slate-200 dark:border-slate-700 hover:border-[#137fec]"
                    }`}
                  >
                    <div className="text-center">
                      <div className="text-3xl mb-2">📺</div>
                      <div className="font-bold text-slate-800 dark:text-slate-200">Screen Share</div>
                      <div className="text-xs text-slate-600 dark:text-slate-400 mt-1">System audio</div>
                    </div>
                  </button>
                </div>
              </div>

              {/* Info message for tab/screen sharing */}
              {(audioSource === "tab" || audioSource === "screen") && (
                <div className="rounded-xl border border-blue-200 dark:border-blue-800 bg-blue-50 dark:bg-blue-900/30 p-4">
                  <div className="flex items-start gap-3">
                    <div className="text-xl">ℹ️</div>
                    <div className="flex-1">
                      <h3 className="font-bold text-blue-900 dark:text-blue-100 mb-1">
                        {audioSource === "tab" ? "Tab Audio Capture" : "Screen Audio Capture"}
                      </h3>
                      <p className="text-sm text-blue-800 dark:text-blue-200 mb-2">
                        {audioSource === "tab" 
                          ? "You'll be asked to select a tab (like Google Meet or Zoom). Make sure to check 'Share audio' in the dialog."
                          : "You'll be asked to select a window or screen. Make sure to check 'Share system audio' or 'Share audio' in the dialog."
                        }
                      </p>
                      <p className="text-xs text-blue-700 dark:text-blue-300">
                        <strong>✨ Transcription:</strong> Audio will be captured and automatically transcribed using AssemblyAI. 
                        Full transcript will be generated when you stop the recording.
                      </p>
                    </div>
                  </div>
                </div>
              )}

              <button
                onClick={handleStartSession}
                className="w-full h-12 rounded-lg bg-[#137fec] hover:bg-[#137fec]/90 text-white font-bold transition-colors"
              >
                Start Recording
              </button>
            </div>
          )}

          {state !== "idle" && (
            <div className="space-y-6">
              {/* Duration Display */}
              <div className="text-center">
                <div className="text-5xl font-mono font-bold text-slate-800 dark:text-slate-200 mb-2">
                  {formatDuration(duration)}
                </div>
                <div className="flex items-center justify-center gap-2">
                  {state === "recording" && (
                    <>
                      <span className="flex h-3 w-3">
                        <span className="animate-ping absolute inline-flex h-3 w-3 rounded-full bg-red-400 opacity-75"></span>
                        <span className="relative inline-flex rounded-full h-3 w-3 bg-red-500"></span>
                      </span>
                      <span className="text-red-600 dark:text-red-400 font-bold">
                        Recording • Capturing audio...
                      </span>
                    </>
                  )}
                  {state === "paused" && (
                    <span className="text-yellow-600 dark:text-yellow-400 font-bold">Paused</span>
                  )}
                  {state === "processing" && (
                    <span className="text-blue-600 dark:text-blue-400 font-bold">
                      Processing • Transcribing complete audio...
                    </span>
                  )}
                </div>
              </div>

              {/* Control Buttons */}
              {state !== "processing" && (
                <div className="flex gap-4 justify-center">
                  {state === "recording" && (
                    <>
                      <button
                        onClick={pauseRecording}
                        className="h-10 px-6 rounded-lg bg-yellow-600 hover:bg-yellow-700 text-white font-bold transition-colors"
                      >
                        ⏸️ Pause
                      </button>
                      <button
                        onClick={handleStop}
                        className="h-10 px-6 rounded-lg bg-red-600 hover:bg-red-700 text-white font-bold transition-colors"
                      >
                        ⏹️ Stop
                      </button>
                    </>
                  )}

                  {state === "paused" && (
                    <>
                      <button
                        onClick={resumeRecording}
                        className="h-10 px-6 rounded-lg bg-green-600 hover:bg-green-700 text-white font-bold transition-colors"
                      >
                        ▶️ Resume
                      </button>
                      <button
                        onClick={handleStop}
                        className="h-10 px-6 rounded-lg bg-red-600 hover:bg-red-700 text-white font-bold transition-colors"
                      >
                        ⏹️ Stop
                      </button>
                    </>
                  )}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Live Transcription */}
        {transcripts.length > 0 && (
          <div className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800/50 p-6">
            <h2 className="text-xl font-bold text-slate-800 dark:text-slate-200 mb-4">
              Live Transcription
            </h2>
            <div className="space-y-3 max-h-96 overflow-y-auto">
              {transcripts.map((transcript, index) => (
                <div
                  key={index}
                  className="rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-700/50 p-4 text-slate-800 dark:text-slate-200"
                >
                  {transcript}
                </div>
              ))}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
