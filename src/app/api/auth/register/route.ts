// src/app/api/auth/register/route.ts
import { NextResponse } from 'next/server';
// Use the @ symbol to find the folder instantly
import { prisma } from '@/lib/prisma';
import { hashPassword } from '@/lib/auth';
import { registerSchema } from '@/lib/validations';

export async function POST(request: Request) {
  try {
    // 1. Read the data sent by the user
    const body = await request.json();

    // 2. Validate the data (Zod)
    const validation = registerSchema.safeParse(body);
    if (!validation.success) {
      return NextResponse.json({ error: validation.error.flatten() }, { status: 400 });
    }

    const { email, password, fullName, phone } = validation.data;

    // 3. Check if user already exists
    const existingUser = await prisma.user.findUnique({
      where: { email },
    });

    if (existingUser) {
      return NextResponse.json({ error: "User already exists" }, { status: 400 });
    }

    // 4. Hash the password (Security)
    const hashedPassword = await hashPassword(password);

    // 5. Create the user in the database
    const newUser = await prisma.user.create({
      data: {
        email,
        fullName,
        phone,
        passwordHash: hashedPassword,
        role: 'CUSTOMER', // Default role
      },
    });

    // 6. Return success (Exclude password from response)
    const { passwordHash, ...userWithoutPassword } = newUser;
    
    return NextResponse.json({ 
      message: "User created successfully", 
      user: userWithoutPassword 
    }, { status: 201 });

  } catch (error) {
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}