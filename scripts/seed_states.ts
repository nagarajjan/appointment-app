import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
    console.log('Seeding specific states for screenshots...');

    // 1. Get a Doctor and a Patient
    const doctor = await prisma.doctorProfile.findFirst({
        include: { user: true }
    });
    const patient = await prisma.patientProfile.findFirst({
        include: { user: true }
    });

    if (!doctor || !patient) {
        console.error('Doctor or Patient not found. Please run main seed first.');
        return;
    }

    const now = new Date();

    // 2. Create a PENDING appointment for tomorrow
    const tomorrow = new Date(now);
    tomorrow.setDate(now.getDate() + 1);
    tomorrow.setHours(10, 0, 0, 0);

    const endTomorrow = new Date(tomorrow);
    endTomorrow.setMinutes(tomorrow.getMinutes() + 30);

    const pending = await prisma.appointment.create({
        data: {
            startTime: tomorrow,
            endTime: endTomorrow,
            status: 'PENDING',
            symptoms: 'Persistent cough and mild fever for 3 days.',
            patientId: patient.id,
            doctorId: doctor.id,
        },
    });
    console.log(`Created PENDING appointment: ${pending.id}`);

    // 3. Create a CONFIRMED appointment for later today
    const confirmedDate = new Date(now);
    confirmedDate.setHours(now.getHours() + 2, 0, 0, 0);
    const endConfirmed = new Date(confirmedDate);
    endConfirmed.setMinutes(confirmedDate.getMinutes() + 30);

    const confirmed = await prisma.appointment.create({
        data: {
            startTime: confirmedDate,
            endTime: endConfirmed,
            status: 'CONFIRMED',
            symptoms: 'Routine checkup.',
            patientId: patient.id,
            doctorId: doctor.id,
        },
    });
    console.log(`Created CONFIRMED appointment: ${confirmed.id}`);

    // 4. Create a COMPLETED appointment with a rich consultation report (Report Sample)
    const pastDate = new Date(now);
    pastDate.setDate(now.getDate() - 2);
    pastDate.setHours(14, 0, 0, 0);
    const endPast = new Date(pastDate);
    endPast.setMinutes(pastDate.getMinutes() + 30);

    const completed = await prisma.appointment.create({
        data: {
            startTime: pastDate,
            endTime: endPast,
            status: 'COMPLETED',
            symptoms: 'Follow-up on MRI results.',
            patientId: patient.id,
            doctorId: doctor.id,
            consultation: {
                create: {
                    diagnosis: 'L4-L5 Lumbar Disc Herniation with mild nerve compression.',
                    prescription: '1. Ibuprofen 400mg (Every 8 hours as needed for pain)\n2. Physical Therapy (2x sessions per week for 4 weeks)\n3. Avoid heavy lifting.',
                    details: 'Patient reports improved mobility but persistent localized pain. MRI confirms minor protrusion. Discussed non-surgical management options.',
                    symptoms: 'Lower back pain radiating to left leg.',
                    billingAmount: 250.00,
                }
            }
        },
        include: { consultation: true }
    });
    console.log(`Created COMPLETED appointment with report: ${completed.id}`);

    console.log('Seeding finished.');
}

main()
    .then(async () => {
        await prisma.$disconnect();
    })
    .catch(async (e) => {
        console.error(e);
        await prisma.$disconnect();
        process.exit(1);
    });
