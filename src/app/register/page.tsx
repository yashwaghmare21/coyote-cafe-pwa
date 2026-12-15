'use client';

import { useState } from 'react';
import Link from 'next/link';
import Step1Identifier from './components/Step1Identifier';
import Step2OTP from './components/Step2OTP';
import Step3Profile from './components/Step3Profile';
import Step4Success from './components/Step4Success';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { sendOtp, verifyOtp, createProfile } from './actions';
import { toast } from 'react-hot-toast';

export default function RegisterPage() {
    const [mode, setMode] = useState<'email' | 'phone'>('email');
    const [step, setStep] = useState(1);
    const [phone, setPhone] = useState('');
    const [emailForm, setEmailForm] = useState({
        fullName: '',
        email: '',
        phone: '',
        password: '',
    });
    const [isEmailLoading, setIsEmailLoading] = useState(false);

    const handleEmailRegister = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsEmailLoading(true);
        const toastId = toast.loading('Creating account...');
        try {
            const res = await fetch('/api/auth/register', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(emailForm),
            });
            const data = (await res.json().catch(() => ({}))) as { error?: string | { formErrors?: string[] } };
            if (!res.ok) {
                const errMsg =
                    typeof data.error === 'string'
                        ? data.error
                        : 'Please enter a valid name, email, phone, and strong password.';
                toast.error(errMsg, { id: toastId });
                return;
            }
            toast.success('Account created! Please sign in.', { id: toastId });
            setStep(4);
        } catch {
            toast.error('Network error while creating account.', { id: toastId });
        } finally {
            setIsEmailLoading(false);
        }
    };

    const handlePhoneSubmit = async (phoneNumber: string) => {
        const toastId = toast.loading('Sending code...');
        try {
            const result = await sendOtp(phoneNumber);
            if (result.error) {
                toast.error(result.error, { id: toastId });
                return;
            }
            toast.success('Code sent!', { id: toastId });
            setPhone(phoneNumber);
            setStep(2);
        } catch {
            toast.error('Failed to send code', { id: toastId });
        }
    };

    const handleResendOtp = async () => {
        const toastId = toast.loading('Resending code...');
        try {
            const result = await sendOtp(phone);
            if (result.error) {
                toast.error(result.error, { id: toastId });
                return false;
            }
            toast.success('New code sent!', { id: toastId });
            return true;
        } catch {
            toast.error('Failed to resend code', { id: toastId });
            return false;
        }
    };

    const handleVerifyCode = async (code: string) => {
        const toastId = toast.loading('Verifying...');
        try {
            const result = await verifyOtp(phone, code);
            if (result.error) {
                toast.error(result.error, { id: toastId });
                return false;
            }
            toast.success('Verified!', { id: toastId });
            setStep(3);
            return true;
        } catch {
            toast.error('Verification failed', { id: toastId });
            return false;
        }
    };

    const handleProfileSubmit = async (data: { name: string; email: string; password: string }) => {
        const toastId = toast.loading('Creating profile...');
        try {
            const result = await createProfile({
                name: data.name,
                email: data.email,
                password: data.password,
            });

            if (result.error) {
                toast.error(result.error, { id: toastId });
                return;
            }

            toast.success('Welcome!', { id: toastId });
            setStep(4);
        } catch {
            toast.error('Something went wrong', { id: toastId });
        }
    };

    const handleBack = () => {
        if (step > 1) setStep(step - 1);
    };

    return (
        <div className="min-h-screen bg-[#F8F5F2] flex flex-col md:flex-row">
            <div className="hidden md:flex md:w-1/2 bg-[#2C1A15] text-[#F8F5F2] flex-col justify-between p-12 relative overflow-hidden">
                <div className="relative z-10">
                    <Link href="/" className="font-serif text-3xl font-bold tracking-tight">Coyote Cafe</Link>
                </div>

                <div className="relative z-10 max-w-md">
                    <h1 className="font-serif text-5xl mb-6 leading-tight">Join our coffee community</h1>
                    <p className="text-[hsl(var(--sand))] text-lg font-light leading-relaxed">
                        Unlock exclusive rewards, faster checkout, and personalized recommendations. Your first coffee is on us!
                    </p>
                </div>

                <div className="relative z-10 text-sm opacity-60">
                    © {new Date().getFullYear()} Coyote Cafe. All rights reserved.
                </div>

                <div className="absolute top-0 right-0 w-96 h-96 bg-[hsl(var(--terracotta))] rounded-full mix-blend-multiply filter blur-3xl opacity-20 -translate-y-1/2 translate-x-1/2"></div>
                <div className="absolute bottom-0 left-0 w-96 h-96 bg-[hsl(var(--accent-color))] rounded-full mix-blend-multiply filter blur-3xl opacity-10 translate-y-1/2 -translate-x-1/2"></div>
            </div>

            <div className="flex-1 flex flex-col justify-center items-center p-6 sm:p-12 relative">
                <div className="md:hidden absolute top-6 left-6">
                    <Link href="/" className="font-serif text-2xl text-[hsl(var(--espresso))] font-bold">Coyote Cafe</Link>
                </div>

                <div className="w-full max-w-md bg-white p-8 rounded-2xl shadow-xl shadow-[hsl(var(--espresso))/5] border border-[hsl(var(--sand))/50]">
                    {step < 4 && (
                        <div className="grid grid-cols-2 gap-2 mb-6 bg-[#F8F5F2] p-1 rounded-xl">
                            {(['email', 'phone'] as const).map((tab) => (
                                <button
                                    key={tab}
                                    type="button"
                                    onClick={() => {
                                        setMode(tab);
                                        setStep(1);
                                    }}
                                    className={`py-2 text-xs font-bold uppercase tracking-wider rounded-lg transition-colors ${
                                        mode === tab
                                            ? 'bg-[#2C1A15] text-white'
                                            : 'text-[#7A6C65] hover:text-[#2C1A15]'
                                    }`}
                                >
                                    {tab === 'email' ? 'Email & Password' : 'Phone OTP'}
                                </button>
                            ))}
                        </div>
                    )}

                    {step === 4 ? (
                        <Step4Success />
                    ) : mode === 'email' ? (
                        <form onSubmit={handleEmailRegister} className="space-y-4">
                            <div className="text-center mb-4">
                                <h2 className="text-2xl font-serif text-[#2C1A15] mb-1">Create Account</h2>
                                <p className="text-[#7A6C65] text-sm">Register with your email and password</p>
                            </div>
                            <div className="space-y-1.5">
                                <Label htmlFor="reg-fullname">Full Name</Label>
                                <Input
                                    id="reg-fullname"
                                    required
                                    placeholder="John Doe"
                                    value={emailForm.fullName}
                                    onChange={(e) => setEmailForm({ ...emailForm, fullName: e.target.value })}
                                />
                            </div>
                            <div className="space-y-1.5">
                                <Label htmlFor="reg-email">Email</Label>
                                <Input
                                    id="reg-email"
                                    type="email"
                                    required
                                    placeholder="john@example.com"
                                    value={emailForm.email}
                                    onChange={(e) => setEmailForm({ ...emailForm, email: e.target.value })}
                                />
                            </div>
                            <div className="space-y-1.5">
                                <Label htmlFor="reg-phone">Phone Number</Label>
                                <Input
                                    id="reg-phone"
                                    type="tel"
                                    required
                                    placeholder="+919876543210"
                                    value={emailForm.phone}
                                    onChange={(e) => setEmailForm({ ...emailForm, phone: e.target.value })}
                                />
                            </div>
                            <div className="space-y-1.5">
                                <Label htmlFor="reg-password">Password</Label>
                                <Input
                                    id="reg-password"
                                    type="password"
                                    required
                                    minLength={8}
                                    placeholder="Strong passphrase (8+ characters)"
                                    value={emailForm.password}
                                    onChange={(e) => setEmailForm({ ...emailForm, password: e.target.value })}
                                />
                            </div>
                            <Button
                                type="submit"
                                disabled={isEmailLoading}
                                className="w-full bg-[hsl(var(--terracotta))] hover:bg-[#a64d2b] text-[hsl(var(--cream))] h-11"
                            >
                                {isEmailLoading ? 'Creating Account...' : 'Create Account'}
                            </Button>
                            <p className="text-xs text-center text-[#7A6C65]">
                                Already have an account?{' '}
                                <Link href="/login" className="underline text-[#2C1A15] font-medium">
                                    Sign in
                                </Link>
                            </p>
                        </form>
                    ) : (
                        <>
                            <div className="flex gap-2 mb-8">
                                {[1, 2, 3].map((i) => (
                                    <div
                                        key={i}
                                        className={`h-1.5 flex-1 rounded-full transition-colors duration-300 ${
                                            i <= step ? 'bg-[hsl(var(--terracotta))]' : 'bg-[hsl(var(--sand))]'
                                        }`}
                                    ></div>
                                ))}
                            </div>
                            {step === 1 && <Step1Identifier onNext={handlePhoneSubmit} />}
                            {step === 2 && (
                                <Step2OTP
                                    phone={phone}
                                    onNext={handleVerifyCode}
                                    onResend={handleResendOtp}
                                    onBack={handleBack}
                                />
                            )}
                            {step === 3 && <Step3Profile onNext={handleProfileSubmit} />}
                        </>
                    )}
                </div>
            </div>
        </div>
    );
}
