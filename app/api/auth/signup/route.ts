import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { prisma } from '@/lib/prisma';
import {
  SESSION_COOKIE_NAME,
  getSessionCookieOptions,
  signSessionToken,
  type StaffRole,
} from '@/lib/auth';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

async function withColdWakeRetry<T>(fn: () => Promise<T>): Promise<T> {
  try {
    return await fn();
  } catch (err) {
    const msg = err instanceof Error ? err.message : '';
    if (msg.includes('P1001') || msg.includes("Can't reach database server")) {
      await new Promise((resolve) => setTimeout(resolve, 900));
      return fn();
    }
    throw err;
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const name = typeof body.name === 'string' ? body.name.trim() : '';
    const email =
      typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
    const password = typeof body.password === 'string' ? body.password : '';
    const role: StaffRole = body.role === 'doctor' ? 'doctor' : 'reception';

    if (!name || name.length < 2 || name.length > 80) {
      return NextResponse.json(
        { error: 'Enter your full name (2–80 characters).' },
        { status: 400 },
      );
    }
    if (!EMAIL_RE.test(email)) {
      return NextResponse.json(
        { error: 'Enter a valid clinic email address.' },
        { status: 400 },
      );
    }
    if (password.length < 6) {
      return NextResponse.json(
        { error: 'Password must be at least 6 characters.' },
        { status: 400 },
      );
    }

    const existing = await withColdWakeRetry(() =>
      prisma.user.findUnique({ where: { email } }),
    );
    if (existing) {
      return NextResponse.json(
        { error: 'An account with this email already exists. Try signing in.' },
        { status: 409 },
      );
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const created = await withColdWakeRetry(() =>
      prisma.user.create({
        data: { name, email, passwordHash, role },
      }),
    );

    const user = {
      id: created.id,
      name: created.name,
      email: created.email,
      role: (created.role === 'doctor' ? 'doctor' : 'reception') as StaffRole,
    };

    const token = await signSessionToken(user);
    const response = NextResponse.json({ user }, { status: 201 });
    response.cookies.set(SESSION_COOKIE_NAME, token, getSessionCookieOptions());
    return response;
  } catch {
    return NextResponse.json(
      { error: 'Unable to create account right now. Check database connectivity.' },
      { status: 500 },
    );
  }
}
