const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function check() {
    const apps = await prisma.appointment.findMany({
        take: 5,
        select: { startTime: true }
    });
    apps.forEach(a => console.log(a.startTime));
    process.exit(0);
}
check();
