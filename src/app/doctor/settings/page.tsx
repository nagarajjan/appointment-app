import React from 'react';
import { redirect } from 'next/navigation';
import { requireUser } from '@/lib/auth';
import { User, Mail, Briefcase, Award, FileText } from 'lucide-react';

export default async function DoctorSettingsPage() {
    const user = await requireUser();

    if (user.role !== 'DOCTOR' || !user.doctorProfile) {
        return redirect('/');
    }

    return (
        <div className="space-y-6">
            <div>
                <h2 className="text-3xl font-bold tracking-tight">Settings</h2>
                <p className="text-muted-foreground">Manage your profile and preferences</p>
            </div>

            {/* Profile Information */}
            <div className="rounded-xl border border-border bg-card shadow p-6">
                <h3 className="text-xl font-semibold mb-6">Profile Information</h3>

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
                                Email
                            </label>
                            <div className="p-3 rounded-lg border border-input bg-muted/50">
                                {user.email}
                            </div>
                        </div>

                        <div className="space-y-2">
                            <label className="text-sm font-medium flex items-center gap-2">
                                <Briefcase size={16} className="text-brand-cyan" />
                                Department
                            </label>
                            <div className="p-3 rounded-lg border border-input bg-muted/50">
                                {user.doctorProfile.department.name}
                            </div>
                        </div>

                        <div className="space-y-2">
                            <label className="text-sm font-medium flex items-center gap-2">
                                <Award size={16} className="text-brand-cyan" />
                                Experience
                            </label>
                            <div className="p-3 rounded-lg border border-input bg-muted/50">
                                {user.doctorProfile.experience || 'N/A'} years
                            </div>
                        </div>
                    </div>

                    <div className="space-y-2">
                        <label className="text-sm font-medium flex items-center gap-2">
                            <Award size={16} className="text-brand-cyan" />
                            Qualification
                        </label>
                        <div className="p-3 rounded-lg border border-input bg-muted/50">
                            {user.doctorProfile.qualification || 'Not specified'}
                        </div>
                    </div>

                    <div className="space-y-2">
                        <label className="text-sm font-medium flex items-center gap-2">
                            <FileText size={16} className="text-brand-cyan" />
                            Bio
                        </label>
                        <div className="p-3 rounded-lg border border-input bg-muted/50 min-h-[100px]">
                            {user.doctorProfile.bio || 'No bio provided'}
                        </div>
                    </div>
                </div>
            </div>

            {/* Preferences Section */}
            <div className="rounded-xl border border-border bg-card shadow p-6">
                <h3 className="text-xl font-semibold mb-6">Preferences</h3>

                <div className="space-y-4">
                    <div className="flex items-center justify-between p-4 rounded-lg border border-border bg-muted/30">
                        <div>
                            <p className="font-medium">Email Notifications</p>
                            <p className="text-sm text-muted-foreground">Receive email notifications for new appointments</p>
                        </div>
                        <div className="text-sm text-muted-foreground">
                            Enabled
                        </div>
                    </div>

                    <div className="flex items-center justify-between p-4 rounded-lg border border-border bg-muted/30">
                        <div>
                            <p className="font-medium">Appointment Reminders</p>
                            <p className="text-sm text-muted-foreground">Get reminded about upcoming appointments</p>
                        </div>
                        <div className="text-sm text-muted-foreground">
                            Enabled
                        </div>
                    </div>
                </div>
            </div>

            <div className="text-sm text-muted-foreground">
                <p>To update your profile information, please contact the administrator.</p>
            </div>
        </div>
    );
}
