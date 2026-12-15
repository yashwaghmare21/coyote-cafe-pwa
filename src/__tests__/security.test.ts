import { RateLimiterMemory } from 'rate-limiter-flexible';
import {
  createOrderSchema,
  createReservationSchema,
  isValidOrderTransition,
  ORDER_STATUSES,
  registerSchema,
} from '@/lib/validations';
import { consumeRateLimit, getClientIp } from '@/lib/security/rate-limit';

describe('Validation & Password Strength', () => {
  it('rejects weak passwords via zxcvbn', () => {
    for (const weak of ['password123', 'Coyote123', '12345678', 'qwertyuiop']) {
      const res = registerSchema.safeParse({
        fullName: 'Test User',
        email: 'user@example.com',
        phone: '9876543210',
        password: weak,
      });
      expect(res.success).toBe(false);
    }
  });

  it('accepts strong passphrases', () => {
    const res = registerSchema.safeParse({
      fullName: 'Test User',
      email: 'user@example.com',
      phone: '+919876543210',
      password: 'Correct-Horse-Battery-99!',
    });
    expect(res.success).toBe(true);
  });

  it('rejects tampered or malformed order items', () => {
    const validUuid = '05fce30f-ecb0-4fd1-a8dc-362c9f7be2f3';
    expect(createOrderSchema.safeParse({ items: [] }).success).toBe(false);
    expect(
      createOrderSchema.safeParse({ items: [{ id: validUuid, quantity: -1 }] }).success,
    ).toBe(false);
    expect(
      createOrderSchema.safeParse({ items: [{ id: validUuid, quantity: 1.5 }] }).success,
    ).toBe(false);
    expect(
      createOrderSchema.safeParse({ items: [{ id: validUuid, quantity: 51 }] }).success,
    ).toBe(false);
    expect(
      createOrderSchema.safeParse({ items: [{ id: 'not-a-uuid', quantity: 1 }] }).success,
    ).toBe(false);
    expect(
      createOrderSchema.safeParse({
        type: 'TAKEAWAY',
        items: [{ id: validUuid, quantity: 2 }],
      }).success,
    ).toBe(true);
  });

  it('rejects past dates and out-of-range guests for reservations', () => {
    const past = new Date(Date.now() - 3600_000).toISOString();
    const future = new Date(Date.now() + 3600_000).toISOString();
    expect(createReservationSchema.safeParse({ date: past, guests: 2 }).success).toBe(false);
    expect(createReservationSchema.safeParse({ date: future, guests: 0 }).success).toBe(false);
    expect(createReservationSchema.safeParse({ date: future, guests: 25 }).success).toBe(false);
    expect(createReservationSchema.safeParse({ date: future, guests: 4 }).success).toBe(true);
  });
});

describe('Order State Machine', () => {
  it('allows only valid transitions and blocks regressions from terminal states', () => {
    const expectedAllowed = new Set([
      'PENDING->COOKING',
      'PENDING->CANCELLED',
      'COOKING->COMPLETED',
      'COOKING->CANCELLED',
    ]);

    for (const from of ORDER_STATUSES) {
      for (const to of ORDER_STATUSES) {
        expect(isValidOrderTransition(from, to)).toBe(
          expectedAllowed.has(`${from}->${to}`),
        );
      }
    }
    expect(isValidOrderTransition('PENDING', 'ARBITRARY')).toBe(false);
  });
});

describe('Rate Limiter & Client IP', () => {
  it('blocks bursts once points are exhausted and isolates distinct keys', async () => {
    const limiter = new RateLimiterMemory({
      keyPrefix: 'test_burst',
      points: 3,
      duration: 60,
    });

    for (let i = 0; i < 3; i++) {
      const r = await consumeRateLimit(limiter, '192.0.2.1');
      expect(r.allowed).toBe(true);
    }

    const blocked = await consumeRateLimit(limiter, '192.0.2.1');
    expect(blocked.allowed).toBe(false);
    expect(blocked.retryAfterSeconds).toBeGreaterThanOrEqual(1);

    const otherIp = await consumeRateLimit(limiter, '192.0.2.2');
    expect(otherIp.allowed).toBe(true);
  });

  it('extracts client IP safely from proxy headers', () => {
    expect(getClientIp(new Headers({ 'x-real-ip': '203.0.113.5' }))).toBe('203.0.113.5');
    expect(
      getClientIp(new Headers({ 'x-forwarded-for': '198.51.100.1, 10.0.0.1' })),
    ).toBe('198.51.100.1');
    expect(getClientIp(new Headers())).toBe('127.0.0.1');
  });
});
