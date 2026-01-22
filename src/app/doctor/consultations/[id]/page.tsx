import { prisma } from '@/lib/db';
import ConsultationForm from './ConsultationForm';
import PatientHistoryList from './PatientHistoryList';
import { requireUser } from '@/lib/auth';
import { redirect } from 'next/navigation';
import { format } from 'date-fns';
import { Calendar, Clock, User, FileText, AlertTriangle } from 'lucide-react';
import Link from 'next/link';

export default async function ConsultationPage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = await params;
    const user = await requireUser();

    if (user.role !== 'DOCTOR') {
        redirect('/');
    }

    const appointment = await prisma.appointment.findUnique({
        where: { id },
        include: {
            patient: {
                include: {
                    user: true,
                    appointments: {
                        where: {
                            status: 'COMPLETED',
                            id: { not: id } // Exclude current
                        },
                        orderBy: { startTime: 'desc' },
                        take: 5,
                        include: { consultation: true }
                    }
                }
            },
            consultation: true
        }
    });

    if (!appointment) {
        return <div>Appointment not found</div>;
    }

    return (
        <div className="h-[calc(100vh-100px)] flex gap-6">
            {/* Left Panel: Patient History & Details */}
            <div className="w-1/3 flex flex-col gap-6 overflow-hidden">
                {/* Patient Card */}
                <div className="bg-card border border-border rounded-xl p-6 shadow-sm">
                    <div className="flex items-center gap-4 mb-4">
                        <div className="w-16 h-16 rounded-full bg-brand-cyan/20 flex items-center justify-center text-brand-cyan text-2xl font-bold">
                            {appointment.patient?.user.name.charAt(0) || 'P'}
                        </div>
                        <div>
                            <h2 className="text-xl font-bold">{appointment.patient?.user.name || 'Patient'}</h2>
                            <p className="text-muted-foreground">{appointment.patient?.user.email || 'N/A'}</p>
                        </div>
                    </div>

                    <div className="space-y-3 pt-4 border-t border-border">
                        <div className="flex items-center gap-2 text-sm">
                            <Calendar size={16} className="text-muted-foreground" />
                            <span>{format(appointment.startTime, 'PPP')}</span>
                        </div>
                        <div className="flex items-center gap-2 text-sm">
                            <Clock size={16} className="text-muted-foreground" />
                            <span>{format(appointment.startTime, 'p')} - {format(appointment.endTime, 'p')}</span>
                        </div>
                        <div className="flex items-start gap-2 text-sm">
                            <AlertTriangle size={16} className="text-muted-foreground mt-0.5" />
                            <span className="font-medium">Reason: {appointment.symptoms}</span>
                        </div>
                    </div>
                </div>

                {/* History */}
                <div className="bg-card border border-border rounded-xl flex-1 overflow-hidden flex flex-col">
                    <div className="p-4 border-b border-border bg-muted/30">
                        <h3 className="font-semibold flex items-center gap-2">
                            <FileText size={18} /> Medical History
                        </h3>
                    </div>
                    <PatientHistoryList history={appointment.patient?.appointments.map(a => ({
                        id: a.id,
                        startTime: a.startTime.toISOString(),
                        status: a.status,
                        consultation: a.consultation ? {
                            diagnosis: a.consultation.diagnosis || undefined,
                            details: a.consultation.details || undefined
                        } : null
                    })) || []} />
                </div>
            </div>

            {/* Right Panel: Consultation Form */}
            <div className="flex-1 bg-card border border-border rounded-xl shadow-sm overflow-hidden flex flex-col">
                <div className="p-4 border-b border-border flex justify-between items-center bg-muted/30">
                    <h3 className="font-semibold">Consultation Notes</h3>
                    <div className="flex gap-2">
                        <Link href="/doctor/calendar" className="px-3 py-1.5 text-sm text-muted-foreground hover:bg-accent rounded-md">
                            Cancel / Back
                        </Link>
                    </div>
                </div>

                <div className="p-6 overflow-y-auto flex-1">
                    <ConsultationForm
                        appointment={{
                            ...appointment,
                            startTime: appointment.startTime.toISOString(),
                            endTime: appointment.endTime.toISOString(),
                            createdAt: appointment.createdAt.toISOString(),
                        }}
                        currency={(await prisma.hospitalConfig.findFirst())?.currency || '$'}
                    />
                </div>
            </div>
        </div>
    );
}
