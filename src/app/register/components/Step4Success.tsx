'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function Step4Success() {
    const router = useRouter();

    useEffect(() => {
        console.log('Registration success, redirecting...');
        const timer = setTimeout(() => {
            router.push('/');
        }, 3000);
        return () => clearTimeout(timer);
    }, [router]);

    return (
        <div className="text-center py-10 pt-4">
            <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6 text-green-600">
                <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
                    <polyline points="22 4 12 14.01 9 11.01" />
                </svg>
            </div>

            <h2 className="text-3xl font-serif text-[#2C1A15] mb-4">Welcome Aboard!</h2>
            <p className="text-[#7A6C65] mb-8 max-w-xs mx-auto">
                Your account has been created successfully. Taking you to the menu...
            </p>

            <div className="w-full max-w-[200px] h-1.5 bg-[#F8F5F2] rounded-full mx-auto overflow-hidden">
                <div className="h-full bg-[#C25E34] w-full origin-left"></div>
            </div>
        </div>
    );
}
