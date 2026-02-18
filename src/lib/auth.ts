// src/lib/auth.ts
import argon2 from 'argon2';

/**
 * Hashes a plain text password using Argon2 (Standard for 2025)
 */
export async function hashPassword(password: string): Promise<string> {
  try {
    return await argon2.hash(password, {
      type: argon2.argon2id,
      memoryCost: 2 ** 16,
      timeCost: 3,
      parallelism: 1,
    });
  } catch (err) {
    throw new Error('Password hashing failed');
  }
}

/**
 * Verifies if a plain text password matches the stored hash
 */
export async function verifyPassword(hash: string, plain: string): Promise<boolean> {
  try {
    return await argon2.verify(hash, plain);
  } catch (err) {
    return false;
  }
}