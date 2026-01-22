import { requireUser } from '@/lib/auth';
import { prisma } from '@/lib/db';
import { redirect } from 'next/navigation';
import AnalyticsDashboard from '@/components/doctor/AnalyticsDashboard';

export default async function AdminAnalyticsPage() {
    const user = await requireUser();
    if (user.role !== 'INSTITUTION_ADMIN' && user.role !== 'SUPER_ADMIN' && user.role !== 'MANAGEMENT') {
        return redirect('/');
    }

    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const startOfWeek = new Date(today);
    startOfWeek.setDate(today.getDate() - today.getDay()); // Sunday

    const startOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);
    const startOfYear = new Date(today.getFullYear(), 0, 1);

    const allAppointments = await prisma.appointment.findMany({
        where: {
            startTime: { gte: startOfYear },
            status: { not: 'BLOCKED' }
        },
        include: {
            patient: { include: { user: true } },
            consultation: true
        },
        orderBy: { startTime: 'asc' }
    });

    const activeDoctorsCount = await prisma.doctorProfile.count({
        where: { status: 'ACTIVE' }
    });

    // Calculation Helper
    const calculateStats = (apps: any[], daysInRange: number) => {
        const completed = apps.filter(a => a.status === 'COMPLETED' || a.status === 'CONFIRMED').length;
        const cancelled = apps.filter(a => a.status === 'CANCELLED' || a.status === 'REJECTED').length;
        const uniquePatients = new Set(apps.map(a => a.patientId).filter(Boolean)).size;

        const revenue = apps.reduce((acc, app) => {
            if (app.status === 'COMPLETED' || app.status === 'CONFIRMED') {
                return acc + (app.consultation?.billingAmount || 150);
            }
            return acc;
        }, 0);

        // Capacity: Doctors * 8 hours * 2 slots/hour * Days
        // If doctors count is 0, avoid division by zero
        const effectiveDoctors = Math.max(activeDoctorsCount, 1);
        const totalSlots = effectiveDoctors * 16 * daysInRange;

        // Active bookings (occupying slots)
        const activeBookings = apps.filter(a => a.status !== 'CANCELLED' && a.status !== 'REJECTED').length;

        let utilization = 0;
        if (totalSlots > 0) {
            utilization = (activeBookings / totalSlots) * 100;
        }

        const unfilled = Math.max(0, totalSlots - activeBookings);

        return {
            totalAppointments: apps.length,
            completed,
            cancelled,
            uniquePatients,
            revenue,
            utilization: Math.round(utilization),
            unfilled,
            data: apps
        };
    };

    const getTrend = (apps: typeof allAppointments, range: 'daily' | 'weekly' | 'monthly' | 'yearly') => {
        const map = new Map<string, { count: number, revenue: number, patients: Set<string> }>();

        // Gap Filling Initialization
        if (range === 'weekly') {
            for (let i = 0; i < 7; i++) {
                const d = new Date(startOfWeek);
                d.setDate(d.getDate() + i);
                map.set(d.toISOString().split('T')[0], { count: 0, revenue: 0, patients: new Set() });
            }
        } else if (range === 'monthly') {
            const daysInMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
            for (let i = 1; i <= daysInMonth; i++) {
                const d = new Date(now.getFullYear(), now.getMonth(), i);
                map.set(d.toISOString().split('T')[0], { count: 0, revenue: 0, patients: new Set() });
            }
        } else if (range === 'yearly') {
            for (let i = 0; i < 12; i++) {
                const key = `${now.getFullYear()}-${String(i + 1).padStart(2, '0')}`;
                map.set(key, { count: 0, revenue: 0, patients: new Set() });
            }
        } else if (range === 'daily') {
            map.set(today.toISOString().split('T')[0], { count: 0, revenue: 0, patients: new Set() });
        }

        apps.forEach(a => {
            const key = range === 'yearly'
                ? `${new Date(a.startTime).getFullYear()}-${String(new Date(a.startTime).getMonth() + 1).padStart(2, '0')}`
                : a.startTime.toISOString().split('T')[0];

            if (map.has(key)) {
                const entry = map.get(key)!;
                entry.count += 1;
                if (a.status === 'COMPLETED' || a.status === 'CONFIRMED') {
                    entry.revenue += (a.consultation?.billingAmount || 150);
                }
                if (a.patientId) entry.patients.add(a.patientId);
            }
        });

        return Array.from(map.entries())
            .map(([date, data]) => {
                const dateParts = date.split('-');
                let daysTrend = 1;

                if (range === 'yearly') {
                    const year = parseInt(dateParts[0]);
                    const month = parseInt(dateParts[1]);
                    daysTrend = new Date(year, month, 0).getDate();
                }

                const effectiveDoctors = Math.max(activeDoctorsCount, 1);
                const divisor = effectiveDoctors * 16 * daysTrend;
                const utilizationTrend = divisor > 0 ? Math.min(Math.round((data.count / divisor) * 100), 100) : 0;

                return {
                    date,
                    count: data.count,
                    revenue: data.revenue,
                    patients: data.patients.size,
                    utilization: utilizationTrend
                };
            })
            .sort((a, b) => a.date.localeCompare(b.date));
    };

    const dailyApps = allAppointments.filter(a => a.startTime >= today && a.startTime < tomorrow);
    const weeklyApps = allAppointments.filter(a => a.startTime >= startOfWeek);
    const monthlyApps = allAppointments.filter(a => a.startTime >= startOfMonth);

    const dailyStats = calculateStats(dailyApps, 1);
    const weeklyStats = calculateStats(weeklyApps, 7);
    const monthlyStats = calculateStats(monthlyApps, 30);
    const yearlyStats = calculateStats(allAppointments, 365);

    const trends = {
        daily: getTrend(dailyApps, 'daily'),
        weekly: getTrend(weeklyApps, 'weekly'),
        monthly: getTrend(monthlyApps, 'monthly'),
        yearly: getTrend(allAppointments, 'yearly')
    };

    return (
        <div className="space-y-6">
            <h2 className="text-3xl font-bold tracking-tight">System Analytics</h2>
            <p className="text-muted-foreground">Overview of system usage, revenue, and resource utilization.</p>

            <AnalyticsDashboard
                daily={dailyStats}
                weekly={weeklyStats}
                monthly={monthlyStats}
                yearly={yearlyStats}
                trends={trends}
            />
        </div>
    );
}
