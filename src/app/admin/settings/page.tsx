import React from 'react';
import { redirect } from 'next/navigation';
import { requireUser } from '@/lib/auth';
import { prisma } from '@/lib/db';
import { updateHospitalConfig } from '@/app/actions';
import { Building2, ArrowLeft } from 'lucide-react';
import Link from 'next/link';

export default async function HospitalSettingsPage() {
    const user = await requireUser();

    if (user.role !== 'INSTITUTION_ADMIN' && user.role !== 'SUPER_ADMIN') {
        return redirect('/');
    }

    const hospitalConfig = await prisma.hospitalConfig.findFirst();

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h2 className="text-3xl font-bold tracking-tight">Hospital Configuration</h2>
                    <p className="text-muted-foreground">Manage hospital information displayed on invoices and headers</p>
                </div>
                <Link
                    href="/admin"
                    className="flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors"
                >
                    <ArrowLeft size={20} />
                    Back to Dashboard
                </Link>
            </div>

            <div className="rounded-xl border border-border bg-card shadow p-8 max-w-3xl">
                <div className="flex items-center gap-3 mb-6 pb-6 border-b border-border">
                    <Building2 size={32} className="text-brand-cyan" />
                    <div>
                        <h3 className="text-xl font-semibold">Hospital Details</h3>
                        <p className="text-sm text-muted-foreground">Update information shown on invoices and application headers</p>
                    </div>
                </div>

                <form action={updateHospitalConfig} className="space-y-6">
                    <div className="space-y-2">
                        <label htmlFor="name" className="text-sm font-medium">
                            Hospital Name <span className="text-red-500">*</span>
                        </label>
                        <input
                            type="text"
                            id="name"
                            name="name"
                            defaultValue={hospitalConfig?.name || ''}
                            className="w-full p-3 rounded-lg border border-input bg-background focus:outline-none focus:ring-2 focus:ring-brand-cyan"
                            placeholder="e.g., City General Hospital"
                            required
                        />
                    </div>

                    <div className="space-y-2">
                        <label htmlFor="address" className="text-sm font-medium">
                            Address
                        </label>
                        <textarea
                            id="address"
                            name="address"
                            defaultValue={hospitalConfig?.address || ''}
                            className="w-full min-h-[80px] p-3 rounded-lg border border-input bg-background focus:outline-none focus:ring-2 focus:ring-brand-cyan"
                            placeholder="Full hospital address"
                        />
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="space-y-2">
                            <label htmlFor="phone" className="text-sm font-medium">
                                Phone Number
                            </label>
                            <input
                                type="tel"
                                id="phone"
                                name="phone"
                                defaultValue={hospitalConfig?.phone || ''}
                                className="w-full p-3 rounded-lg border border-input bg-background focus:outline-none focus:ring-2 focus:ring-brand-cyan"
                                placeholder="+1 (555) 123-4567"
                            />
                        </div>

                        <div className="space-y-2">
                            <label htmlFor="email" className="text-sm font-medium">
                                Email Address
                            </label>
                            <input
                                type="email"
                                id="email"
                                name="email"
                                defaultValue={hospitalConfig?.email || ''}
                                className="w-full p-3 rounded-lg border border-input bg-background focus:outline-none focus:ring-2 focus:ring-brand-cyan"
                                placeholder="info@hospital.com"
                            />
                        </div>
                    </div>


                    <div className="space-y-2">
                        <label htmlFor="website" className="text-sm font-medium">
                            Website
                        </label>
                        <input
                            type="text"
                            id="website"
                            name="website"
                            defaultValue={hospitalConfig?.website || ''}
                            className="w-full p-3 rounded-lg border border-input bg-background focus:outline-none focus:ring-2 focus:ring-brand-cyan"
                            placeholder="www.hospital.com"
                        />
                    </div>

                    <div className="space-y-2">
                        <label htmlFor="currency" className="text-sm font-medium">
                            Currency Symbol
                        </label>
                        <input
                            type="text"
                            id="currency"
                            name="currency"
                            defaultValue={hospitalConfig?.currency || '$'}
                            className="w-full p-3 rounded-lg border border-input bg-background focus:outline-none focus:ring-2 focus:ring-brand-cyan"
                            placeholder="$"
                        />
                    </div>

                    <div className="pt-6 border-t border-border mt-6">
                        <h3 className="text-lg font-semibold mb-4">Email Configuration</h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="space-y-2">
                                <label className="text-sm font-medium">Provider</label>
                                <select
                                    name="emailProvider"
                                    defaultValue={hospitalConfig?.emailProvider || 'MOCK'}
                                    className="w-full p-3 rounded-lg border border-input bg-background"
                                >
                                    <option value="MOCK">Mock (Console Output)</option>
                                    <option value="REAL">Real (SendGrid/AWS)</option>
                                    <option value="SMTP">SMTP (HostGator/Gmail)</option>
                                </select>
                            </div>
                            <div className="space-y-2">
                                <label className="text-sm font-medium">API Key (if Real)</label>
                                <input
                                    type="password"
                                    name="emailApiKey"
                                    placeholder={hospitalConfig?.emailApiKey ? "********" : "Enter API Key"}
                                    className="w-full p-3 rounded-lg border border-input bg-background"
                                />
                            </div>
                            <div className="col-span-1 md:col-span-2 grid grid-cols-1 md:grid-cols-2 gap-6 pt-4 border-t border-dashed">
                                <div className="space-y-2">
                                    <label className="text-sm font-medium">SMTP Host</label>
                                    <input
                                        type="text"
                                        name="emailHost"
                                        defaultValue={hospitalConfig?.emailHost || ''}
                                        placeholder="mail.example.com"
                                        className="w-full p-3 rounded-lg border border-input bg-background"
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-sm font-medium">SMTP Port</label>
                                    <input
                                        type="number"
                                        name="emailPort"
                                        defaultValue={hospitalConfig?.emailPort || 587}
                                        placeholder="587"
                                        className="w-full p-3 rounded-lg border border-input bg-background"
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-sm font-medium">SMTP User</label>
                                    <input
                                        type="text"
                                        name="emailUser"
                                        defaultValue={hospitalConfig?.emailUser || ''}
                                        placeholder="user@example.com"
                                        className="w-full p-3 rounded-lg border border-input bg-background"
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-sm font-medium">SMTP Password</label>
                                    <input
                                        type="password"
                                        name="emailPass"
                                        placeholder={hospitalConfig?.emailPass ? "********" : "Enter Password"}
                                        className="w-full p-3 rounded-lg border border-input bg-background"
                                    />
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="pt-6 border-t border-border mt-6">
                        <h3 className="text-lg font-semibold mb-4">SMS Configuration</h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="space-y-2">
                                <label className="text-sm font-medium">Provider</label>
                                <select
                                    name="smsProvider"
                                    defaultValue={hospitalConfig?.smsProvider || 'MOCK'}
                                    className="w-full p-3 rounded-lg border border-input bg-background"
                                >
                                    <option value="MOCK">Mock (Console Output)</option>
                                    <option value="REAL">Real (Twilio)</option>
                                </select>
                            </div>
                            <div className="space-y-2">
                                <label className="text-sm font-medium">From Number</label>
                                <input
                                    type="text"
                                    name="smsFromNumber"
                                    defaultValue={hospitalConfig?.smsFromNumber || ''}
                                    placeholder="+1234567890"
                                    className="w-full p-3 rounded-lg border border-input bg-background"
                                />
                            </div>
                            <div className="space-y-2">
                                <label className="text-sm font-medium">SID</label>
                                <input
                                    type="text"
                                    name="smsSid"
                                    placeholder={hospitalConfig?.smsSid ? "********" : "Enter Twilio SID"}
                                    className="w-full p-3 rounded-lg border border-input bg-background"
                                />
                            </div>
                            <div className="space-y-2">
                                <label className="text-sm font-medium">Auth Token</label>
                                <input
                                    type="password"
                                    name="smsAuthToken"
                                    placeholder={hospitalConfig?.smsAuthToken ? "********" : "Enter Auth Token"}
                                    className="w-full p-3 rounded-lg border border-input bg-background"
                                />
                            </div>
                        </div>
                    </div>

                    <div className="pt-6 border-t border-border flex justify-end">
                        <button
                            type="submit"
                            className="px-6 py-2.5 bg-brand-cyan text-white rounded-lg font-medium hover:bg-brand-cyan/90 transition-colors shadow-sm"
                        >
                            Save Configuration
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
