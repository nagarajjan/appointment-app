import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();
async function main() {
    const users = await prisma.user.findMany({
        select: { id: true, name: true, email: true, isActive: true }
    });
    console.log('User Statuses:');
    users.forEach(u => console.log(`${u.name} (${u.email}): isActive = ${u.isActive}`));
}
main().then(() => prisma.$disconnect());
