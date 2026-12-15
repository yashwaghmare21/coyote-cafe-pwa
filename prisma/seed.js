/* eslint-disable @typescript-eslint/no-require-imports */
const { PrismaClient } = require('@prisma/client');
const argon2 = require('argon2');

const prisma = new PrismaClient();

async function main() {
    const email = process.env.SEED_ADMIN_EMAIL || 'admin@example.com';
    const password = process.env.SEED_ADMIN_PASSWORD;
    if (!password) {
        throw new Error('SEED_ADMIN_PASSWORD environment variable is required to seed the admin account.');
    }
    const hashedPassword = await argon2.hash(password);

    const user = await prisma.user.upsert({
        where: { email },
        update: {},
        create: {
            email,
            fullName: 'Admin User',
            phone: process.env.SEED_ADMIN_PHONE || '1234567890',
            passwordHash: hashedPassword,
            role: 'ADMIN',
            status: 'ACTIVE',
        },
    });

    console.log({ id: user.id, email: user.email, role: user.role });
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
