import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();
async function main() {
    try {
        const res = await prisma.$queryRaw`SELECT isActive FROM User LIMIT 1`;
        console.log('isActive column exists. Result:', res);

        const emma = await prisma.user.findFirst({ where: { name: 'Emma Davis' } });
        console.log('Emma Davis found:', emma ? 'YES' : 'NO', 'ID:', emma?.id);
    } catch (e) {
        console.error('Error:', e);
    }
}
main().then(() => prisma.$disconnect());
