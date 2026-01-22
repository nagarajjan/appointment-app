import React from 'react';
import { Users, Building2, TrendingUp, AlertCircle, Settings } from 'lucide-react';
import { prisma } from '@/lib/db';
import Link from 'next/link';

export default async function AdminDashboard() {
    const doctorCount = await prisma.user.count({ where: { role: 'DOCTOR' } });
    const departmentCount = await prisma.department.count();
    const patientCount = await prisma.user.count({ where: { role: 'PATIENT' } });
    const pendingAppointments = await prisma.appointment.count({ where: { status: 'PENDING' } });

    const recentUsers = await prisma.user.findMany({
        take: 3,
        orderBy: { createdAt: 'desc' },
        include: { doctorProfile: { include: { department: true } }, patientProfile: true }
    });

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h2 className="text-3xl font-bold tracking-tight">Admin Overview</h2>
                    <p className="text-muted-foreground">System status and institution metrics.</p>
                </div>
                <Link
                    href="/admin/settings"
                    className="flex items-center gap-2 px-4 py-2 bg-brand-cyan text-white rounded-lg hover:bg-brand-cyan/90 transition-colors"
                >
                    <Settings size={18} />
                    Hospital Settings
                </Link>
            </div>

            {/* Stats Grid */}
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                <StatCard title="Total Doctors" value={doctorCount.toString()} icon={<Users className="h-4 w-4 text-blue-500" />} />
                <StatCard title="Departments" value={departmentCount.toString()} icon={<Building2 className="h-4 w-4 text-orange-500" />} />
                <StatCard title="Total Patients" value={patientCount.toString()} icon={<TrendingUp className="h-4 w-4 text-green-500" />} />
                <StatCard title="Pending Appts" value={pendingAppointments.toString()} icon={<AlertCircle className="h-4 w-4 text-red-500" />} />
            </div>

            {/* Recent Activity */}
            <div className="rounded-xl border border-border bg-card text-card-foreground shadow">
                <div className="p-6 border-b border-border">
                    <h3 className="font-semibold">Recent Registrations</h3>
                </div>
                <div className="p-6">
                    <div className="space-y-4">
                        {recentUsers.map((user) => (
                            <div key={user.id} className="flex items-center justify-between border-b border-border/50 pb-4 last:border-0 last:pb-0">
                                <div>
                                    <p className="font-medium">{user.role === 'DOCTOR' ? 'New Doctor Account' : 'New Patient Account'}</p>
                                    <p className="text-sm text-muted-foreground">{user.name} - {user.email}</p>
                                </div>
                                <span className="text-xs text-muted-foreground">{user.createdAt.toLocaleDateString()}</span>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
}

function StatCard({ title, value, icon }: { title: string; value: string; icon: React.ReactNode }) {
    return (
        <div className="rounded-xl border border-border bg-card text-card-foreground shadow p-6">
            <div className="flex flex-row items-center justify-between space-y-0 pb-2">
                <h3 className="tracking-tight text-sm font-medium">{title}</h3>
                {icon}
            </div>
            <div className="pt-2">
                <div className="text-2xl font-bold">{value}</div>
            </div>
        </div>
    );
}
