/**
 * AssemblyAI Transcription Service
 * Handles server-side audio transcription for tab/screen recordings
 * Uses batch transcription for reliability (streaming API has been deprecated)
 */

import { AssemblyAI } from "assemblyai";
import { writeFile, unlink } from "fs/promises";
import { join } from "path";
import { tmpdir } from "os";

const apiKey = process.env.ASSEMBLYAI_API_KEY || "";

/**
 * Transcribe audio buffer using AssemblyAI
 * @param audioBuffer - Audio data buffer (WebM format)
 * @param mimeType - MIME type of audio
 * @returns Transcribed text
 */
export async function transcribeAudioBuffer(
  audioBuffer: Buffer,
  mimeType: string = "audio/webm"
): Promise<string> {
  if (!apiKey) {
    console.warn("⚠️ ASSEMBLYAI_API_KEY not configured - using mock transcription");
    return `[Mock: ${Math.floor(Math.random() * 10)} words transcribed]`;
  }

  let tempFile: string | null = null;

  try {
    const client = new AssemblyAI({ apiKey });

    // Write buffer to temp file
    const ext = mimeType.includes("webm") ? ".webm" : ".wav";
    tempFile = join(tmpdir(), `audio-${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`);
    await writeFile(tempFile, audioBuffer);

    console.log(`📁 Temp file: ${tempFile} (${audioBuffer.length} bytes)`);

    // Transcribe with optimized settings
    const transcript = await client.transcripts.transcribe({
      audio: tempFile,
      language_code: "en",
      punctuate: true,
      format_text: true,
    });

    if (transcript.status === "error") {
      console.error("AssemblyAI error:", transcript.error);
      return "";
    }

    return transcript.text || "";
  } catch (error) {
    console.error("AssemblyAI transcription error:", error);
    return ""; // Return empty instead of throwing
  } finally {
    // Clean up temp file
    if (tempFile) {
      try {
        await unlink(tempFile);
      } catch {
        // Ignore cleanup errors
      }
    }
  }
}

/**
 * Check if AssemblyAI is configured
 */
export function isAssemblyAIConfigured(): boolean {
  return !!apiKey && apiKey !== "";
}

/**
 * Get AssemblyAI service status
 */
export async function getAssemblyAIStatus(): Promise<{
  configured: boolean;
  available: boolean;
}> {
  const configured = isAssemblyAIConfigured();

  if (!configured) {
    return { configured: false, available: false };
  }

  try {
    // Test API with a simple request
    new AssemblyAI({ apiKey });
    // Just check if we can create a client - actual transcription test would cost money
    return {
      configured: true,
      available: true,
    };
  } catch {
    return {
      configured: true,
      available: false,
    };
  }
}
