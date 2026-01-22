const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
    try {
        const consultation = await prisma.consultation.findFirst();
        if (consultation) {
            console.log('CONSULTATION_ID:' + consultation.id);
        } else {
            console.log('No consultations found');
        }
    } catch (e) {
        console.error(e);
    } finally {
        await prisma.$disconnect();
    }
}

main();
