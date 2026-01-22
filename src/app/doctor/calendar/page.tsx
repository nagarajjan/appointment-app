import CalendarView from "@/components/calendar/CalendarView";
import { toggleSlotAvailability } from '@/app/actions';
import { prisma } from '@/lib/db';
import { requireUser } from '@/lib/auth';
import { redirect } from 'next/navigation';

export default async function CalendarPage() {
    const user = await requireUser();

    if (user.role !== 'DOCTOR' || !user.doctorProfile) {
        return redirect('/');
    }

    const appointments = await prisma.appointment.findMany({
        where: {
            doctorId: user.doctorProfile.id
        },
        include: {
            patient: {
                include: { user: true }
            }
        }
    });

    const calendarAppointments = appointments.map(apt => ({
        id: apt.id,
        patientName: apt.patient ? apt.patient.user.name : 'Blocked Slot',
        type: apt.status === 'BLOCKED' ? 'Blocked' : 'Consultation', // Default type
        startTime: apt.startTime, // NextJS server component might serialization issue if not converted to string? 
        // Actually for Client Component props, Dates are allowed if passed from Server Component in Next 13+ app directory (uses React Server Components payload).
        // But to be safe and consistent with my interface which allows string | Date, passing Date is fine if it works, or I can .toISOString() it.
        // Let's passed it as Date, if it fails I'll switch to string.
        endTime: apt.endTime,
        status: apt.status,
        details: apt.symptoms || ''
    }));

    return (
        <div className="h-[calc(100vh-100px)]">
            <CalendarView
                appointments={calendarAppointments}
                doctorId={user.doctorProfile.id}
                onSlotClick={toggleSlotAvailability}
                initialDate={new Date().toISOString()}
            />
        </div>
    );
}
