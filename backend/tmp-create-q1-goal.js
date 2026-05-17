const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();
(async () => {
  try {
    const goal = await prisma.goal.create({
      data: {
        employeeId: 5,
        cycleId: 6,
        title: 'Test Q1 Check-in Goal',
        description: 'Auto-created for Q1 test',
        thrustArea: 'Quality',
        uomType: 'NUMERIC',
        uomDirection: 'MAX',
        target: 100,
        weightage: 20,
        status: 'APPROVED',
        isLocked: true,
        approvedById: 2,
        approvedAt: new Date(),
        submittedAt: new Date(),
      },
    });
    console.log('created goal', goal.id);
  } catch (e) {
    console.error('error', e);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
})();