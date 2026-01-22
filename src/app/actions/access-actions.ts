'use server';

import { prisma } from '@/lib/db';
import { requireUser } from '@/lib/auth';
import { revalidatePath } from 'next/cache';
import { UserRole, hasPermission } from '@/lib/permissions';

async function checkAdminAccess() {
    const currentUser = await requireUser();
    if (!currentUser) throw new Error('Unauthorized');

    // Check if user has permission to manage users
    if (!hasPermission(currentUser.role, 'MANAGE_USERS')) {
        throw new Error('Insufficient permissions');
    }
    return currentUser;
}

// ... imports

export async function getUserDetails(userId: string) {
    await checkAdminAccess();
    const user = await prisma.user.findUnique({
        where: { id: userId },
        include: {
            doctorProfile: true, // simplified for now, usually deep include
            patientProfile: true
        }
    });
    return { success: true, user };
}

export async function updateUser(userId: string, data: {
    name: string;
    phone?: string;
    address?: string;
    // Doctor specific
    departmentId?: string;
    qualification?: string;
    experience?: number;
    bio?: string;
    // Patient specific
    dob?: string; // ISO string
    guardianName?: string;
    guardianContact?: string;
}) {
    await checkAdminAccess();

    try {
        const updateData: any = {
            name: data.name,
            phone: data.phone,
            address: data.address
        };

        if (data.dob) {
            updateData.dob = new Date(data.dob);
        }

        // Handle Profile Updates
        const user = await prisma.user.findUnique({
            where: { id: userId },
            select: { role: true }
        });

        if (user?.role === 'DOCTOR') {
            await prisma.doctorProfile.update({
                where: { userId },
                data: {
                    departmentId: data.departmentId,
                    qualification: data.qualification,
                    experience: data.experience,
                    bio: data.bio
                }
            });
        } else if (user?.role === 'PATIENT') {
            await prisma.patientProfile.update({
                where: { userId },
                data: {
                    guardianName: data.guardianName,
                    guardianContact: data.guardianContact
                }
            });
        }

        await prisma.user.update({
            where: { id: userId },
            data: updateData
        });

        revalidatePath('/admin/access');
        return { success: true };
    } catch (error) {
        console.error('Failed to update user:', error);
        return { success: false, error: 'Failed to update user' };
    }
}

export async function toggleUserStatus(userId: string, isActive: boolean) {
    const currentUser = await checkAdminAccess();

    // Prevent deactivating self
    if (currentUser.id === userId) {
        return { success: false, error: 'Cannot deactivate your own account' };
    }

    try {
        await prisma.$executeRaw`UPDATE User SET isActive = ${isActive ? 1 : 0} WHERE id = ${userId}`;
        revalidatePath('/admin/access');
        return { success: true };
    } catch (error) {
        console.error('Failed to toggle user status (Raw SQL):', error);
        return { success: false, error: 'Failed to update status' };
    }
}

export async function deleteUser(userId: string) {
    const currentUser = await checkAdminAccess();

    if (currentUser.id === userId) {
        return { success: false, error: 'Cannot delete your own account' };
    }

    try {
        await prisma.user.delete({
            where: { id: userId }
        });
        revalidatePath('/admin/access');
        return { success: true };
    } catch (error) {
        console.error('Failed to delete user:', error);
        // Prisma error code for foreign key constraint violation is usually P2003
        if ((error as any).code === 'P2003') {
            return { success: false, error: 'Cannot delete user because they have associated records (e.g. appointments).' };
        }
        return { success: false, error: 'Failed to delete user' };
    }
}
