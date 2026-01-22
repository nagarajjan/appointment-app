
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
    const appointment = await prisma.appointment.findFirst({
        where: {
            patient: {
                user: {
                    email: 'alice.j@example.com'
                }
            }
        },
        orderBy: {
            createdAt: 'desc'
        },
        include: {
            patient: {
                include: { user: true }
            }
        }
    });

    if (appointment) {
        console.log(`Appointment ID: ${appointment.id}`);
        console.log(`Patient: ${appointment.patient?.user.name || 'N/A'}`);
    } else {
        console.log('No appointment found');
    }
}

main()
    .catch(e => console.error(e))
    .finally(async () => {
        await prisma.$disconnect();
    });
