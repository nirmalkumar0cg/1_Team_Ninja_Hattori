import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { prisma } from '@/lib/prisma';
import {
  SESSION_COOKIE_NAME,
  getSessionCookieOptions,
  signSessionToken,
  type StaffRole,
} from '@/lib/auth';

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
    const email =
      typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
    const password = typeof body.password === 'string' ? body.password : '';

    if (!email || !password) {
      return NextResponse.json(
        { error: 'Enter both email and password.' },
        { status: 400 },
      );
    }

    const found = await withColdWakeRetry(() =>
      prisma.user.findUnique({ where: { email } }),
    );
    if (!found) {
      return NextResponse.json(
        { error: 'Invalid email or password.' },
        { status: 401 },
      );
    }

    const valid = await bcrypt.compare(password, found.passwordHash);
    if (!valid) {
      return NextResponse.json(
        { error: 'Invalid email or password.' },
        { status: 401 },
      );
    }

    const user = {
      id: found.id,
      name: found.name,
      email: found.email,
      role: (found.role === 'doctor' ? 'doctor' : 'reception') as StaffRole,
    };

    const token = await signSessionToken(user);
    const response = NextResponse.json({ user }, { status: 200 });
    response.cookies.set(SESSION_COOKIE_NAME, token, getSessionCookieOptions());
    return response;
  } catch {
    return NextResponse.json(
      { error: 'Unable to sign in right now. Check database connectivity.' },
      { status: 500 },
    );
  }
}
