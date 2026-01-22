import React from 'react';
import { prisma } from '@/lib/db';
import { requireUser } from '@/lib/auth';
import { redirect } from 'next/navigation';
import SymptomsManagement from '@/components/admin/SymptomsManagement';

export const dynamic = 'force-dynamic';

export default async function AdminSymptomsPage() {
    const user = await requireUser();
    if (user.role !== 'INSTITUTION_ADMIN' && user.role !== 'SUPER_ADMIN') {
        return redirect('/');
    }

    const symptoms = await prisma.symptom.findMany({
        include: {
            mappings: {
                include: {
                    department: true
                }
            }
        },
        orderBy: { name: 'asc' }
    });

    const departments = await prisma.department.findMany({
        orderBy: { name: 'asc' }
    });

    return (
        <div className="p-6">
            <SymptomsManagement
                initialSymptoms={symptoms as any}
                departments={departments}
            />
        </div>
    );
}
