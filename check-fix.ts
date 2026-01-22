
import { prisma } from './src/lib/db';

async function check() {
    const depts = await prisma.department.findMany({
        select: { name: true, _count: { select: { doctors: true } } }
    });
    console.log(`Total Departments: ${depts.length}`);
    depts.forEach(d => console.log(`${d.name}: ${d._count.doctors} doctors`));
}

check()
    .then(() => process.exit(0))
    .catch((e) => {
        console.error(e);
        process.exit(1);
    });
