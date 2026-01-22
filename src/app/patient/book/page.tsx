import { prisma } from '@/lib/db';
import { requireUser } from '@/lib/auth';
import BookingFormWrapper from './BookingFormWrapper';

export default async function BookAppointmentPage() {
    const user = await requireUser();

    // Fetch all departments
    const departmentsRaw = await prisma.department.findMany({
        orderBy: { name: 'asc' }
    });
    const departments = departmentsRaw.map(d => ({ id: d.id, name: d.name }));

    // Fetch all doctors with their profiles
    const doctorsRaw = await prisma.user.findMany({
        where: { role: 'DOCTOR', doctorProfile: { isNot: null } },
        include: { doctorProfile: { include: { department: true } } },
        orderBy: { name: 'asc' }
    });

    const doctors = doctorsRaw.map(d => ({
        id: d.doctorProfile!.id, // Must be DoctorProfile ID
        name: d.name,
        departmentId: d.doctorProfile!.departmentId,
        doctorProfile: {
            department: { name: d.doctorProfile!.department?.name || 'Unknown' },
            bio: d.doctorProfile!.bio || '',
            qualification: d.doctorProfile!.qualification || ''
        }
    }));

    return (
        <div className="max-w-2xl mx-auto space-y-6">
            <div>
                <h2 className="text-3xl font-bold tracking-tight">Book Appointment</h2>
                <p className="text-muted-foreground">Select a department and doctor to schedule your visit.</p>
            </div>

            <div className="bg-card border border-border rounded-xl p-6 shadow-sm">
                <BookingFormWrapper
                    departments={departments}
                    doctors={doctors}
                    patientId={user.patientProfile!.id}
                />
            </div>
        </div>
    );
}
