"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useParams } from "next/navigation";

interface SessionData {
  id: string;
  title: string;
  status: string;
  audioSource: string;
  duration: number;
  transcript: string | null;
  summary: string | null;
  createdAt: string;
  completedAt: string | null;
}

export default function SessionDetailPage() {
  const params = useParams();
  const sessionId = params.id as string;
  const [session, setSession] = useState<SessionData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const router = useRouter();

  useEffect(() => {
    fetchSession();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sessionId]);

  // Auto-reload when processing
  useEffect(() => {
    if (session?.status === "PROCESSING") {
      const interval = setInterval(() => {
        fetchSession();
      }, 2000); // Check every 2 seconds
      
      return () => clearInterval(interval);
    }
  }, [session?.status]);

  const fetchSession = async () => {
    try {
      const response = await fetch(`/api/sessions/${sessionId}`);
      if (!response.ok) {
        throw new Error("Failed to fetch session");
      }
      const data = await response.json();
      setSession(data.session);
    } catch (err) {
      setError(err instanceof Error ? err.message : "An error occurred");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!confirm("Are you sure you want to delete this session?")) return;

    try {
      const response = await fetch(`/api/sessions/${sessionId}`, {
        method: "DELETE",
      });

      if (!response.ok) throw new Error("Failed to delete session");

      router.push("/dashboard");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete session");
    }
  };

  const handleExport = () => {
    if (!session) return;

    const content = `
ScribeAI Transcript Export
===========================

Session: ${session.title}
Date: ${new Date(session.createdAt).toLocaleString()}
Duration: ${formatDuration(session.duration)}
Source: ${session.audioSource}

TRANSCRIPT
----------
${session.transcript || "No transcript available"}

SUMMARY
-------
${session.summary || "No summary available"}
    `.trim();

    const blob = new Blob([content], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${session.title.replace(/[^a-z0-9]/gi, "_").toLowerCase()}_transcript.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const formatDuration = (seconds: number) => {
    const hrs = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    if (hrs > 0) {
      return `${hrs}h ${mins}m ${secs}s`;
    }
    return `${mins}m ${secs}s`;
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#f6f7f8] dark:bg-[#101922] flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-4 border-slate-200 dark:border-slate-700 border-t-[#137fec] mx-auto"></div>
          <p className="mt-4 text-slate-600 dark:text-slate-400">Loading session...</p>
        </div>
      </div>
    );
  }

  if (error || !session) {
    return (
      <div className="min-h-screen bg-[#f6f7f8] dark:bg-[#101922] flex items-center justify-center">
        <div className="text-center">
          <p className="text-red-600 dark:text-red-400 mb-4">{error || "Session not found"}</p>
          <button
            onClick={() => router.push("/dashboard")}
            className="text-[#137fec] hover:text-[#137fec]/80 font-bold"
          >
            Back to Dashboard
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f6f7f8] dark:bg-[#101922]">
      {/* Header */}
      <header className="border-b border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div>
              <button
                onClick={() => router.push("/dashboard")}
                className="text-slate-600 dark:text-slate-400 hover:text-[#137fec] dark:hover:text-[#137fec] mb-2 block font-medium"
              >
                ← Back to Dashboard
              </button>
              <h1 className="text-2xl font-bold text-slate-800 dark:text-slate-200">{session.title}</h1>
            </div>
            <div className="flex gap-3">
              <button
                onClick={handleExport}
                className="h-10 px-4 rounded-lg bg-[#137fec] hover:bg-[#137fec]/90 text-white font-bold transition-colors"
              >
                📥 Export
              </button>
              <button
                onClick={handleDelete}
                className="h-10 px-4 rounded-lg bg-red-600 hover:bg-red-700 text-white font-bold transition-colors"
              >
                🗑️ Delete
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Session Info */}
        <div className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800/50 p-6 mb-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            <div>
              <div className="text-sm text-slate-600 dark:text-slate-400 mb-1">Status</div>
              <div className="text-lg font-bold text-slate-800 dark:text-slate-200">
                {session.status}
              </div>
            </div>
            <div>
              <div className="text-sm text-slate-600 dark:text-slate-400 mb-1">Duration</div>
              <div className="text-lg font-bold text-slate-800 dark:text-slate-200">
                {formatDuration(session.duration)}
              </div>
            </div>
            <div>
              <div className="text-sm text-slate-600 dark:text-slate-400 mb-1">Audio Source</div>
              <div className="text-lg font-bold text-slate-800 dark:text-slate-200">
                {session.audioSource.replace("_", " ")}
              </div>
            </div>
            <div>
              <div className="text-sm text-slate-600 dark:text-slate-400 mb-1">Created</div>
              <div className="text-lg font-bold text-slate-800 dark:text-slate-200">
                {new Date(session.createdAt).toLocaleDateString()}
              </div>
            </div>
          </div>
        </div>

        {/* Summary */}
        {session.summary && (
          <div className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800/50 p-6 mb-6">
            <h2 className="text-xl font-bold text-slate-800 dark:text-slate-200 mb-4">
              AI Summary
            </h2>
            <div className="prose dark:prose-invert max-w-none">
              <div className="whitespace-pre-wrap text-slate-700 dark:text-slate-300">
                {session.summary}
              </div>
            </div>
          </div>
        )}

        {/* Full Transcript */}
        {session.transcript && (
          <div className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800/50 p-6">
            <h2 className="text-xl font-bold text-slate-800 dark:text-slate-200 mb-4">
              Full Transcript
            </h2>
            <div className="rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-700/50 p-6">
              <div className="whitespace-pre-wrap text-slate-800 dark:text-slate-200 font-mono text-sm">
                {session.transcript}
              </div>
            </div>
          </div>
        )}

        {!session.transcript && !session.summary && (
          <div className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800/50 p-12 text-center">
            <p className="text-slate-600 dark:text-slate-400">
              {session.status === "PROCESSING"
                ? "Processing transcript and summary..."
                : "No transcript or summary available yet"}
            </p>
          </div>
        )}
      </main>
    </div>
  );
}
