import React from 'react';
import { redirect, notFound } from 'next/navigation';
import { requireUser } from '@/lib/auth';
import { prisma } from '@/lib/db';
import InvoiceView from './InvoiceView';

export default async function InvoicePage({ params }: { params: Promise<{ consultationId: string }> }) {
    const { consultationId } = await params;
    const user = await requireUser();

    const isAllowedRole = ['PATIENT', 'DOCTOR', 'INSTITUTION_ADMIN', 'SUPER_ADMIN'].includes(user.role);

    if (!isAllowedRole) {
        return redirect('/');
    }

    const consultation = await prisma.consultation.findUnique({
        where: { id: consultationId },
        include: {
            appointment: {
                include: {
                    patient: {
                        include: { user: true }
                    },
                    doctor: {
                        include: {
                            user: true,
                            department: true
                        }
                    }
                }
            }
        }
    });

    if (!consultation) {
        return notFound();
    }

    // Verify access rights
    const isPatient = user.role === 'PATIENT';
    const isDoctor = user.role === 'DOCTOR';
    const isAdmin = ['INSTITUTION_ADMIN', 'SUPER_ADMIN'].includes(user.role);

    if (isPatient && consultation.appointment.patient?.userId !== user.id) {
        return redirect('/patient');
    }

    if (isDoctor && consultation.appointment.doctorId !== user.doctorProfile?.id) {
        // Only allow the doctor who performed the consultation to view the invoice
        // Or allow any doctor if specified? For now, restrict to the assigned doctor.
        return redirect('/doctor');
    }

    const hospitalConfig = await prisma.hospitalConfig.findFirst();

    return (
        <InvoiceView
            consultation={consultation}
            hospitalConfig={hospitalConfig}
        />
    );
}
