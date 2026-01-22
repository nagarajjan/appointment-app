
import { PrismaClient } from '@prisma/client';
// import { getDoctorSlots } from './src/app/actions'; // Can't import server actions in standalone script easily without build
// We will replicate logic or import if possible. TS-node might handle it.
// Let's replicate logic for simplicity and reliability.

const prisma = new PrismaClient();

async function getDoctorSlotsMetadata(doctorId: string, dateStr: string) {
    console.log(`Checking slots for Doctor: ${doctorId} on Date: ${dateStr}`);

    const startOfDay = new Date(dateStr);
    startOfDay.setHours(9, 0, 0, 0);
    const endOfDay = new Date(dateStr);
    endOfDay.setHours(17, 0, 0, 0);

    console.log(`Query Window: ${startOfDay.toISOString()} to ${endOfDay.toISOString()}`);

    const appointments = await prisma.appointment.findMany({
        where: {
            doctorId,
            startTime: { gte: startOfDay, lt: endOfDay },
            status: { not: 'CANCELLED' }
        }
    });

    console.log(`Found ${appointments.length} appointments/blocks:`);
    appointments.forEach(apt => {
        console.log(`- [${apt.status}] ${apt.startTime.toISOString()} to ${apt.endTime.toISOString()} (ID: ${apt.id})`);
    });

    // logic simulation
    const slots = [];
    let current = new Date(startOfDay);
    while (current < endOfDay) {
        const slotEnd = new Date(current.getTime() + 30 * 60000);
        const isTaken = appointments.some(appt => {
            const apptStart = new Date(appt.startTime);
            const apptEnd = new Date(appt.endTime);
            return (current >= apptStart && current < apptEnd);
        });

        console.log(`Slot ${current.toLocaleTimeString()} (${current.toISOString()}): ${isTaken ? 'TAKEN' : 'OPEN'}`);
        current = slotEnd;
    }
}

async function main() {
    // 1. Get Doctor ID for 'James Wilson' (from Screenshot)
    const doctor = await prisma.user.findFirst({
        where: { email: 'james.wilson@hospital.com' },
        include: { doctorProfile: true }
    });

    if (!doctor || !doctor.doctorProfile) {
        console.error('Doctor not found');
        return;
    }

    // 2. Check for 2025-12-17
    await getDoctorSlotsMetadata(doctor.doctorProfile.id, '2025-12-17');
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
