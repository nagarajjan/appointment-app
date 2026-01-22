"use client";

import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { registerPatient } from '@/app/actions';

export default function PatientRegister() {
    return (
        <div className="space-y-6">
            <div className="space-y-2 text-center">
                <h1 className="text-2xl font-semibold tracking-tight">Create an Account</h1>
                <p className="text-sm text-muted-foreground">Enter your details to register as a patient</p>
            </div>
            <form className="space-y-4" action={registerPatient}>
                <div className="space-y-2">
                    <label className="text-sm font-medium" htmlFor="name">Full Name</label>
                    <input
                        className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        id="name"
                        name="name"
                        required
                        placeholder="John Doe"
                    />
                </div>
                <div className="space-y-2">
                    <label className="text-sm font-medium" htmlFor="email">Email Address</label>
                    <input
                        className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        id="email"
                        name="email"
                        type="email"
                        required
                        placeholder="john@example.com"
                    />
                </div>
                <div className="space-y-2">
                    <label className="text-sm font-medium" htmlFor="phone">Phone Number</label>
                    <input
                        className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        id="phone"
                        name="phone"
                        type="tel"
                        required
                        placeholder="+1 555 123 4567"
                    />
                </div>
                <div className="space-y-2">
                    <label className="text-sm font-medium" htmlFor="password">Password</label>
                    <input
                        className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        id="password"
                        name="password"
                        type="password"
                        required
                        placeholder="Create a password"
                    />
                </div>
                <div className="space-y-2">
                    <label className="text-sm font-medium">Preferred Communication</label>
                    <select name="preferredCommunication" className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                        <option value="EMAIL">Email</option>
                        <option value="SMS">SMS</option>
                    </select>
                </div>
                <button
                    className="inline-flex items-center justify-center whitespace-nowrap rounded-md text-sm font-medium bg-brand-cyan text-white hover:bg-brand-cyan/90 h-10 px-4 py-2 w-full transition-colors"
                    type="submit"
                >
                    Register
                </button>
            </form>
            <div className="text-center space-y-2">
                <p className="text-sm text-muted-foreground">
                    Already have an account?{" "}
                    <Link href="/login/patient" className="text-brand-cyan hover:underline font-medium">
                        Sign In
                    </Link>
                </p>
                <Link href="/" className="text-sm text-muted-foreground hover:text-primary flex items-center justify-center gap-2 pt-2">
                    <ArrowLeft size={14} /> Back to Home
                </Link>
            </div>
        </div>
    );
}
