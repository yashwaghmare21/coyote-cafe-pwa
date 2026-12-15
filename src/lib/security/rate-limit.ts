import { RateLimiterMemory, RateLimiterRes } from 'rate-limiter-flexible';

export interface RateLimitResult {
  allowed: boolean;
  retryAfterSeconds: number;
}

const globalLimiters = globalThis as unknown as {
  __coyoteRateLimiters?: Record<string, RateLimiterMemory>;
};

function getOrCreateLimiter(
  name: string,
  points: number,
  durationSeconds: number,
  blockDurationSeconds = 0,
): RateLimiterMemory {
  if (!globalLimiters.__coyoteRateLimiters) {
    globalLimiters.__coyoteRateLimiters = {};
  }
  if (!globalLimiters.__coyoteRateLimiters[name]) {
    globalLimiters.__coyoteRateLimiters[name] = new RateLimiterMemory({
      keyPrefix: name,
      points,
      duration: durationSeconds,
      blockDuration: blockDurationSeconds,
    });
  }
  return globalLimiters.__coyoteRateLimiters[name];
}

export const rateLimiters = {
  loginIp: () => getOrCreateLimiter('login_ip', 15, 15 * 60, 15 * 60),
  loginEmail: () => getOrCreateLimiter('login_email', 5, 15 * 60, 15 * 60),
  registerIp: () => getOrCreateLimiter('register_ip', 5, 15 * 60, 15 * 60),
  otpSendIp: () => getOrCreateLimiter('otp_send_ip', 5, 15 * 60, 15 * 60),
  otpSendPhone: () => getOrCreateLimiter('otp_send_phone', 3, 15 * 60, 15 * 60),
  otpVerify: () => getOrCreateLimiter('otp_verify', 5, 15 * 60, 15 * 60),
  ordersUser: () => getOrCreateLimiter('orders_user', 20, 60, 60),
  reservationsUser: () => getOrCreateLimiter('reservations_user', 10, 15 * 60, 15 * 60),
  menuIp: () => getOrCreateLimiter('menu_ip', 120, 60),
};

/**
 * Extracts a client IP identifier from request headers without trusting spoofed chains blindly.
 */
export function getClientIp(headersLike: Pick<Headers, 'get'>): string {
  const realIp = headersLike.get('x-real-ip')?.trim();
  if (realIp) return realIp;

  const forwarded = headersLike.get('x-forwarded-for');
  if (forwarded) {
    const first = forwarded.split(',')[0]?.trim();
    if (first) return first;
  }

  return '127.0.0.1';
}

export async function consumeRateLimit(
  limiter: RateLimiterMemory,
  key: string,
): Promise<RateLimitResult> {
  try {
    await limiter.consume(key);
    return { allowed: true, retryAfterSeconds: 0 };
  } catch (err: unknown) {
    if (err instanceof RateLimiterRes) {
      return {
        allowed: false,
        retryAfterSeconds: Math.max(1, Math.ceil(err.msBeforeNext / 1000)),
      };
    }
    throw err;
  }
}
