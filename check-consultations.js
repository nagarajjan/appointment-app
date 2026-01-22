const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function checkConsultations() {
    const consultations = await prisma.consultation.findMany({
        include: {
            appointment: {
                include: {
                    doctor: {
                        include: { user: true, department: true }
                    }
                }
            }
        },
        take: 5
    });

    console.log('Total consultations:', consultations.length);
    consultations.forEach((c, i) => {
        console.log(`\n--- Consultation ${i + 1} ---`);
        console.log('Doctor:', c.appointment.doctor.user.name);
        console.log('Department:', c.appointment.doctor.department.name);
        console.log('Diagnosis:', c.diagnosis);
        console.log('Prescription:', c.prescription?.substring(0, 50));
        console.log('Details:', c.details?.substring(0, 50));
    });
}

checkConsultations()
    .catch(e => console.error(e))
    .finally(() => prisma.$disconnect());
