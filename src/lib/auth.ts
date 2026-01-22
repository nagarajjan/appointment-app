import { prisma } from './db';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';

export async function getAuthenticatedUser() {
    const cookieStore = await cookies();
    const userId = cookieStore.get('userId')?.value;

    if (!userId) {
        return null;
    }

    const user = await prisma.user.findUnique({
        where: { id: userId },
        include: {
            doctorProfile: {
                include: { department: true }
            },
            patientProfile: true
        }
    });

    return user;
}

export async function requireUser() {
    const user = await getAuthenticatedUser();
    if (!user) {
        redirect('/');
    }
    return user;
}
