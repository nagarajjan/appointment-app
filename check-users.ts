
import { prisma } from './src/lib/db';

async function checkUsers() {
    const users = await prisma.user.findMany();
    console.log('Total Users:', users.length);
    console.log(JSON.stringify(users, null, 2));
}

checkUsers()
    .then(() => process.exit(0))
    .catch((e) => {
        console.error(e);
        process.exit(1);
    });
