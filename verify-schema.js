const { PrismaClient } = require('@prisma/client');
const p = new PrismaClient();
p.$connect().then(() => console.log('Connected')).catch(console.error).finally(() => p.$disconnect());