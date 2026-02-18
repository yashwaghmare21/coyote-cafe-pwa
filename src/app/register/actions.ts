'use server';

import { z } from 'zod';
// Actually, for actions running on server, we should use @supabase/ssr or just the standard client if stateless?
// The standard client created in lib/supabase.ts uses process.env, which works on server. 
// However, for Auth management on server (cookies), we usually need createServerClient.
// For now, let's treat these as "Admin" or "Public" actions.
// sendOtp is public. verifyOtp is public -> sets session? 
// Setting session in Server Action requires cookies() from next/headers.

import { cookies } from 'next/headers';
import { createServerClient, type CookieOptions } from '@supabase/ssr';

// Helper to get server client
async function getSupabaseServerClient() {
    const cookieStore = await cookies();

    return createServerClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
        {
            cookies: {
                get(name: string) {
                    return cookieStore.get(name)?.value;
                },
                set(name: string, value: string, options: CookieOptions) {
                    try {
                        cookieStore.set({ name, value, ...options });
                    } catch (error) {
                        // The `set` method was called from a Server Component.
                        // This can be ignored if you have middleware refreshing
                        // user sessions.
                    }
                },
                remove(name: string, options: CookieOptions) {
                    try {
                        cookieStore.set({ name, value: '', ...options });
                    } catch (error) {
                        // The `delete` method was called from a Server Component.
                        // This can be ignored if you have middleware refreshing
                        // user sessions.
                    }
                },
            },
        }
    );
}

const otpSchema = z.object({
    phone: z.string().min(10),
});

const verifySchema = z.object({
    phone: z.string().min(10),
    otp: z.string().length(6),
});

const profileSchema = z.object({
    name: z.string().min(2),
    email: z.string().email(),
});

export async function sendOtp(phone: string) {
    try {
        console.log('sendOtp called with:', phone); // Debug log

        if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
            console.error('Missing Supabase environment variables');
            return { error: 'Server configuration error: Missing Supabase credentials' };
        }

        const supabase = await getSupabaseServerClient();

        // Ensure formatted with country code if needed, assuming input is raw
        // For 'coyote-cafe', we assumed +91 in UI.
        const formattedPhone = phone.startsWith('+') ? phone : `+91${phone}`;
        console.log('Formatted phone:', formattedPhone); // Debug log

        const { error } = await supabase.auth.signInWithOtp({
            phone: formattedPhone,
        });

        if (error) {
            console.error('Supabase Send OTP Error:', error);
            if (error.message && error.message.toLowerCase().includes('unsupported phone provider')) {
                return { error: 'Phone authentication is disabled in your Supabase project. Please enable it in the Supabase Dashboard > Authentication > Providers > Phone.' };
            }
            return { error: error.message };
        }

        return { success: true };
    } catch (error: any) {
        console.error('Unexpected error in sendOtp:', error);
        return { error: 'Unexpected error: ' + (error.message || error) };
    }
}

export async function verifyOtp(phone: string, token: string) {
    const supabase = await getSupabaseServerClient();
    const formattedPhone = phone.startsWith('+') ? phone : `+91${phone}`;

    const { data, error } = await supabase.auth.verifyOtp({
        phone: formattedPhone,
        token,
        type: 'sms',
    });

    if (error) {
        console.error('Supabase Verify OTP Error:', error);
        return { error: error.message };
    }

    return { success: true, session: data.session };
}

export async function createProfile(data: { name: string; email: string }) {
    const supabase = await getSupabaseServerClient();

    const { data: { user }, error: userError } = await supabase.auth.getUser();

    if (userError || !user) {
        return { error: 'User not authenticated' };
    }

    // Update public.users table (and auth metadata if desired)

    // 1. Update Auth Metadata (optional, but good for quick access)
    await supabase.auth.updateUser({
        data: { full_name: data.name }
    });

    // 2. Insert/Update public.users table
    const { error } = await supabase
        .from('users')
        .upsert({
            id: user.id,
            full_name: data.name,
            email: data.email,
            phone: user.phone,
            role: 'CUSTOMER',
            status: 'ACTIVE'
        });

    if (error) {
        console.error('Supabase Profile Create Error:', error);
        return { error: 'Failed to create profile' };
    }

    return { success: true };
}
