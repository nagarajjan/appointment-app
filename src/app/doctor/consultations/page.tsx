import React from 'react';
import { requireUser } from '@/lib/auth';
import { redirect } from 'next/navigation';
import { prisma } from '@/lib/db';
import { Search, Filter, Calendar, Clock, FileText } from 'lucide-react';
import Link from 'next/link';

export default async function DoctorConsultationsPage() {
    const user = await requireUser();
    if (user.role !== 'DOCTOR' && user.role !== 'SUPER_ADMIN') {
        return redirect('/');
    }

    const doctorProfile = await prisma.doctorProfile.findUnique({
        where: { userId: user.id }
    });

    if (!doctorProfile) {
        return <div>Doctor profile not found.</div>;
    }

    const consultations = await prisma.appointment.findMany({
        where: {
            doctorId: doctorProfile.id,
            status: { in: ['COMPLETED', 'CONFIRMED'] }
        },
        include: {
            patient: {
                include: { user: true }
            }
        },
        orderBy: { startTime: 'desc' },
        take: 20
    });

    return (
        <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h2 className="text-3xl font-bold tracking-tight">Consultations</h2>
                    <p className="text-muted-foreground">Review and manage patient consultations.</p>
                </div>
            </div>

            {/* Filters */}
            <div className="flex gap-4">
                <div className="relative flex-1 max-w-sm">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" size={18} />
                    <input
                        type="text"
                        placeholder="Search consultations..."
                        className="w-full pl-10 pr-4 py-2 rounded-lg border border-input bg-background"
                    />
                </div>
                <button className="p-2 border border-input rounded-lg hover:bg-accent text-muted-foreground">
                    <Filter size={20} />
                </button>
            </div>

            {/* Consultation List */}
            <div className="bg-card border border-border rounded-xl shadow-sm overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-sm text-left">
                        <thead className="text-xs text-muted-foreground uppercase bg-muted/50 border-b border-border">
                            <tr>
                                <th className="px-6 py-3">Patient</th>
                                <th className="px-6 py-3">Date & Time</th>
                                <th className="px-6 py-3">Type</th>
                                <th className="px-6 py-3">Status</th>
                                <th className="px-6 py-3">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {consultations.length > 0 ? (
                                (consultations as any[]).map((apt) => (
                                    <tr key={apt.id} className="bg-card border-b border-border hover:bg-accent/5 transition-colors">
                                        <td className="px-6 py-4 font-medium">
                                            <div className="flex items-center gap-3">
                                                <div className="w-8 h-8 rounded-full bg-brand-cyan/10 text-brand-cyan flex items-center justify-center font-bold text-xs">
                                                    {(apt.patient.user.name || 'P').charAt(0)}
                                                </div>
                                                <div>
                                                    <p>{apt.patient.user.name}</p>
                                                    <p className="text-xs text-muted-foreground">{apt.patient.user.email}</p>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="flex flex-col">
                                                <span className="flex items-center gap-2"><Calendar size={14} className="text-muted-foreground" /> {new Date(apt.startTime).toLocaleDateString()}</span>
                                                <span className="flex items-center gap-2 text-muted-foreground mt-1"><Clock size={14} /> {new Date(apt.startTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} - {new Date(apt.endTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <span className="px-2 py-1 rounded bg-blue-100 text-blue-700 text-xs">
                                                {apt.type}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4">
                                            <span className={`px-2 py-1 rounded text-xs font-medium ${apt.status === 'COMPLETED' ? 'bg-green-100 text-green-700' : 'bg-blue-100 text-blue-700'
                                                }`}>
                                                {apt.status}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4">
                                            <Link
                                                href={`/doctor/consultations/${apt.id}`}
                                                className="text-brand-cyan hover:underline flex items-center gap-1"
                                            >
                                                Details
                                            </Link>
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan={5} className="px-6 py-12 text-center text-muted-foreground">
                                        No consultations found.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}
