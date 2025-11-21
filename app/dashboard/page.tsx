"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

interface Session {
  id: string;
  title: string;
  status: string;
  audioSource: string;
  duration: number;
  createdAt: string;
  completedAt: string | null;
}

export default function DashboardPage() {
  const [sessions, setSessions] = useState<Session[]>([]);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    fetchSessions();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const fetchSessions = async () => {
    try {
      const response = await fetch("/api/sessions");
      if (!response.ok) {
        if (response.status === 401) {
          router.push("/auth/signin");
          return;
        }
        throw new Error("Failed to fetch sessions");
      }
      const data = await response.json();
      setSessions(data.sessions);
    } catch (error) {
      console.error("Error fetching sessions:", error);
    } finally {
      setLoading(false);
    }
  };

  const formatDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "COMPLETED":
        return "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400";
      case "RECORDING":
        return "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400";
      case "PROCESSING":
        return "bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400";
      case "PAUSED":
        return "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400";
      default:
        return "bg-slate-100 text-slate-700 dark:bg-slate-700/30 dark:text-slate-400";
    }
  };

  return (
    <div className="min-h-screen bg-[#f6f7f8] dark:bg-[#101922]">
      {/* Header */}
      <header className="border-b border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex justify-between items-center">
            <h1 className="text-2xl font-bold text-slate-800 dark:text-slate-200">Dashboard</h1>
            <Link
              href="/record"
              className="px-4 h-10 flex items-center justify-center rounded-lg bg-[#137fec] text-white hover:bg-[#137fec]/90 text-sm font-bold transition-colors"
            >
              + New Recording
            </Link>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h2 className="text-xl font-bold text-slate-800 dark:text-slate-200 mb-6">
            Your Recording Sessions
          </h2>

          {loading ? (
            <div className="text-center py-12">
              <div className="animate-spin rounded-full h-12 w-12 border-4 border-slate-200 dark:border-slate-700 border-t-[#137fec] mx-auto"></div>
              <p className="mt-4 text-slate-600 dark:text-slate-400">Loading sessions...</p>
            </div>
          ) : sessions.length === 0 ? (
            <div className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800/50 p-12 text-center">
              <p className="text-slate-600 dark:text-slate-400 mb-4">No recording sessions yet</p>
              <Link
                href="/record"
                className="inline-flex px-4 h-10 items-center justify-center rounded-lg bg-[#137fec] text-white hover:bg-[#137fec]/90 text-sm font-bold transition-colors"
              >
                Start Your First Recording
              </Link>
            </div>
          ) : (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {sessions.map((session) => (
                <Link
                  key={session.id}
                  href={`/sessions/${session.id}`}
                  className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800/50 p-6 hover:border-[#137fec] dark:hover:border-[#137fec] transition-all"
                >
                  <div className="flex justify-between items-start mb-4">
                    <h3 className="text-lg font-bold text-slate-800 dark:text-slate-200 truncate">
                      {session.title}
                    </h3>
                    <span
                      className={`px-2 py-1 text-xs font-bold rounded-full ${getStatusColor(session.status)}`}
                    >
                      {session.status}
                    </span>
                  </div>

                  <div className="space-y-2 text-sm text-slate-600 dark:text-slate-400">
                    <div className="flex justify-between">
                      <span>Source:</span>
                      <span className="font-medium text-slate-800 dark:text-slate-200">
                        {session.audioSource.replace("_", " ")}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span>Duration:</span>
                      <span className="font-medium text-slate-800 dark:text-slate-200">{formatDuration(session.duration)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Created:</span>
                      <span className="font-medium text-slate-800 dark:text-slate-200">
                        {new Date(session.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
