import { Server as HTTPServer } from "http";
import { Server as SocketIOServer, Socket } from "socket.io";
import { prisma } from "../lib/prisma";
import { transcribeAudio, generateSummary } from "../lib/gemini";
import { transcribeAudioBuffer } from "../lib/assemblyai";
import { audioChunkSchema } from "../lib/validations";

/**
 * Socket.io server for real-time audio streaming and transcription
 * Handles chunked audio data with incremental transcription
 */
export class SocketServer {
  private io: SocketIOServer;
  private activeTranscriptions: Map<string, { context: string; lastSequence: number }>;
  private audioBuffers: Map<string, Buffer[]>; // Store audio chunks per session

  constructor(server: HTTPServer) {
    this.io = new SocketIOServer(server, {
      cors: {
        origin: process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000",
        methods: ["GET", "POST"],
      },
      maxHttpBufferSize: 5e6, // 5MB for audio chunks
    });

    this.activeTranscriptions = new Map();
    this.audioBuffers = new Map();
    this.setupListeners();
  }

  private setupListeners() {
    this.io.on("connection", (socket: Socket) => {
      console.log(`Client connected: ${socket.id}`);

      socket.on("disconnect", () => {
        console.log(`Client disconnected: ${socket.id}`);
      });

      /**
       * Handle incoming audio chunks - accumulate for final transcription
       */
      socket.on("audio:transcribe", async (data) => {
        try {
          const { sessionId, sequence, audioData, timestamp } = data;

          console.log("🎤 Received audio chunk:", {
            sessionId,
            sequence,
            audioSize: audioData?.length,
            timestamp,
          });

          // Validate sessionId
          if (!sessionId || sessionId.trim() === "") {
            throw new Error("Invalid sessionId: sessionId cannot be empty");
          }

          // Verify session exists
          const session = await prisma.recordingSession.findUnique({
            where: { id: sessionId },
          });

          if (!session) {
            throw new Error(`Session ${sessionId} not found`);
          }

          // Convert base64 to buffer and accumulate
          const audioBuffer = Buffer.from(audioData, "base64");
          
          if (!this.audioBuffers.has(sessionId)) {
            this.audioBuffers.set(sessionId, []);
          }
          this.audioBuffers.get(sessionId)!.push(audioBuffer);

          // Update session duration
          await prisma.recordingSession.update({
            where: { id: sessionId },
            data: { duration: Math.floor(timestamp) },
          });

          console.log(`📦 Buffered chunk ${sequence} (${audioBuffer.length} bytes)`);
        } catch (error) {
          console.error("❌ Error processing audio chunk:", error);
          socket.emit("error", {
            message: "Failed to process audio chunk",
            error: error instanceof Error ? error.message : "Unknown error",
          });
        }
      });

      /**
       * Handle incoming text transcriptions from client-side Web Speech API
       */
      socket.on("transcription:text", async (data) => {
        try {
          const { sessionId, sequence, transcript, timestamp } = data;

          console.log("Received transcription:text", { sessionId, sequence });

          // Verify session exists
          const session = await prisma.recordingSession.findUnique({
            where: { id: sessionId },
          });

          if (!session) {
            throw new Error(`Session ${sessionId} not found`);
          }

          // Save chunk to database
          await prisma.chunk.create({
            data: {
              sessionId,
              sequence,
              transcript,
              timestamp,
            },
          });

          // Update session duration
          await prisma.recordingSession.update({
            where: { id: sessionId },
            data: { duration: Math.floor(timestamp) },
          });

          // Emit transcription result back to client
          socket.emit("transcription:chunk", {
            sessionId,
            sequence,
            transcript,
            timestamp,
          });

          console.log(`Saved transcription chunk ${sequence} for session ${sessionId}`);
        } catch (error) {
          console.error("Error processing transcription:", error);
          socket.emit("error", {
            message: "Failed to process transcription",
            error: error instanceof Error ? error.message : "Unknown error",
          });
        }
      });

      /**
       * Handle incoming audio chunks for transcription
       */
      socket.on("audio:chunk", async (data) => {
        try {
          // Log incoming data for debugging
          console.log("Received audio:chunk", { 
            hasSessionId: !!data?.sessionId, 
            sessionId: data?.sessionId,
            sequence: data?.sequence 
          });

          const validated = audioChunkSchema.parse(data);
          const { sessionId, sequence, audioData, timestamp } = validated;

          // Validate sessionId is not empty
          if (!sessionId || sessionId.trim() === "") {
            throw new Error("Invalid sessionId: sessionId cannot be empty");
          }

          // Emit processing status
          socket.emit("session:status", {
            sessionId,
            status: "RECORDING",
            message: `Processing chunk ${sequence}...`,
          });

          // Verify session exists in database
          const session = await prisma.recordingSession.findUnique({
            where: { id: sessionId },
          });

          if (!session) {
            throw new Error(`Session ${sessionId} not found`);
          }

          // Get or initialize transcription context
          let transcriptionState = this.activeTranscriptions.get(sessionId);
          if (!transcriptionState) {
            transcriptionState = { context: "", lastSequence: 0 };
            this.activeTranscriptions.set(sessionId, transcriptionState);
          }

          // For tab/screen audio transcription
          // Note: Since Gemini API doesn't handle audio well and Web Speech API 
          // only works with microphone, we provide a placeholder for tab/screen audio
          // In production, integrate a proper speech-to-text service like:
          // - Google Cloud Speech-to-Text
          // - AWS Transcribe
          // - AssemblyAI
          // - Deepgram
          const transcript = audioData 
            ? `[Tab/Screen Audio - Chunk ${sequence}] Audio captured at ${timestamp}s. Integrate a speech-to-text service for automatic transcription.`
            : await transcribeAudio();

          // Save chunk to database
          await prisma.chunk.create({
            data: {
              sessionId,
              sequence,
              transcript,
              timestamp,
            },
          });

          // Update context for next chunk
          transcriptionState.context = transcript;
          transcriptionState.lastSequence = sequence;

          // Update session duration
          await prisma.recordingSession.update({
            where: { id: sessionId },
            data: { duration: Math.floor(timestamp) },
          });

          // Emit transcription result
          socket.emit("transcription:chunk", {
            sessionId,
            sequence,
            transcript,
            timestamp,
          });

          console.log(`Transcribed chunk ${sequence} for session ${sessionId}`);
        } catch (error) {
          console.error("Error processing audio chunk:", error);
          socket.emit("error", {
            message: "Failed to process audio chunk",
            error: error instanceof Error ? error.message : "Unknown error",
          });
        }
      });

      /**
       * Handle session pause
       */
      socket.on("session:pause", async (data) => {
        try {
          const { sessionId } = data;

          await prisma.recordingSession.update({
            where: { id: sessionId },
            data: { status: "PAUSED" },
          });

          socket.emit("session:status", {
            sessionId,
            status: "PAUSED",
            message: "Recording paused",
          });

          console.log(`Session ${sessionId} paused`);
        } catch (error) {
          console.error("Error pausing session:", error);
          socket.emit("error", { message: "Failed to pause session" });
        }
      });

      /**
       * Handle session resume
       */
      socket.on("session:resume", async (data) => {
        try {
          const { sessionId } = data;

          await prisma.recordingSession.update({
            where: { id: sessionId },
            data: { status: "RECORDING" },
          });

          socket.emit("session:status", {
            sessionId,
            status: "RECORDING",
            message: "Recording resumed",
          });

          console.log(`Session ${sessionId} resumed`);
        } catch (error) {
          console.error("Error resuming session:", error);
          socket.emit("error", { message: "Failed to resume session" });
        }
      });

      /**
       * Handle session stop and post-processing
       */
      socket.on("session:stop", async (data) => {
        try {
          const { sessionId } = data;

          // Update status to processing
          await prisma.recordingSession.update({
            where: { id: sessionId },
            data: { status: "PROCESSING" },
          });

          socket.emit("session:status", {
            sessionId,
            status: "PROCESSING",
            message: "Transcribing complete recording...",
          });

          // Get accumulated audio buffers
          const buffers = this.audioBuffers.get(sessionId);
          let fullTranscript = "";

          if (buffers && buffers.length > 0) {
            console.log(`🎬 Transcribing complete recording: ${buffers.length} chunks`);

            // Combine all audio chunks into single buffer
            const completeAudio = Buffer.concat(buffers);
            console.log(`📦 Total audio size: ${completeAudio.length} bytes`);

            // Transcribe the complete recording
            fullTranscript = await transcribeAudioBuffer(completeAudio, "audio/webm");

            // Clean up buffers
            this.audioBuffers.delete(sessionId);
          } else {
            console.warn(`⚠️ No audio buffers found for session ${sessionId}`);
            
            // For microphone recordings (Web Speech API), fetch chunks from database
            const chunks = await prisma.chunk.findMany({
              where: { sessionId },
              orderBy: { sequence: 'asc' },
            });
            
            if (chunks.length > 0) {
              fullTranscript = chunks.map(chunk => chunk.transcript).join(' ');
              console.log(`✅ Assembled transcript from ${chunks.length} chunks (${fullTranscript.length} chars)`);
            } else {
              console.warn(`⚠️ No chunks found for session ${sessionId}`);
            }
          }

          // Generate AI summary
          const summary = await generateSummary(fullTranscript);

          // Update session with final data
          await prisma.recordingSession.update({
            where: { id: sessionId },
            data: {
              transcript: fullTranscript,
              summary,
              status: "COMPLETED",
              completedAt: new Date(),
            },
          });

          // Clean up active transcription state
          this.activeTranscriptions.delete(sessionId);
          this.audioBuffers.delete(sessionId);

          socket.emit("session:completed", {
            sessionId,
            transcript: fullTranscript,
            summary,
          });

          console.log(`✅ Session ${sessionId} completed`);
        } catch (error) {
          console.error("Error stopping session:", error);

          // Update session status to failed
          if (data.sessionId) {
            await prisma.recordingSession.update({
              where: { id: data.sessionId },
              data: { status: "FAILED" },
            });
          }

          socket.emit("error", { message: "Failed to process session" });
        }
      });
    });

    console.log("Socket.io server initialized");
  }

  public getIO(): SocketIOServer {
    return this.io;
  }
}
