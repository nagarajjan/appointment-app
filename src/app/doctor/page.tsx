import React from 'react';
import { Users, Calendar, Clock, DollarSign } from 'lucide-react';
import { cn } from '@/lib/utils';

import Link from 'next/link';
import { redirect } from 'next/navigation';
import { prisma } from '@/lib/db';
import { requireUser } from '@/lib/auth';
import AnalyticsDashboard from '@/components/doctor/AnalyticsDashboard';

async function getStatsForRange(start: Date, end: Date, doctorId: string) {
    // Legacy function kept if needed, but we will use optimized fetching in DashboardPage
    const appointments = await prisma.appointment.findMany({
        where: {
            doctorId,
            startTime: { gte: start, lt: end },
            status: { not: 'BLOCKED' }
        }
    });

    const days = Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24));
    return calculateStats(appointments, Math.max(days, 1));
}

const calculateStats = (apps: any[], daysInRange: number) => {
    const completed = apps.filter(a => a.status === 'COMPLETED' || a.status === 'CONFIRMED').length;
    const cancelled = apps.filter(a => a.status === 'CANCELLED' || a.status === 'REJECTED').length;
    const uniquePatients = new Set(apps.map(a => a.patientId).filter(Boolean)).size;

    // Calculate total revenue from consultations if available, else fallback
    const revenue = apps.reduce((sum, a) => {
        if (a.status !== 'COMPLETED' && a.status !== 'CONFIRMED') return sum;
        return sum + (a.consultation?.billingAmount || 150);
    }, 0);

    // Capacity: Assuming 16 slots per day (8 hours, 30 min each)
    const totalSlots = 16 * daysInRange;
    const utilization = totalSlots > 0 ? Math.min(Math.round((apps.length / totalSlots) * 100), 100) : 0;
    const unfilled = Math.max(totalSlots - apps.length, 0);

    return {
        totalAppointments: apps.length,
        completed,
        cancelled,
        uniquePatients,
        revenue,
        utilization,
        unfilled,
        data: apps
    };
};

export default async function DashboardPage() {
    const user = await requireUser();

    if (user.role !== 'DOCTOR' || !user.doctorProfile) {
        return redirect('/');
    }

    const doctorId = user.doctorProfile.id;

    // Optimized: Fetch all appointments for the current year once
    const startOfYear = new Date(new Date().getFullYear(), 0, 1);
    const allAppointments = await prisma.appointment.findMany({
        where: {
            doctorId,
            startTime: { gte: startOfYear },
            status: { not: 'BLOCKED' }
        },
        include: {
            patient: { include: { user: true } },
            consultation: true
        },
        orderBy: { startTime: 'asc' }
    });

    // ... (logic for today, startOfWeek, startOfMonth remains same)

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const startOfWeek = new Date(today);
    startOfWeek.setDate(today.getDate() - today.getDay());

    const startOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);

    const dailyApps = allAppointments.filter(a => a.startTime >= today && a.startTime < tomorrow);
    const weeklyApps = allAppointments.filter(a => a.startTime >= startOfWeek);
    const monthlyApps = allAppointments.filter(a => a.startTime >= startOfMonth);

    const daysInMonth = new Date(today.getFullYear(), today.getMonth() + 1, 0).getDate();

    const dailyStats = calculateStats(dailyApps, 1);
    const weeklyStats = calculateStats(weeklyApps, 7);
    const monthlyStats = calculateStats(monthlyApps, daysInMonth);
    const yearlyStats = calculateStats(allAppointments, 365);

    const getTrend = (apps: typeof allAppointments, range: 'daily' | 'weekly' | 'monthly' | 'yearly') => {
        const map = new Map<string, { count: number; revenue: number; patients: Set<string> }>();

        // Gap Filling Initialization
        if (range === 'weekly') {
            for (let i = 0; i < 7; i++) {
                const d = new Date(startOfWeek);
                d.setDate(d.getDate() + i);
                map.set(d.toISOString().split('T')[0], { count: 0, revenue: 0, patients: new Set() });
            }
        } else if (range === 'monthly') {
            for (let i = 1; i <= daysInMonth; i++) {
                const d = new Date(today.getFullYear(), today.getMonth(), i);
                map.set(d.toISOString().split('T')[0], { count: 0, revenue: 0, patients: new Set() });
            }
        } else if (range === 'yearly') {
            for (let i = 0; i < 12; i++) {
                const key = `${today.getFullYear()}-${String(i + 1).padStart(2, '0')}`;
                map.set(key, { count: 0, revenue: 0, patients: new Set() });
            }
        } else if (range === 'daily') {
            map.set(today.toISOString().split('T')[0], { count: 0, revenue: 0, patients: new Set() });
        }

        apps.forEach(a => {
            const dateObj = new Date(a.startTime);
            const key = range === 'yearly'
                ? `${dateObj.getFullYear()}-${String(dateObj.getMonth() + 1).padStart(2, '0')}`
                : dateObj.toISOString().split('T')[0];

            if (map.has(key)) {
                const existing = map.get(key)!;
                existing.count += 1;
                existing.revenue += (a.consultation?.billingAmount || (a.status === 'COMPLETED' || a.status === 'CONFIRMED' ? 150 : 0));
                if (a.patientId) existing.patients.add(a.patientId);
            }
        });

        return Array.from(map.entries()).map(([date, stats]) => {
            const dateParts = date.split('-');
            let divisor = 16; // Default to daily slots

            if (range === 'yearly') {
                const year = parseInt(dateParts[0]);
                const month = parseInt(dateParts[1]);
                const daysInMonthTrend = new Date(year, month, 0).getDate();
                divisor = 16 * daysInMonthTrend;
            } else if (range === 'daily') {
                divisor = 16;
            }

            const utilizationTrend = divisor > 0 ? Math.min(Math.round((stats.count / divisor) * 100), 100) : 0;

            return {
                date,
                count: stats.count,
                revenue: stats.revenue,
                patients: stats.patients.size,
                utilization: utilizationTrend
            };
        }).sort((a, b) => a.date.localeCompare(b.date));
    };

    const trends = {
        daily: getTrend(dailyApps, 'daily'),
        weekly: getTrend(weeklyApps, 'weekly'),
        monthly: getTrend(monthlyApps, 'monthly'),
        yearly: getTrend(allAppointments, 'yearly')
    };

    // Fetch upcoming appointments (next 5)
    // Filter from allAppointments since it contains future ones (gte startOfYear)
    const upcomingAppointments = allAppointments
        .filter(a => a.startTime >= new Date())
        .sort((a, b) => a.startTime.getTime() - b.startTime.getTime())
        .slice(0, 5);

    const hospitalConfig = await prisma.hospitalConfig.findFirst();

    return (
        <div className="space-y-8">
            <div>
                <h2 className="text-3xl font-bold tracking-tight bg-gradient-to-r from-brand-cyan to-brand-green bg-clip-text text-transparent">
                    Dashboard Overview
                </h2>
                <p className="text-muted-foreground">Welcome back, {user.name}.</p>
            </div>

            {/* Analytics Section */}
            <AnalyticsDashboard
                daily={dailyStats}
                weekly={weeklyStats}
                monthly={monthlyStats}
                yearly={yearlyStats}
                trends={trends}
                currency={hospitalConfig?.currency || '$'}
            />

            {/* Recent Activity & Schedule */}
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-7 ">
                <div className="col-span-4 rounded-xl border border-border bg-card text-card-foreground shadow-sm">
                    <div className="p-6 flex flex-col space-y-1.5 border-b border-border/50">
                        <h3 className="font-semibold text-lg">Upcoming Appointments</h3>
                        <p className="text-sm text-muted-foreground">
                            Next {upcomingAppointments.length} scheduled visits.
                        </p>
                    </div>
                    <div className="p-6">
                        {upcomingAppointments.length === 0 ? (
                            <div className="text-center py-10 text-muted-foreground bg-accent/5 rounded-lg border border-dashed border-border">
                                No upcoming appointments found.
                            </div>
                        ) : (
                            <div className="space-y-1">
                                {upcomingAppointments.map(appt => (
                                    <div key={appt.id} className="group flex items-center justify-between p-3 rounded-lg hover:bg-accent transition-colors border border-transparent hover:border-border">
                                        <div className="flex items-center gap-4">
                                            <div className={`w-2 h-10 rounded-full ${appt.status === 'CONFIRMED' ? 'bg-brand-cyan' :
                                                appt.status === 'COMPLETED' ? 'bg-green-500' : 'bg-gray-300'
                                                }`}></div>
                                            <div>
                                                <p className="font-medium">{appt.patient?.user.name || 'Unknown Patient'}</p>
                                                <p className="text-xs text-muted-foreground flex items-center gap-1">
                                                    <Clock size={12} />
                                                    {new Date(appt.startTime).toLocaleDateString()} {new Date(appt.startTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                                </p>
                                            </div>
                                        </div>
                                        <div className="text-right">
                                            <span className={`inline-flex items-center px-2 py-1 rounded text-xs font-medium ${appt.status === 'CONFIRMED' ? 'bg-blue-100 text-blue-700' :
                                                appt.status === 'COMPLETED' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-700'
                                                }`}>
                                                {appt.status}
                                            </span>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                        <div className="mt-6">
                            <Link href="/doctor/calendar" className="w-full block text-center py-2 text-sm font-medium text-brand-cyan border border-brand-cyan/20 rounded-lg hover:bg-brand-cyan/5 transition-colors">
                                View Full Calendar
                            </Link>
                        </div>
                    </div>
                </div>

                <div className="col-span-3 space-y-6">
                    <div className="rounded-xl border border-border bg-card text-card-foreground shadow-sm p-6">
                        <h3 className="font-semibold text-lg mb-4">Quick Actions</h3>
                        <div className="space-y-3">
                            <QuickActionButton href="/doctor/appointments/new" label="New Appointment" icon={<Calendar size={18} />} />
                            <QuickActionButton href="/doctor/patients" label="Search Patient" icon={<Users size={18} />} />
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

function QuickActionButton({ href, label, icon }: { href: string; label: string; icon: React.ReactNode }) {
    return (
        <Link href={href} className="flex items-center gap-3 w-full p-3 rounded-lg border border-border hover:bg-accent transition-colors text-sm font-medium">
            <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-primary">
                {icon}
            </div>
            {label}
        </Link>
    );
}
