import React from 'react';
import { redirect } from 'next/navigation';
import { requireUser } from '@/lib/auth';
import { prisma } from '@/lib/db';
import Link from 'next/link';
import { Calendar, Clock, FileText, Download } from 'lucide-react';
import { format } from 'date-fns';

export default async function PatientHistoryPage() {
    const user = await requireUser();

    if (user.role !== 'PATIENT' || !user.patientProfile) {
        return redirect('/');
    }

    const appointments = await prisma.appointment.findMany({
        where: { patientId: user.patientProfile.id },
        include: {
            doctor: {
                include: {
                    user: true,
                    department: true
                }
            },
            consultation: true
        },
        orderBy: { startTime: 'desc' }
    });

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'COMPLETED':
                return 'bg-green-100 text-green-800 border-green-200';
            case 'CONFIRMED':
                return 'bg-blue-100 text-blue-800 border-blue-200';
            case 'PENDING':
                return 'bg-yellow-100 text-yellow-800 border-yellow-200';
            case 'CANCELLED':
                return 'bg-gray-100 text-gray-800 border-gray-200';
            case 'REJECTED':
                return 'bg-red-100 text-red-800 border-red-200';
            default:
                return 'bg-gray-100 text-gray-800 border-gray-200';
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h2 className="text-3xl font-bold tracking-tight">Appointment History</h2>
                    <p className="text-muted-foreground">View all your past and upcoming appointments</p>
                </div>
                <Link
                    href="/patient"
                    className="px-4 py-2 bg-brand-cyan text-white rounded-lg hover:bg-brand-cyan/90 transition-colors"
                >
                    Back to Dashboard
                </Link>
            </div>

            <div className="rounded-xl border border-border bg-card shadow">
                {appointments.length === 0 ? (
                    <div className="p-12 text-center text-muted-foreground">
                        <FileText size={48} className="mx-auto mb-4 opacity-50" />
                        <p>No appointments found</p>
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead className="bg-muted/30 border-b border-border">
                                <tr>
                                    <th className="px-6 py-4 text-left text-sm font-semibold whitespace-nowrap">Date & Time</th>
                                    <th className="px-6 py-4 text-left text-sm font-semibold whitespace-nowrap">Doctor</th>
                                    <th className="px-6 py-4 text-left text-sm font-semibold whitespace-nowrap">Department</th>
                                    <th className="px-6 py-4 text-left text-sm font-semibold whitespace-nowrap">Symptoms</th>
                                    <th className="px-6 py-4 text-left text-sm font-semibold whitespace-nowrap">Status</th>
                                    <th className="px-6 py-4 text-left text-sm font-semibold whitespace-nowrap">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-border">
                                {appointments.map((appointment) => (
                                    <tr key={appointment.id} className="hover:bg-muted/20 transition-colors">
                                        <td className="px-6 py-4">
                                            <div className="flex items-center gap-2 text-sm">
                                                <Calendar size={16} className="text-muted-foreground" />
                                                <div>
                                                    <div className="font-medium">
                                                        {format(new Date(appointment.startTime), 'MMM dd, yyyy')}
                                                    </div>
                                                    <div className="text-muted-foreground flex items-center gap-1">
                                                        <Clock size={12} />
                                                        {format(new Date(appointment.startTime), 'h:mm a')}
                                                    </div>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="font-medium">{appointment.doctor.user.name}</div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="text-sm">{appointment.doctor.department.name}</div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="text-sm text-muted-foreground max-w-xs truncate">
                                                {appointment.symptoms || 'N/A'}
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${getStatusColor(appointment.status)}`}>
                                                {appointment.status}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4">
                                            {appointment.status === 'COMPLETED' && appointment.consultation ? (
                                                <Link
                                                    href={`/patient/invoice/${appointment.consultation.id}`}
                                                    className="inline-flex items-center gap-2 px-3 py-1.5 text-sm bg-brand-cyan/10 text-brand-cyan rounded-lg hover:bg-brand-cyan/20 transition-colors"
                                                >
                                                    <FileText size={14} />
                                                    View Invoice
                                                </Link>
                                            ) : (
                                                <span className="text-sm text-muted-foreground">-</span>
                                            )}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </div>
    );
}
