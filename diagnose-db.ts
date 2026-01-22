
import { prisma } from './src/lib/db';

async function diagnose() {
    const insts = await prisma.institution.findMany();
    console.log('Institutions:', JSON.stringify(insts, null, 2));

    const depts = await prisma.department.findMany({
        include: { institution: true }
    });
    console.log('Departments:', JSON.stringify(depts, null, 2));
}

diagnose()
    .then(() => process.exit(0))
    .catch((e) => {
        console.error(e);
        process.exit(1);
    });
