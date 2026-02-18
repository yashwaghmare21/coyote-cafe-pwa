const { PrismaClient } = require('@prisma/client');
const argon2 = require('argon2');

const prisma = new PrismaClient();

async function main() {
    const password = 'password123';
    const hashedPassword = await argon2.hash(password);

    const user = await prisma.user.upsert({
        where: { email: 'admin@example.com' },
        update: {},
        create: {
            email: 'admin@example.com',
            fullName: 'Admin User',
            phone: '1234567890',
            passwordHash: hashedPassword,
            role: 'ADMIN',
            status: 'ACTIVE',
        },
    });

    console.log({ user });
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
