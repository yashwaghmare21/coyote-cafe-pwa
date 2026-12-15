'use server';

import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { getAuthenticatedProfile } from '@/lib/auth/session';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { isValidOrderTransition, ORDER_STATUSES } from '@/lib/validations';

const updateOrderSchema = z.object({
  orderId: z.string().uuid(),
  newStatus: z.enum(ORDER_STATUSES),
});

export async function updateOrderStatus(orderId: string, newStatus: string) {
  const profile = await getAuthenticatedProfile();
  if (!profile || profile.role !== 'ADMIN') {
    return { success: false, error: 'Unauthorized' };
  }

  const parsed = updateOrderSchema.safeParse({ orderId, newStatus });
  if (!parsed.success) {
    return { success: false, error: 'Invalid order update payload' };
  }

  try {
    const supabase = await createSupabaseServerClient();
    const { data: currentOrder, error: fetchError } = await supabase
      .from('orders')
      .select('id, status')
      .eq('id', parsed.data.orderId)
      .maybeSingle();

    if (fetchError || !currentOrder) {
      return { success: false, error: 'Order not found' };
    }

    if (!isValidOrderTransition(currentOrder.status, parsed.data.newStatus)) {
      return {
        success: false,
        error: `Invalid transition from ${currentOrder.status} to ${parsed.data.newStatus}`,
      };
    }

    // Conditional update prevents concurrent race conditions from applying conflicting transitions.
    const { data: updated, error: updateError } = await supabase
      .from('orders')
      .update({
        status: parsed.data.newStatus,
        updated_at: new Date().toISOString(),
      })
      .eq('id', parsed.data.orderId)
      .eq('status', currentOrder.status)
      .select('id')
      .maybeSingle();

    if (updateError || !updated) {
      return { success: false, error: 'Order status changed concurrently; please refresh' };
    }

    revalidatePath('/admin');
    return { success: true };
  } catch (error) {
    console.error('Failed to update order:', error);
    return { success: false, error: 'Failed to update status' };
  }
}
