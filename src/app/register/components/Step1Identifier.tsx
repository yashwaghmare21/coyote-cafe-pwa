'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

interface Step1Props {
    onNext: (phone: string) => Promise<void> | void;
}

export default function Step1Identifier({ onNext }: Step1Props) {
    const [phone, setPhone] = useState('');
    const [error, setError] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');

        if (!phone || phone.length < 10) {
            setError('Please enter a valid phone number');
            return;
        }

        setIsLoading(true);
        try {
            await onNext(phone);
        } catch (err) {
            // Error handled by parent toast, but ensure we stop loading
            console.error(err);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="pt-4">
            <div className="text-center mb-8">
                <h2 className="text-2xl font-serif text-[#2C1A15] mb-2">Welcome</h2>
                <p className="text-[#7A6C65] text-sm">Enter your phone number to get started</p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
                <div className="space-y-2">
                    <Label htmlFor="phone" className="text-[hsl(var(--espresso))] font-medium">Phone Number</Label>
                    <div className="flex gap-3">
                        <select className="flex h-10 w-[80px] items-center justify-between rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50">
                            <option>+91</option>
                        </select>
                        <Input
                            id="phone"
                            type="tel"
                            placeholder="98765 43210"
                            value={phone}
                            onChange={(e) => setPhone(e.target.value.replace(/\D/g, '').slice(0, 10))}
                            className="flex-1 border-[hsl(var(--sand))] focus:border-[hsl(var(--terracotta))] focus:ring-[hsl(var(--terracotta))] transition-colors"
                        />
                    </div>
                    {error && <p className="text-red-500 text-xs mt-1">{error}</p>}
                </div>

                <Button
                    type="submit"
                    className="w-full bg-[hsl(var(--terracotta))] hover:bg-[#a64d2b] text-[hsl(var(--cream))] h-12 text-base"
                    disabled={isLoading}
                >
                    {isLoading ? 'Sending code...' : 'Send Verification Code'}
                </Button>

                <p className="text-xs text-center text-[hsl(var(--muted))] mt-6">
                    By continuing, you agree to our <a href="#" className="underline hover:text-[hsl(var(--terracotta))]">Terms</a> & <a href="#" className="underline hover:text-[hsl(var(--terracotta))]">Privacy Policy</a>
                </p>
            </form>
        </div>
    );
}
