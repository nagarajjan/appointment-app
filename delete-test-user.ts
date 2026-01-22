import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();
async function main() {
    const user = await prisma.user.create({
        data: {
            name: 'Delete Test User',
            email: 'delete.me@example.com',
            role: 'PATIENT'
        }
    });
    console.log('Created Delete Test User:', user.name, 'ID:', user.id);
}
main().then(() => prisma.$disconnect());
