
import { prisma } from '@/lib/db';

async function main() {
    const users = await prisma.user.findMany();
    console.log('Users:', users);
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
