import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import bcrypt from "bcryptjs";
import { sign, verify } from "jsonwebtoken";

const JWT_SECRET = process.env.BETTER_AUTH_SECRET || "default-secret";

/**
 * POST /api/auth/sign-up - Create new user account
 */
export async function POST(req: NextRequest) {
  try {
    const url = new URL(req.url);
    const pathname = url.pathname;

    if (pathname.includes("/sign-up")) {
      const body = await req.json();
      const { email, password, name } = body;

      // Check if user exists
      const existingUser = await prisma.user.findUnique({
        where: { email },
      });

      if (existingUser) {
        return NextResponse.json({ error: "User already exists" }, { status: 400 });
      }

      // Hash password
      const hashedPassword = await bcrypt.hash(password, 10);

      // Create user
      const user = await prisma.user.create({
        data: {
          email,
          password: hashedPassword,
          name,
        },
      });

      return NextResponse.json({ success: true, userId: user.id }, { status: 201 });
    }

    if (pathname.includes("/sign-in")) {
      const body = await req.json();
      const { email, password } = body;

      // Find user
      const user = await prisma.user.findUnique({
        where: { email },
      });

      if (!user) {
        return NextResponse.json({ error: "Invalid credentials" }, { status: 401 });
      }

      // Verify password
      const validPassword = await bcrypt.compare(password, user.password);

      if (!validPassword) {
        return NextResponse.json({ error: "Invalid credentials" }, { status: 401 });
      }

      // Create session token
      const token = sign({ userId: user.id, email: user.email }, JWT_SECRET, {
        expiresIn: "7d",
      });

      // Create session in database
      await prisma.authSession.create({
        data: {
          userId: user.id,
          token,
          expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
        },
      });

      const response = NextResponse.json({
        success: true,
        user: { id: user.id, email: user.email, name: user.name },
      });

      // Set cookie
      response.cookies.set("auth-token", token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        maxAge: 7 * 24 * 60 * 60,
      });

      return response;
    }

    if (pathname.includes("/sign-out")) {
      const token = req.cookies.get("auth-token")?.value;

      if (token) {
        await prisma.authSession.deleteMany({
          where: { token },
        });
      }

      const response = NextResponse.json({ success: true });
      response.cookies.delete("auth-token");
      return response;
    }

    return NextResponse.json({ error: "Not found" }, { status: 404 });
  } catch (error) {
    console.error("Auth error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function GET(req: NextRequest) {
  try {
    const url = new URL(req.url);
    const pathname = url.pathname;

    if (pathname.includes("/session")) {
      const token = req.cookies.get("auth-token")?.value;

      if (!token) {
        return NextResponse.json({ user: null });
      }

      try {
        // Token verification (decoded not used but validates token)
        verify(token, JWT_SECRET) as { userId: string; email: string };

        const session = await prisma.authSession.findFirst({
          where: {
            token,
            expiresAt: { gt: new Date() },
          },
          include: { user: true },
        });

        if (!session) {
          return NextResponse.json({ user: null });
        }

        return NextResponse.json({
          user: {
            id: session.user.id,
            email: session.user.email,
            name: session.user.name,
          },
        });
      } catch {
        // Token validation failed
        return NextResponse.json({ user: null });
      }
    }

    return NextResponse.json({ error: "Not found" }, { status: 404 });
  } catch (error) {
    console.error("Auth error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
