import { prisma } from '@/lib/db';
import { requireUser } from '@/lib/auth';
import { redirect } from 'next/navigation';

export default async function PatientAppointmentsPage() {
    const user = await requireUser();

    if (user.role !== 'PATIENT' || !user.patientProfile) {
        return redirect('/');
    }

    const appointments = await prisma.appointment.findMany({
        where: {
            patientId: user.patientProfile.id
        },
        include: {
            doctor: {
                include: { user: true, department: true }
            }
        },
        orderBy: { startTime: 'desc' }
    });

    return (
        <div className="space-y-6">
            <div>
                <h2 className="text-3xl font-bold tracking-tight">My Appointments</h2>
                <p className="text-muted-foreground">View your upcoming and past appointments.</p>
            </div>

            <div className="rounded-md border border-border">
                <div className="relative w-full overflow-auto">
                    <table className="w-full caption-bottom text-sm text-left">
                        <thead className="[&_tr]:border-b">
                            <tr className="border-b transition-colors hover:bg-muted/50 data-[state=selected]:bg-muted">
                                <th className="h-12 px-4 align-middle font-medium text-muted-foreground">Date & Time</th>
                                <th className="h-12 px-4 align-middle font-medium text-muted-foreground">Doctor</th>
                                <th className="h-12 px-4 align-middle font-medium text-muted-foreground">Department</th>
                                <th className="h-12 px-4 align-middle font-medium text-muted-foreground">Status</th>
                                <th className="h-12 px-4 align-middle font-medium text-muted-foreground">Details</th>
                            </tr>
                        </thead>
                        <tbody className="[&_tr:last-child]:border-0">
                            {appointments.length === 0 ? (
                                <tr>
                                    <td colSpan={5} className="p-4 text-center text-muted-foreground">No appointments found.</td>
                                </tr>
                            ) : (
                                appointments.map((apt) => (
                                    <tr key={apt.id} className="border-b transition-colors hover:bg-muted/50 data-[state=selected]:bg-muted">
                                        <td className="p-4 align-middle">
                                            {new Date(apt.startTime).toLocaleDateString()} at {new Date(apt.startTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                        </td>
                                        <td className="p-4 align-middle">{apt.doctor.user.name}</td>
                                        <td className="p-4 align-middle">{apt.doctor.department.name}</td>
                                        <td className="p-4 align-middle">
                                            <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${apt.status === 'CONFIRMED' ? 'bg-green-100 text-green-800' :
                                                    apt.status === 'PENDING' ? 'bg-yellow-100 text-yellow-800' :
                                                        'bg-gray-100 text-gray-800'
                                                }`}>
                                                {apt.status}
                                            </span>
                                        </td>
                                        <td className="p-4 align-middle text-muted-foreground">{apt.symptoms}</td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}
