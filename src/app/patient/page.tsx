import React from 'react';
import { Calendar, Clock, ArrowRight } from 'lucide-react';

import Link from 'next/link';
import { redirect } from 'next/navigation';
import { prisma } from '@/lib/db';
import { requireUser } from '@/lib/auth';

export default async function PatientDashboard() {
    const user = await requireUser();

    if (user.role !== 'PATIENT' || !user.patientProfile) {
        return redirect('/');
    }

    const now = new Date();
    const upcoming = await prisma.appointment.findFirst({
        where: {
            patientId: user.patientProfile.id,
            startTime: { gte: now },
            status: { in: ['PENDING', 'CONFIRMED'] }
        },
        include: { doctor: { include: { user: true, department: true } } },
        orderBy: { startTime: 'asc' }
    });

    return (
        <div className="space-y-6">
            <div>
                <h2 className="text-3xl font-bold tracking-tight">Welcome, {user.name}</h2>
                <p className="text-muted-foreground">Manage your health and appointments.</p>
            </div>

            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                <div className="rounded-xl border border-border bg-card text-card-foreground shadow p-6">
                    <h3 className="font-semibold mb-2">Upcoming Appointment</h3>
                    {upcoming ? (
                        <>
                            <div className="flex items-start gap-3 mt-4">
                                <div className="p-2 bg-brand-cyan/10 rounded-lg text-brand-cyan">
                                    <Calendar size={20} />
                                </div>
                                <div>
                                    <p className="font-medium">{upcoming.doctor.user.name} - {upcoming.doctor.department.name}</p>
                                    <p className="text-sm text-muted-foreground">
                                        {new Date(upcoming.startTime).toLocaleDateString()} at {new Date(upcoming.startTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                    </p>
                                    <p className="text-xs text-brand-green mt-1 font-medium">{upcoming.status}</p>
                                </div>
                            </div>
                            <button className="w-full mt-4 py-2 text-sm border border-border rounded-lg hover:bg-accent transition-colors">
                                View Details
                            </button>
                        </>
                    ) : (
                        <div className="mt-4 text-sm text-muted-foreground">No upcoming appointments.</div>
                    )}
                </div>

                <div className="rounded-xl border border-border bg-card text-card-foreground shadow p-6">
                    <h3 className="font-semibold mb-2">Quick Actions</h3>
                    <div className="space-y-2 mt-4">
                        <Link href="/patient/book" className="w-full flex items-center justify-between p-3 rounded-lg bg-accent/50 hover:bg-accent transition-colors">
                            <span className="text-sm font-medium">Book New Appointment</span>
                            <ArrowRight size={16} />
                        </Link>
                        <Link href="/patient/history" className="w-full flex items-center justify-between p-3 rounded-lg bg-accent/50 hover:bg-accent transition-colors">
                            <span className="text-sm font-medium">View History</span>
                            <ArrowRight size={16} />
                        </Link>
                        <button className="w-full flex items-center justify-between p-3 rounded-lg bg-accent/50 hover:bg-accent transition-colors">
                            <span className="text-sm font-medium">Request Prescription</span>
                            <ArrowRight size={16} />
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}
