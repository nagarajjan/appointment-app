
import { prisma } from '@/lib/db';

async function main() {
    // Upsert Doctor
    const doctorEmail = 'james.wilson@hospital.com';
    const doctorUser = await prisma.user.upsert({
        where: { email: doctorEmail },
        update: {},
        create: {
            name: 'Dr. James Wilson',
            email: doctorEmail,
            role: 'DOCTOR',
            dob: new Date('1980-01-01')
        }
    });

    // Ensure Doctor Profile
    const existingDoctorProfile = await prisma.doctorProfile.findUnique({ where: { userId: doctorUser.id } });
    if (!existingDoctorProfile) {
        // Need a department
        let dept = await prisma.department.findFirst({ where: { name: 'Cardiology' } });
        if (!dept) {
            const inst = await prisma.institution.findFirst() || await prisma.institution.create({ data: { name: 'General Hospital' } });
            dept = await prisma.department.create({
                data: { name: 'Cardiology', institutionId: inst.id }
            });
        }
        await prisma.doctorProfile.create({
            data: {
                userId: doctorUser.id,
                departmentId: dept.id,
                qualification: 'MD',
                experience: 15,
                status: 'ACTIVE'
            }
        });
        console.log('Created Doctor Profile');
    }

    // Upsert Admin
    const adminEmail = 'admin@hospital.com';
    await prisma.user.upsert({
        where: { email: adminEmail },
        update: {},
        create: {
            name: 'Admin User',
            email: adminEmail,
            role: 'INSTITUTION_ADMIN'
        }
    });
    console.log('Users seeded');
}

main()
    .then(async () => {
        await prisma.$disconnect()
    })
    .catch(async (e) => {
        console.error(e)
        await prisma.$disconnect()
        process.exit(1)
    })
