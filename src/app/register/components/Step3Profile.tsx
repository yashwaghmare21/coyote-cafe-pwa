'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

interface Step3Props {
    onNext: (data: { name: string; email: string; password: string }) => void;
}

export default function Step3Profile({ onNext }: Step3Props) {
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        password: ''
    });
    const [error, setError] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');

        if (!formData.name || !formData.email || formData.password.length < 8) {
            setError('Name, email, and a password of at least 8 characters are required.');
            return;
        }

        setIsLoading(true);

        try {
            await onNext({
                name: formData.name,
                email: formData.email,
                password: formData.password
            });
        } catch (err) {
            console.error(err);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="pt-4">
            <div className="text-center mb-8">
                <h2 className="text-2xl font-serif text-[#2C1A15] mb-2">Create Profile</h2>
                <p className="text-[#7A6C65] text-sm">Just a few more details</p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
                <div className="space-y-2">
                    <Label htmlFor="name" className="text-[hsl(var(--espresso))]">Full Name</Label>
                    <Input
                        id="name"
                        placeholder="John Doe"
                        value={formData.name}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        required
                        className="bg-white/50 border-[hsl(var(--sand))] focus:border-[hsl(var(--terracotta))] focus:ring-[hsl(var(--terracotta))]"
                    />
                </div>

                <div className="space-y-2">
                    <Label htmlFor="email" className="text-[hsl(var(--espresso))]">Email Address</Label>
                    <Input
                        id="email"
                        type="email"
                        placeholder="john@example.com"
                        value={formData.email}
                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                        required
                        className="bg-white/50 border-[hsl(var(--sand))] focus:border-[hsl(var(--terracotta))] focus:ring-[hsl(var(--terracotta))]"
                    />
                </div>

                <div className="space-y-2">
                    <Label htmlFor="password" className="text-[hsl(var(--espresso))]">Password</Label>
                    <Input
                        id="password"
                        type="password"
                        placeholder="At least 8 characters"
                        value={formData.password}
                        onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                        required
                        minLength={8}
                        className="bg-white/50 border-[hsl(var(--sand))] focus:border-[hsl(var(--terracotta))] focus:ring-[hsl(var(--terracotta))]"
                    />
                </div>

                {error && <p className="text-red-500 text-xs">{error}</p>}

                <Button
                    type="submit"
                    className="w-full bg-[hsl(var(--terracotta))] hover:bg-[#a64d2b] text-[hsl(var(--cream))] h-12 text-base mt-2"
                    disabled={isLoading}
                >
                    {isLoading ? 'Creating Account...' : 'Complete Registration'}
                </Button>
            </form>
        </div>
    );
}
