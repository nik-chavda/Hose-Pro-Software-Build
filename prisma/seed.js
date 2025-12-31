const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs'); // Process password
const prisma = new PrismaClient();

async function main() {
    const hashedPassword = await bcrypt.hash('mypassword', 10);
    const superAdmin = await prisma.user.upsert({
        where: { username: 'colin.goddard' },
        update: {}, // Don't overwrite if exists to preserve changed passwords
        create: {
            username: 'colin.goddard',
            name: 'Colin Goddard',
            email: 'colin.goddard@hosepro.com',
            role: 'SUPER_ADMIN',
            password: hashedPassword,
            isActive: true,
        },
    });
    console.log('Super Admin created/verified:', superAdmin);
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
