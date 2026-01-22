import { prisma } from '@/lib/db';
import { requireUser } from '@/lib/auth';
import { redirect } from 'next/navigation';
import DoctorsManagement from '@/components/admin/DoctorsManagement';

export default async function AdminDoctorsPage() {
    const user = await requireUser();

    // Check if user is Admin
    if (user.role !== 'INSTITUTION_ADMIN' && user.role !== 'SUPER_ADMIN') {
        return redirect('/');
    }

    const doctors = await prisma.user.findMany({
        where: { role: 'DOCTOR' },
        include: {
            doctorProfile: {
                include: { department: true }
            }
        },
        orderBy: { name: 'asc' }
    });

    const departments = await prisma.department.findMany({
        orderBy: { name: 'asc' }
    });

    return (
        <DoctorsManagement initialDoctors={doctors} departments={departments} />
    );
}
