import React from 'react';
import { redirect } from 'next/navigation';
import { requireUser } from '@/lib/auth';
import { User, Mail, Phone, MapPin, Calendar, Bell, Shield } from 'lucide-react';

export default async function PatientSettingsPage() {
    const user = await requireUser();

    if (user.role !== 'PATIENT') {
        return redirect('/');
    }

    return (
        <div className="space-y-6">
            <div>
                <h2 className="text-3xl font-bold tracking-tight bg-gradient-to-r from-brand-cyan to-brand-green bg-clip-text text-transparent">
                    Settings
                </h2>
                <p className="text-muted-foreground">Manage your personal information and preferences</p>
            </div>

            {/* Profile Information */}
            <div className="rounded-xl border border-border bg-card shadow-sm p-6">
                <h3 className="text-xl font-semibold mb-6">Personal Profile</h3>

                <div className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="space-y-2">
                            <label className="text-sm font-medium flex items-center gap-2">
                                <User size={16} className="text-brand-cyan" />
                                Full Name
                            </label>
                            <div className="p-3 rounded-lg border border-input bg-muted/50">
                                {user.name}
                            </div>
                        </div>

                        <div className="space-y-2">
                            <label className="text-sm font-medium flex items-center gap-2">
                                <Mail size={16} className="text-brand-cyan" />
                                Email Address
                            </label>
                            <div className="p-3 rounded-lg border border-input bg-muted/50">
                                {user.email}
                            </div>
                        </div>

                        <div className="space-y-2">
                            <label className="text-sm font-medium flex items-center gap-2">
                                <Phone size={16} className="text-brand-cyan" />
                                Phone Number
                            </label>
                            <div className="p-3 rounded-lg border border-input bg-muted/50">
                                {user.phone || 'Not specified'}
                            </div>
                        </div>

                        <div className="space-y-2">
                            <label className="text-sm font-medium flex items-center gap-2">
                                <Calendar size={16} className="text-brand-cyan" />
                                Date of Birth
                            </label>
                            <div className="p-3 rounded-lg border border-input bg-muted/50">
                                {user.dob ? new Date(user.dob).toLocaleDateString() : 'Not specified'}
                            </div>
                        </div>
                    </div>

                    <div className="space-y-2">
                        <label className="text-sm font-medium flex items-center gap-2">
                            <MapPin size={16} className="text-brand-cyan" />
                            Residential Address
                        </label>
                        <div className="p-3 rounded-lg border border-input bg-muted/50">
                            {user.address || 'Address not provided'}
                        </div>
                    </div>
                </div>
            </div>

            {/* Notification Preferences */}
            <div className="rounded-xl border border-border bg-card shadow-sm p-6">
                <h3 className="text-xl font-semibold mb-6">Notification Preferences</h3>

                <div className="space-y-4">
                    <div className="flex items-center justify-between p-4 rounded-lg border border-border bg-muted/30">
                        <div className="flex items-start gap-3">
                            <div className="mt-1 p-2 bg-brand-cyan/10 rounded-full text-brand-cyan">
                                <Bell size={18} />
                            </div>
                            <div>
                                <p className="font-medium">Appointment Notifications</p>
                                <p className="text-xs text-muted-foreground">Get notified about booking confirmations and changes</p>
                            </div>
                        </div>
                        <div className="text-xs font-semibold px-2 py-1 rounded bg-green-100 text-green-700">
                            ACTIVE
                        </div>
                    </div>

                    <div className="flex items-center justify-between p-4 rounded-lg border border-border bg-muted/30">
                        <div className="flex items-start gap-3">
                            <div className="mt-1 p-2 bg-brand-green/10 rounded-full text-brand-green">
                                <Shield size={18} />
                            </div>
                            <div>
                                <p className="font-medium">Security Alerts</p>
                                <p className="text-xs text-muted-foreground">Receive alerts for new login attempts and account changes</p>
                            </div>
                        </div>
                        <div className="text-xs font-semibold px-2 py-1 rounded bg-green-100 text-green-700">
                            ACTIVE
                        </div>
                    </div>
                </div>
            </div>

            <div className="p-4 rounded-lg bg-yellow-50 border border-yellow-200 text-yellow-800 text-sm">
                <p><strong>Note:</strong> Profile updates currently require administrative approval. To change your sensitive details, please visit the hospital registration desk.</p>
            </div>
        </div>
    );
}
