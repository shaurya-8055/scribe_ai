import { GoogleGenerativeAI } from "@google/generative-ai";

if (!process.env.GEMINI_API_KEY) {
  console.warn("⚠️  GEMINI_API_KEY is not set. Transcription will fail until configured.");
}

// Mock mode for testing when API quota is exceeded
const MOCK_MODE = process.env.GEMINI_MOCK_MODE === "true";

if (MOCK_MODE) {
  console.warn("🧪 GEMINI_MOCK_MODE enabled - using simulated transcription");
}

/**
 * Google Gemini AI client for transcription and summarization
 */
const genAI = process.env.GEMINI_API_KEY 
  ? new GoogleGenerativeAI(process.env.GEMINI_API_KEY)
  : null;

/**
 * Transcribe audio chunk using Gemini API
 * Note: Gemini's audio support is limited, so we use client-side Web Speech API instead
 * This function is kept for compatibility but returns a placeholder
 * @param audioData - Base64 encoded audio data
 * @param context - Previous transcript context for continuity
 * @returns Transcribed text
 */
export async function transcribeAudio(): Promise<string> {
  // For now, return a placeholder since actual transcription happens client-side
  // This avoids Gemini API issues with audio format
  return "[Transcription processed client-side]";
}

/**
 * Generate meeting summary using Gemini API
 * @param transcript - Full meeting transcript
 * @returns Summary with key points, action items, and decisions
 */
export async function generateSummary(transcript: string): Promise<string> {
  if (!genAI && !MOCK_MODE) {
    throw new Error("GEMINI_API_KEY is not configured");
  }
  
  // Mock mode for testing
  if (MOCK_MODE) {
    return `Meeting Summary

Key Points:
- Discussed project progress and timelines
- Reviewed technical requirements and architecture
- Identified potential blockers and mitigation strategies

Action Items:
- Complete database schema design by end of week
- Schedule follow-up meeting with stakeholders
- Prepare technical documentation for review

Decisions Made:
- Approved the use of TypeScript for the project
- Agreed on weekly sprint cycles
- Confirmed deployment strategy

Participants:
Multiple speakers detected throughout the recording.`;
  }
  
  try {
    if (!genAI) {
      throw new Error("GEMINI_API_KEY is not configured");
    }
    
    const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash-lite" });

    const prompt = `Analyze this meeting transcript and provide a comprehensive summary:

${transcript}

Please provide:
1. **Key Points**: Main topics and discussions
2. **Action Items**: Tasks and responsibilities identified
3. **Decisions Made**: Important conclusions or agreements
4. **Participants**: Identified speakers (if detectable)

Format the response in clear sections with bullet points.`;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    return response.text().trim();
  } catch (error) {
    console.error("Gemini summary error:", error);
    throw new Error("Failed to generate summary");
  }
}
