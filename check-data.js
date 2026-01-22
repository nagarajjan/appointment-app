const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function check() {
    const apps = await prisma.appointment.findMany({
        select: {
            id: true,
            startTime: true,
            status: true,
            doctorId: true,
        }
    });

    console.log(`Total appointments: ${apps.length}`);

    const stats = apps.reduce((acc, app) => {
        const year = new Date(app.startTime).getFullYear();
        const month = new Date(app.startTime).getMonth() + 1;
        const key = `${year}-${month}`;
        acc[key] = (acc[key] || 0) + 1;
        return acc;
    }, {});

    console.log('Appointments by Month:', stats);

    const doctors = await prisma.doctorProfile.findMany({
        include: { user: true }
    });

    doctors.forEach(doc => {
        const docApps = apps.filter(a => a.doctorId === doc.id);
        console.log(`Doctor ${doc.user.name} (${doc.id}): ${docApps.length} appointments`);
    });

    process.exit(0);
}

check();
