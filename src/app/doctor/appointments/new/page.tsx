import { requireUser } from '@/lib/auth';
import { prisma } from '@/lib/db';
import { redirect } from 'next/navigation';
import DoctorBookingForm from './DoctorBookingForm';

export default async function NewAppointmentPage() {
    const user = await requireUser();

    if (user.role !== 'DOCTOR' || !user.doctorProfile) {
        redirect('/');
    }

    // Fetch all patients with their profiles
    const patients = await prisma.patientProfile.findMany({
        include: {
            user: {
                select: {
                    name: true,
                    email: true
                }
            }
        }
    });

    return (
        <div className="container py-8">
            <DoctorBookingForm
                patients={patients}
                doctorId={user.doctorProfile.id}
            />
        </div>
    );
}
