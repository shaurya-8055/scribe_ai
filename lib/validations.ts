import { z } from "zod";

/**
 * Validation schemas for API requests and WebSocket messages
 */

export const signUpSchema = z.object({
  email: z.string().email("Invalid email address"),
  password: z.string().min(8, "Password must be at least 8 characters"),
  name: z.string().min(1, "Name is required").optional(),
});

export const signInSchema = z.object({
  email: z.string().email("Invalid email address"),
  password: z.string().min(1, "Password is required"),
});

export const createSessionSchema = z.object({
  title: z.string().optional(),
  audioSource: z.enum(["MICROPHONE", "TAB_SHARE", "SCREEN_SHARE"], {
    message: "Audio source must be MICROPHONE, TAB_SHARE, or SCREEN_SHARE"
  }),
});

export const audioChunkSchema = z.object({
  sessionId: z.string().min(1, "Session ID is required"),
  sequence: z.number().int().positive(),
  audioData: z.string().optional(), // Optional since we use client-side transcription
  timestamp: z.number().int().nonnegative(),
});

export const sessionStateSchema = z.object({
  sessionId: z.string(),
  status: z.enum(["RECORDING", "PAUSED", "PROCESSING", "COMPLETED", "FAILED"]),
});

export type SignUpInput = z.infer<typeof signUpSchema>;
export type SignInInput = z.infer<typeof signInSchema>;
export type CreateSessionInput = z.infer<typeof createSessionSchema>;
export type AudioChunkInput = z.infer<typeof audioChunkSchema>;
export type SessionStateInput = z.infer<typeof sessionStateSchema>;
