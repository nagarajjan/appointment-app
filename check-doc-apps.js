const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function check() {
    const doctors = await prisma.user.findMany({
        where: { role: 'DOCTOR' },
        include: { doctorProfile: { include: { appointments: true } } }
    });

    doctors.forEach(doc => {
        console.log(`Doctor: ${doc.name}`);
        console.log(`- Profile ID: ${doc.doctorProfile?.id}`);
        console.log(`- Appointments: ${doc.doctorProfile?.appointments.length || 0}`);
    });
    process.exit(0);
}
check();
