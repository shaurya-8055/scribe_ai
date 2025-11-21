import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { createSessionSchema } from "@/lib/validations";
import { verify } from "jsonwebtoken";

const JWT_SECRET = process.env.BETTER_AUTH_SECRET || "default-secret";

async function getUserFromRequest(req: NextRequest) {
  const token = req.cookies.get("auth-token")?.value;
  if (!token) return null;

  try {
    const decoded = verify(token, JWT_SECRET) as { userId: string };
    return decoded;
  } catch {
    return null;
  }
}

/**
 * GET /api/sessions - Retrieve all sessions for the authenticated user
 */
export async function GET(req: NextRequest) {
  try {
    const user = await getUserFromRequest(req);

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const sessions = await prisma.recordingSession.findMany({
      where: { userId: user.userId },
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        title: true,
        status: true,
        audioSource: true,
        duration: true,
        createdAt: true,
        completedAt: true,
        transcript: true,
        summary: true,
      },
    });

    return NextResponse.json({ sessions });
  } catch (error) {
    console.error("Error fetching sessions:", error);
    return NextResponse.json({ error: "Failed to fetch sessions" }, { status: 500 });
  }
}

/**
 * POST /api/sessions - Create a new recording session
 */
export async function POST(req: NextRequest) {
  try {
    const user = await getUserFromRequest(req);

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    console.log("Received body:", body);
    console.log("audioSource type:", typeof body.audioSource, "value:", body.audioSource);
    
    const validated = createSessionSchema.parse(body);
    console.log("Validated:", validated);

    const newSession = await prisma.recordingSession.create({
      data: {
        userId: user.userId,
        title: validated.title || `Recording ${new Date().toLocaleDateString()}`,
        audioSource: validated.audioSource,
        status: "RECORDING",
      },
    });

    return NextResponse.json({ session: newSession }, { status: 201 });
  } catch (error) {
    console.error("Error creating session:", error);
    if (error instanceof Error && 'issues' in error) {
      console.log("Zod validation error details:", JSON.stringify((error as { issues: unknown }).issues, null, 2));
    }
    return NextResponse.json({ error: "Failed to create session" }, { status: 500 });
  }
}
