
import { prisma } from './src/lib/db';

async function checkDepartments() {
    const departments = await prisma.department.findMany({
        include: { _count: { select: { doctors: true } } }
    });
    console.log(JSON.stringify(departments, null, 2));
}

checkDepartments()
    .then(() => process.exit(0))
    .catch((e) => {
        console.error(e);
        process.exit(1);
    });
