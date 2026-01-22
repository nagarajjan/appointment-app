'use client';

import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { registerPatient } from '@/app/actions';
import { useState } from 'react';

export default function PatientRegistration() {
    const [emailError, setEmailError] = useState('');
    const [phoneError, setPhoneError] = useState('');

    const validateForm = (e: React.FormEvent<HTMLFormElement>) => {
        const formData = new FormData(e.currentTarget);
        const email = formData.get('email') as string;
        const phone = formData.get('phone') as string;

        // Simple Email Validation
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) {
            setEmailError('Please enter a valid email address.');
            e.preventDefault();
            return;
        } else {
            setEmailError('');
        }

        // Phone Validation (basic check for digits)
        const phoneRegex = /^\+?[0-9]{10,15}$/;
        if (phone && !phoneRegex.test(phone)) {
            setPhoneError('Please enter a valid phone number (10-15 digits).');
            e.preventDefault();
            return;
        } else {
            setPhoneError('');
        }
    };

    return (
        <div className="space-y-6">
            <div className="space-y-2 text-center">
                <h1 className="text-2xl font-semibold tracking-tight">Patient Registration</h1>
                <p className="text-sm text-muted-foreground">Create an account to book appointments</p>
            </div>
            <form className="space-y-4" action={registerPatient} onSubmit={validateForm}>
                <div className="space-y-2">
                    <label className="text-sm font-medium leading-none" htmlFor="name">Full Name</label>
                    <input className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm" id="name" name="name" required />
                </div>

                <div className="space-y-2">
                    <label className="text-sm font-medium leading-none" htmlFor="email">Email Address</label>
                    <input className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm" id="email" name="email" type="email" required />
                    {emailError && <p className="text-red-500 text-xs">{emailError}</p>}
                </div>

                <div className="space-y-2">
                    <label className="text-sm font-medium leading-none" htmlFor="phone">Phone Number</label>
                    <input className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm" id="phone" name="phone" type="tel" placeholder="+1234567890" />
                    {phoneError && <p className="text-red-500 text-xs">{phoneError}</p>}
                </div>

                <div className="space-y-2">
                    <label className="text-sm font-medium leading-none">Preferred Communication</label>
                    <div className="flex gap-4">
                        <label className="flex items-center space-x-2">
                            <input type="radio" name="preferredCommunication" value="EMAIL" defaultChecked className="form-radio" />
                            <span className="text-sm">Email</span>
                        </label>
                        <label className="flex items-center space-x-2">
                            <input type="radio" name="preferredCommunication" value="PHONE" className="form-radio" />
                            <span className="text-sm">SMS / Phone</span>
                        </label>
                    </div>
                    <p className="text-xs text-muted-foreground">
                        We will use this method for all appointment reminders and updates.
                    </p>
                </div>

                <div className="space-y-2">
                    <label className="text-sm font-medium leading-none" htmlFor="password">Password</label>
                    <input className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm" id="password" name="password" type="password" required />
                </div>

                <button className="inline-flex items-center justify-center whitespace-nowrap rounded-md text-sm font-medium bg-brand-green text-white hover:bg-brand-green/90 h-10 px-4 py-2 w-full" type="submit">
                    Create Account
                </button>
            </form>
            <div className="text-center space-y-2">
                <p className="text-sm text-muted-foreground">
                    Already have an account?{" "}
                    <Link href="/login/patient" className="text-brand-green hover:underline font-medium">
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
