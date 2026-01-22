import React from 'react';
import { requireUser } from '@/lib/auth';
import { redirect } from 'next/navigation';
import { prisma } from '@/lib/db';
import DepartmentsManagement from '@/components/admin/DepartmentsManagement';

export default async function AdminDepartmentsPage() {
    const user = await requireUser();
    if (user.role !== 'INSTITUTION_ADMIN' && user.role !== 'SUPER_ADMIN') {
        return redirect('/');
    }

    const departments = await prisma.department.findMany({
        include: {
            _count: {
                select: { doctors: true }
            }
        },
        orderBy: { name: 'asc' }
    });

    return (
        <DepartmentsManagement initialDepartments={departments} />
    );
}
