import { PrismaClient, Role } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  const password = await bcrypt.hash('Password@123', 10);

  const users = [
    { name: 'Admin User', email: 'admin@erp.com', role: Role.ADMIN },
    { name: 'Sales User', email: 'sales@erp.com', role: Role.SALES },
    { name: 'Warehouse User', email: 'warehouse@erp.com', role: Role.WAREHOUSE },
    { name: 'Accounts User', email: 'accounts@erp.com', role: Role.ACCOUNTS },
  ];

  for (const user of users) {
    await prisma.user.upsert({
      where: { email: user.email },
      update: {},
      create: { ...user, passwordHash: password },
    });
  }

  console.log('Seeded 4 users. Password for all: Password@123');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());