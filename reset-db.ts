
import { prisma } from './src/lib/db';

async function reset() {
    console.log('Deleting data...');
    // Delete in order to respect foreign keys
    await prisma.invoice.deleteMany();
    await prisma.consultation.deleteMany();
    await prisma.appointmentRejection.deleteMany();
    await prisma.appointment.deleteMany();

    await prisma.symptomToDepartment.deleteMany();
    await prisma.symptom.deleteMany();

    await prisma.doctorProfile.deleteMany();
    await prisma.patientProfile.deleteMany();
    await prisma.user.deleteMany();

    await prisma.department.deleteMany();
    await prisma.institution.deleteMany();
    await prisma.hospitalConfig.deleteMany();

    console.log('Database cleared.');
}

reset()
    .then(() => process.exit(0))
    .catch((e) => {
        console.error(e);
        process.exit(1);
    });
