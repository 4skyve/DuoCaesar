const { PrismaClient, Prisma } = require('@prisma/client');
const p = new PrismaClient();
p.product.findMany({ include: { batches: true } }).then((r) => { console.log('OK include batches'); return p.$disconnect(); }).catch((e) => { console.error('ERR', e.message); process.exit(1); });