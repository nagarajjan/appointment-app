'use server';

import { prisma } from '@/lib/db';
import { requireUser } from '@/lib/auth';
import { revalidatePath } from 'next/cache';
import { hasPermission } from '@/lib/permissions';

async function checkAdminAccess() {
    const currentUser = await requireUser();
    if (!currentUser || !hasPermission(currentUser.role, 'MANAGE_USERS')) {
        throw new Error('Unauthorized');
    }
    return currentUser;
}

export async function adminCreateSymptom(name: string, departmentIds: string[]) {
    await checkAdminAccess();

    try {
        const symptom = await prisma.symptom.create({
            data: {
                name,
                mappings: {
                    create: departmentIds.map(id => ({ departmentId: id }))
                }
            }
        });
        revalidatePath('/admin/symptoms');
        return { success: true, symptom };
    } catch (error) {
        console.error('Failed to create symptom:', error);
        return { success: false, error: 'Symptom name must be unique' };
    }
}

export async function adminUpdateSymptom(symptomId: string, name: string, departmentIds: string[]) {
    await checkAdminAccess();

    try {
        await prisma.$transaction([
            // Delete existing mappings
            prisma.symptomToDepartment.deleteMany({
                where: { symptomId }
            }),
            // Update name and recreate mappings
            prisma.symptom.update({
                where: { id: symptomId },
                data: {
                    name,
                    mappings: {
                        create: departmentIds.map(id => ({ departmentId: id }))
                    }
                }
            })
        ]);
        revalidatePath('/admin/symptoms');
        return { success: true };
    } catch (error) {
        console.error('Failed to update symptom:', error);
        return { success: false, error: 'Failed to update symptom' };
    }
}

export async function adminDeleteSymptom(symptomId: string) {
    await checkAdminAccess();
    try {
        await prisma.symptom.delete({
            where: { id: symptomId }
        });
        revalidatePath('/admin/symptoms');
        return { success: true };
    } catch (error) {
        console.error('Failed to delete symptom:', error);
        return { success: false, error: 'Failed to delete symptom' };
    }
}

export async function getSymptomMappings() {
    return prisma.symptom.findMany({
        include: {
            mappings: {
                include: {
                    department: true
                }
            }
        },
        orderBy: { name: 'asc' }
    });
}
