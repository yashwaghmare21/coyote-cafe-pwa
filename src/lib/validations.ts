import { z } from 'zod';
import zxcvbn from 'zxcvbn';

export const strongPasswordSchema = z
  .string()
  .min(8, 'Password must be at least 8 characters')
  .max(128, 'Password must be at most 128 characters')
  .refine(
    (pwd) => zxcvbn(pwd).score >= 3,
    'Password is too weak; include a mix of words, numbers, or symbols',
  );

export const phoneSchema = z
  .string()
  .trim()
  .regex(/^\+?[1-9]\d{9,14}$/, 'Invalid phone number');

export const registerSchema = z.object({
  fullName: z.string().trim().min(2, 'Name must be at least 2 characters').max(100),
  email: z.string().trim().email('Invalid email address').max(254),
  phone: phoneSchema,
  password: strongPasswordSchema,
});

export const loginSchema = z.object({
  email: z.string().trim().email('Invalid email address').max(254),
  password: z.string().min(1, 'Password is required').max(128),
});

export const ORDER_STATUSES = ['PENDING', 'COOKING', 'COMPLETED', 'CANCELLED'] as const;
export type OrderStatus = (typeof ORDER_STATUSES)[number];

export const ORDER_TRANSITIONS: Record<OrderStatus, readonly OrderStatus[]> = {
  PENDING: ['COOKING', 'CANCELLED'],
  COOKING: ['COMPLETED', 'CANCELLED'],
  COMPLETED: [],
  CANCELLED: [],
};

export function isValidOrderTransition(from: string, to: string): to is OrderStatus {
  const allowed = ORDER_TRANSITIONS[from as OrderStatus];
  return Array.isArray(allowed) && allowed.includes(to as OrderStatus);
}

export const createOrderSchema = z.object({
  type: z.enum(['DINE_IN', 'TAKEAWAY']).default('DINE_IN'),
  items: z
    .array(
      z.object({
        id: z.string().uuid('Invalid menu item id'),
        quantity: z.number().int().min(1).max(50),
      }),
    )
    .min(1, 'Order must include at least one item')
    .max(50, 'Too many items in a single order'),
});

export const createReservationSchema = z.object({
  date: z
    .string()
    .datetime({ message: 'Invalid reservation date/time' })
    .refine(
      (iso) => new Date(iso).getTime() > Date.now() - 60_000,
      'Reservation time must be in the future',
    ),
  guests: z.number().int().min(1, 'At least 1 guest required').max(20, 'Maximum 20 guests per booking'),
});

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
export type CreateOrderInput = z.infer<typeof createOrderSchema>;
export type CreateReservationInput = z.infer<typeof createReservationSchema>;
