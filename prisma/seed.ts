import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
    console.log('Start seeding ...');

    // 1. Check/Create Hospital Config
    let hospitalConfig = await prisma.hospitalConfig.findFirst();
    if (!hospitalConfig) {
        hospitalConfig = await prisma.hospitalConfig.create({
            data: {
                name: 'City General Hospital',
                address: '123 Medical Center Drive, Healthcare City, HC 12345',
                phone: '+1 (555) 123-4567',
                email: 'info@citygeneralhospital.com',
                website: 'www.citygeneralhospital.com',
            },
        });
        console.log(`Created Hospital Config: ${hospitalConfig.name}`);
    } else {
        console.log(`Existing Hospital Config found: ${hospitalConfig.name}`);
    }

    // 2. Check/Create Institution
    let institution = await prisma.institution.findFirst({
        where: { name: 'City General Hospital' }
    });
    if (!institution) {
        institution = await prisma.institution.create({
            data: {
                name: 'City General Hospital',
            },
        });
        console.log(`Created Institution: ${institution.name}`);
    } else {
        console.log(`Existing Institution found: ${institution.name}`);
    }

    // 3. Create Departments
    const departmentsData = [
        { name: 'Cardiology' },
        { name: 'Pediatrics' },
        { name: 'Neurology' },
        { name: 'General Practice' },
        { name: 'Orthopedics' },
    ];

    const departments = [];
    for (const dept of departmentsData) {
        let d = await prisma.department.findFirst({
            where: {
                name: dept.name,
                institutionId: institution.id
            }
        });
        if (!d) {
            d = await prisma.department.create({
                data: {
                    name: dept.name,
                    institutionId: institution.id,
                },
            });
            console.log(`Created Department: ${d.name}`);
        } else {
            console.log(`Existing Department found: ${d.name}`);
        }
        departments.push(d);
    }

    // 3.5 Create Symptoms Mappings
    const symptomsData = [
        { name: 'Heart', depts: ['Cardiology'] },
        { name: 'Chest Pain', depts: ['Cardiology'] },
        { name: 'Palpitations', depts: ['Cardiology'] },
        { name: 'Fever', depts: ['Pediatrics', 'General Practice'] },
        { name: 'Cough', depts: ['Pediatrics', 'General Practice'] },
        { name: 'Headache', depts: ['Neurology', 'General Practice'] },
        { name: 'Dizziness', depts: ['Neurology'] },
        { name: 'Fracture', depts: ['Orthopedics'] },
        { name: 'Bone', depts: ['Orthopedics'] },
        { name: 'Joint Pain', depts: ['Orthopedics'] },
        { name: 'Child', depts: ['Pediatrics'] },
        { name: 'Baby', depts: ['Pediatrics'] },
    ];

    console.log('Seeding Symptoms...');
    for (const sym of symptomsData) {
        let symptom = await prisma.symptom.findUnique({ where: { name: sym.name } });
        if (!symptom) {
            symptom = await prisma.symptom.create({
                data: { name: sym.name }
            });
            console.log(`Created Symptom: ${sym.name}`);
        }

        for (const dName of sym.depts) {
            const dept = departments.find(d => d.name === dName);
            if (dept) {
                await prisma.symptomToDepartment.upsert({
                    where: {
                        symptomId_departmentId: {
                            symptomId: symptom.id,
                            departmentId: dept.id
                        }
                    },
                    create: {
                        symptomId: symptom.id,
                        departmentId: dept.id
                    },
                    update: {}
                });
            }
        }
    }

    // 4. Create Doctors
    const doctorsData = [
        { name: 'Dr. Sarah Smith', email: 'sarah.smith@hospital.com', role: 'DOCTOR', deptIndex: 1, qualifications: 'MBBS, MD (Pediatrics)' },
        { name: 'Dr. James Wilson', email: 'james.wilson@hospital.com', role: 'DOCTOR', deptIndex: 0, qualifications: 'MD, FACC' },
        { name: 'Dr. Emily Chen', email: 'emily.chen@hospital.com', role: 'DOCTOR', deptIndex: 2, qualifications: 'MD, PhD' },
        { name: 'Dr. Michael Brown', email: 'michael.brown@hospital.com', role: 'DOCTOR', deptIndex: 3, qualifications: 'MBBS' },
    ];

    const doctors = [];
    for (const doc of doctorsData) {
        let user = await prisma.user.findUnique({
            where: { email: doc.email },
            include: { doctorProfile: true }
        });
        if (!user) {
            user = await prisma.user.create({
                data: {
                    name: doc.name,
                    email: doc.email,
                    role: doc.role,
                    institutionId: institution.id,
                    doctorProfile: {
                        create: {
                            qualification: doc.qualifications,
                            experience: Math.floor(Math.random() * 15) + 5,
                            bio: `Experienced specialist in ${departments[doc.deptIndex].name}.`,
                            departmentId: departments[doc.deptIndex].id,
                        },
                    },
                },
                include: {
                    doctorProfile: true,
                },
            });
            console.log(`Created Doctor: ${user.name}`);
        } else {
            console.log(`Existing Doctor found: ${user.name}`);
        }
        doctors.push(user);
    }

    // 5. Create Patients
    const patientsData = [
        { name: 'John Doe', email: 'john.doe@example.com', dob: new Date('1985-06-15'), phone: '555-0101' },
        { name: 'Alice Johnson', email: 'alice.j@example.com', dob: new Date('1992-03-22'), phone: '555-0102' },
        { name: 'Bob Williams', email: 'bob.w@example.com', dob: new Date('1978-11-05'), phone: '555-0103' },
        { name: 'Emma Davis', email: 'emma.d@example.com', dob: new Date('2015-08-30'), isMinor: true, guardian: 'Mary Davis' },
    ];

    const patients = [];
    for (const pat of patientsData) {
        let user = await prisma.user.findUnique({
            where: { email: pat.email },
            include: { patientProfile: true }
        });
        if (!user) {
            user = await prisma.user.create({
                data: {
                    name: pat.name,
                    email: pat.email,
                    phone: pat.phone,
                    dob: pat.dob,
                    role: 'PATIENT',
                    institutionId: institution.id,
                    patientProfile: {
                        create: {
                            isMinor: pat.isMinor || false,
                            guardianName: pat.guardian,
                        },
                    },
                },
                include: {
                    patientProfile: true,
                },
            });
            console.log(`Created Patient: ${user.name}`);
        } else {
            console.log(`Existing Patient found: ${user.name}`);
        }
        patients.push(user);
    }

    // 6. Create Admin
    const adminEmail = 'admin@hospital.com';
    let admin = await prisma.user.findUnique({ where: { email: adminEmail } });
    if (!admin) {
        admin = await prisma.user.create({
            data: {
                name: 'Admin User',
                email: adminEmail,
                role: 'INSTITUTION_ADMIN',
                institutionId: institution.id,
            },
        });
        console.log('Created Admin User');
    } else {
        console.log('Existing Admin User found');
    }

    // 7. Create Management User
    const managerEmail = 'manager@hospital.com';
    let manager = await prisma.user.findUnique({ where: { email: managerEmail } });
    if (!manager) {
        manager = await prisma.user.create({
            data: {
                name: 'Manager User',
                email: managerEmail,
                role: 'MANAGEMENT',
                institutionId: institution.id,
            },
        });
        console.log('Created Management User');
    } else {
        console.log('Existing Management User found');
    }

    // 8. Create Appointments
    // check if any exist to avoid multiple runs bloat
    const apptCount = await prisma.appointment.count();
    if (apptCount < 50) { // Bump limit to add more data
        console.log('Seeding varied appointments for the last 30 days...');
        const now = new Date();

        // Ensure some data for specific doctors to check graphs
        const targetDoctors = doctors;
        const targetPatients = patients;

        for (let i = 0; i < 60; i++) { // 60 random appointments
            const daysBack = Math.floor(Math.random() * 45) - 7; // Some past, some future
            const appDate = new Date(now);
            appDate.setDate(appDate.getDate() - daysBack);
            appDate.setHours(8 + Math.floor(Math.random() * 10), Math.random() > 0.5 ? 0 : 30, 0, 0);

            const endDate = new Date(appDate);
            endDate.setMinutes(endDate.getMinutes() + 30);

            const doctor = targetDoctors[Math.floor(Math.random() * targetDoctors.length)];
            const patient = targetPatients[Math.floor(Math.random() * targetPatients.length)];

            if (patient?.patientProfile && doctor?.doctorProfile) {
                const status = appDate < now ? 'COMPLETED' : 'CONFIRMED';
                await prisma.appointment.create({
                    data: {
                        startTime: appDate,
                        endTime: endDate,
                        status: status,
                        symptoms: 'Random symptoms for testing',
                        patientId: patient.patientProfile.id,
                        doctorId: doctor.doctorProfile.id,
                        consultation: status === 'COMPLETED' ? {
                            create: {
                                diagnosis: 'Seeded Diagnosis',
                                prescription: 'Seeded Prescription',
                                details: 'Seeded details',
                                symptoms: 'Random symptoms',
                                billingAmount: 100 + Math.floor(Math.random() * 200),
                            }
                        } : undefined
                    }
                });
            }
        }
        console.log('Finished seeding 60 varied appointments.');
    } else {
        console.log('Skipping appointment seeding as enough already exist.');
    }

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
