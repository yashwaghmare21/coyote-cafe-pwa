'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

interface Step2Props {
    phone: string;
    onNext: (code: string) => Promise<boolean>;
    onResend: () => Promise<boolean>;
    onBack: () => void;
}

export default function Step2OTP({ phone, onNext, onResend, onBack }: Step2Props) {
    const [otp, setOtp] = useState(['', '', '', '', '', '']);
    const [timer, setTimer] = useState(30);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState('');

    useEffect(() => {
        if (timer > 0) {
            const interval = setInterval(() => setTimer(t => t - 1), 1000);
            return () => clearInterval(interval);
        }
    }, [timer]);

    const handleOtpChange = (index: number, value: string) => {
        if (value.length > 1) {
            // Handle paste
            const digits = value.slice(0, 6).split('');
            const newOtp = [...otp];
            digits.forEach((d, i) => {
                if (index + i < 6) newOtp[index + i] = d;
            });
            setOtp(newOtp);
            // Focus last filled input
            const nextFocus = Math.min(index + digits.length, 5);
            document.getElementById(`otp-${nextFocus}`)?.focus();
            return;
        }

        const newOtp = [...otp];
        newOtp[index] = value;
        setOtp(newOtp);

        // Auto advance
        if (value && index < 5) {
            document.getElementById(`otp-${index + 1}`)?.focus();
        }
    };

    const handleKeyDown = (index: number, e: React.KeyboardEvent) => {
        if (e.key === 'Backspace' && !otp[index] && index > 0) {
            document.getElementById(`otp-${index - 1}`)?.focus();
        }
    };

    const handleVerify = async (e: React.FormEvent) => {
        e.preventDefault();
        const otpValue = otp.join('');

        if (otpValue.length !== 6) {
            setError('Please enter the complete 6-digit code');
            return;
        }

        setIsLoading(true);
        setError('');

        // Delegate verification to parent
        const success = await onNext(otpValue);

        setIsLoading(false);
        if (!success) {
            setError('Invalid code or verification failed.');
        }
    };

    const handleResend = async () => {
        setIsLoading(true);
        setError('');
        const resent = await onResend();
        setIsLoading(false);
        if (resent) {
            setTimer(30);
            setOtp(['', '', '', '', '', '']);
        }
    };

    return (
        <div className="pt-4">
            <button type="button" onClick={onBack} className="text-sm text-[#7A6C65] hover:text-[#2C1A15] mb-6 flex items-center gap-1">
                ← Back
            </button>

            <div className="text-center mb-8">
                <h2 className="text-2xl font-serif text-[#2C1A15] mb-2">Verification</h2>
                <p className="text-[#7A6C65] text-sm">
                    Enter the code sent to <span className="font-medium text-[#2C1A15]">+91 {phone}</span>
                </p>
            </div>

            <form onSubmit={handleVerify} className="space-y-8">
                <div className="flex justify-center gap-2 sm:gap-4">
                    {otp.map((digit, index) => (
                        <Input
                            key={index}
                            id={`otp-${index}`}
                            type="text"
                            inputMode="numeric"
                            maxLength={1}
                            value={digit}
                            onChange={(e) => handleOtpChange(index, e.target.value)}
                            onKeyDown={(e) => handleKeyDown(index, e)}
                            className="w-10 h-12 sm:w-12 sm:h-14 text-center text-lg sm:text-xl font-medium border-[#F8F5F2] focus:border-[#C25E34] focus:ring-[#C25E34]"
                        />
                    ))}
                </div>

                {error && <p className="text-red-500 text-center text-sm">{error}</p>}

                <Button
                    type="submit"
                    className="w-full bg-[#C25E34] hover:bg-[#a64d2b] text-[#F8F5F2] h-12 text-base"
                    disabled={isLoading}
                >
                    {isLoading ? 'Verifying...' : 'Verify Code'}
                </Button>

                <div className="text-center">
                    {timer > 0 ? (
                        <p className="text-xs text-[#7A6C65]">
                            Resend code in <span className="text-[#C25E34] font-medium">00:{timer.toString().padStart(2, '0')}</span>
                        </p>
                    ) : (
                        <button
                            type="button"
                            onClick={handleResend}
                            className="text-sm font-medium text-[#2C1A15] hover:text-[#C25E34] transition-colors"
                        >
                            Resend Code
                        </button>
                    )}
                </div>
            </form>
        </div>
    );
}
