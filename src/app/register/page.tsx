'use client';

import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import Step1Identifier from './components/Step1Identifier';
import Step2OTP from './components/Step2OTP';
import Step3Profile from './components/Step3Profile';
import Step4Success from './components/Step4Success';

import { sendOtp, verifyOtp, createProfile } from './actions';
import { toast } from 'react-hot-toast';

export default function RegisterPage() {
    const [step, setStep] = useState(1);
    const [phone, setPhone] = useState('');
    const [userData, setUserData] = useState({ name: '', email: '' });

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
        } catch (err) {
            toast.error('Failed to send code', { id: toastId });
        }
    };

    const handleVerifyCode = async (code: string) => {
        const toastId = toast.loading('Verifying...');
        try {
            const result = await verifyOtp(phone, code);
            if (result.error) {
                toast.error(result.error, { id: toastId });
                return false; // Return failure to component
            }
            toast.success('Verified!', { id: toastId });
            setStep(3);
            return true; // Return success
        } catch (err) {
            toast.error('Verification failed', { id: toastId });
            return false;
        }
    };

    const handleProfileSubmit = async (data: { name: string; email: string }) => {
        const toastId = toast.loading('Creating profile...');
        try {
            const result = await createProfile({
                name: data.name,
                email: data.email
            });

            if (result.error) {
                toast.error(result.error, { id: toastId });
                return;
            }

            toast.success('Welcome!', { id: toastId });
            setStep(4);
        } catch (error) {
            toast.error('Something went wrong', { id: toastId });
        }
    };

    const handleBack = () => {
        if (step > 1) setStep(step - 1);
    };

    return (
        <div className="min-h-screen bg-[#F8F5F2] flex flex-col md:flex-row">
            {/* Left Panel - Branding */}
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
                    © 2024 Coyote Cafe. All rights reserved.
                </div>

                {/* Decorative Background Elements */}
                <div className="absolute top-0 right-0 w-96 h-96 bg-[hsl(var(--terracotta))] rounded-full mix-blend-multiply filter blur-3xl opacity-20 -translate-y-1/2 translate-x-1/2"></div>
                <div className="absolute bottom-0 left-0 w-96 h-96 bg-[hsl(var(--accent-color))] rounded-full mix-blend-multiply filter blur-3xl opacity-10 translate-y-1/2 -translate-x-1/2"></div>
            </div>

            {/* Right Panel - Form */}
            <div className="flex-1 flex flex-col justify-center items-center p-6 sm:p-12 relative">
                {/* Mobile Logo */}
                <div className="md:hidden absolute top-6 left-6">
                    <Link href="/" className="font-serif text-2xl text-[hsl(var(--espresso))] font-bold">Coyote Cafe</Link>
                </div>

                <div className="w-full max-w-md bg-white p-8 rounded-2xl shadow-xl shadow-[hsl(var(--espresso))/5] border border-[hsl(var(--sand))/50]">

                    {/* Progress Indicator */}
                    {step < 4 && (
                        <div className="flex gap-2 mb-8">
                            {[1, 2, 3].map((i) => (
                                <div
                                    key={i}
                                    className={`h-1.5 flex-1 rounded-full transition-colors duration-300 ${i <= step ? 'bg-[hsl(var(--terracotta))]' : 'bg-[hsl(var(--sand))]'
                                        }`}
                                ></div>
                            ))}
                        </div>
                    )}

                    {/* Step Content */}
                    {step === 1 && <Step1Identifier onNext={handlePhoneSubmit} />}
                    {step === 2 && <Step2OTP phone={phone} onNext={handleVerifyCode} onBack={handleBack} />}
                    {step === 3 && <Step3Profile onNext={handleProfileSubmit} />}
                    {step === 4 && <Step4Success />}

                </div>
            </div>
        </div>
    );
}
