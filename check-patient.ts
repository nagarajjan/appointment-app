
import { prisma } from './src/lib/db';

async function checkUser(email: string) {
    const user = await prisma.user.findUnique({
        where: { email },
        include: { patientProfile: true }
    });
    console.log(JSON.stringify(user, null, 2));
}

checkUser('test.patient@example.com');
