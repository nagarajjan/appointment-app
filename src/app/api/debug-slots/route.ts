
import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';

export async function GET() {
    try {
        const doctor = await prisma.user.findFirst({
            where: { email: 'james.wilson@hospital.com' },
            include: { doctorProfile: true }
        });

        if (!doctor || !doctor.doctorProfile) {
            return NextResponse.json({ error: 'Doctor not found' });
        }

        const doctorId = doctor.doctorProfile.id;
        const dateStr = '2025-12-17';

        const startOfDay = new Date(dateStr);
        startOfDay.setHours(9, 0, 0, 0);
        const endOfDay = new Date(dateStr);
        endOfDay.setHours(17, 0, 0, 0);

        const appointments = await prisma.appointment.findMany({
            where: {
                doctorId,
                startTime: { gte: startOfDay, lt: endOfDay },
                status: { not: 'CANCELLED' }
            }
        });

        const logs = [];
        logs.push(`Query Window: ${startOfDay.toISOString()} to ${endOfDay.toISOString()}`);
        logs.push(`Found ${appointments.length} appointments:`);
        appointments.forEach(apt => {
            logs.push(`- [${apt.status}] ${apt.startTime.toISOString()} to ${apt.endTime.toISOString()} (ID: ${apt.id})`);
        });

        const slotResults = [];
        let current = new Date(startOfDay);
        while (current < endOfDay) {
            const slotEnd = new Date(current.getTime() + 30 * 60000);
            const isTaken = appointments.some(appt => {
                const apptStart = new Date(appt.startTime);
                const apptEnd = new Date(appt.endTime);
                return (current >= apptStart && current < apptEnd);
            });

            slotResults.push({
                time: current.toLocaleTimeString(),
                iso: current.toISOString(),
                status: isTaken ? 'TAKEN' : 'OPEN'
            });
            current = slotEnd;
        }

        return NextResponse.json({
            logs,
            slotResults,
            serverTime: new Date().toISOString()
        });

    } catch (e: any) {
        return NextResponse.json({ error: e.message, stack: e.stack });
    }
}
