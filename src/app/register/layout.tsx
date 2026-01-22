import React from 'react';
import Link from 'next/link';

export default function RegisterLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <div className="min-h-screen flex flex-col items-center justify-center bg-background relative overflow-hidden">
            {/* Background Decorations */}
            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-brand-cyan to-brand-green" />
            <div className="absolute -z-10 w-[800px] h-[800px] rounded-full bg-brand-cyan/5 blur-[100px] -top-[400px] -left-[200px]" />
            <div className="absolute -z-10 w-[600px] h-[600px] rounded-full bg-brand-green/5 blur-[800px] -bottom-[200px] -right-[100px]" />

            <div className="w-full max-w-md p-8 bg-card border border-border rounded-xl shadow-lg relative z-10">
                <div className="flex justify-center mb-8">
                    <Link href="/" className="text-3xl font-bold bg-gradient-to-r from-brand-cyan to-brand-green bg-clip-text text-transparent hover:opacity-80 transition-opacity">
                        MediFlow
                    </Link>
                </div>
                {children}
            </div>

            <div className="mt-8 text-center text-sm text-muted-foreground">
                <p>&copy; 2024 Medical Institution App. All rights reserved.</p>
            </div>
        </div>
    );
}
