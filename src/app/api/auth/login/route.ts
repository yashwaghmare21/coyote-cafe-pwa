import { NextResponse } from 'next/server';
// Use the @ symbol to find the folder instantly
// Correct imports for LOGIN
import { prisma } from '@/lib/prisma';
import { verifyPassword } from '@/lib/auth';       // changed from hashPassword
import { loginSchema } from '@/lib/validations';   // changed from registerSchema
export async function POST(request: Request) {
  try {
    const body = await request.json();
    const validation = loginSchema.safeParse(body);

    if (!validation.success) return NextResponse.json({ error: "Invalid input" }, { status: 400 });

    const user = await prisma.user.findUnique({ where: { email: validation.data.email } });
    if (!user) return NextResponse.json({ error: "Invalid credentials" }, { status: 401 });

    const isValid = await verifyPassword(user.passwordHash, validation.data.password);
    if (!isValid) return NextResponse.json({ error: "Invalid credentials" }, { status: 401 });

    return NextResponse.json({ message: "Login successful", user: { id: user.id, email: user.email } });
  } catch (error) {
    return NextResponse.json({ error: "Error" }, { status: 500 });
  }
}