const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding database...');

  // ── Departments ──────────────────────────────────────────────────────────
  const departments = await Promise.all([
    prisma.department.upsert({
      where: { code: 'ENG' },
      update: {},
      create: { name: 'Engineering', code: 'ENG' },
    }),
    prisma.department.upsert({
      where: { code: 'HR' },
      update: {},
      create: { name: 'Human Resources', code: 'HR' },
    }),
    prisma.department.upsert({
      where: { code: 'SALES' },
      update: {},
      create: { name: 'Sales', code: 'SALES' },
    }),
    prisma.department.upsert({
      where: { code: 'OPS' },
      update: {},
      create: { name: 'Operations', code: 'OPS' },
    }),
  ]);

  console.log(`✅ Created ${departments.length} departments`);

  // ── Password Hash ─────────────────────────────────────────────────────────
  const hash = await bcrypt.hash('Password@123', 12);

  // ── Admin ─────────────────────────────────────────────────────────────────
  const admin = await prisma.user.upsert({
    where: { email: 'admin@atomquest.com' },
    update: { password: hash, isActive: true },
    create: {
      name: 'Admin User',
      email: 'admin@atomquest.com',
      password: hash,
      role: 'ADMIN',
      employeeId: 'AQ-ADMIN-001',
      departmentId: departments[1].id, // HR
      isActive: true,
    },
  });

  // ── Manager ───────────────────────────────────────────────────────────────
  const manager = await prisma.user.upsert({
    where: { email: 'manager@atomquest.com' },
    update: { password: hash, isActive: true },
    create: {
      name: 'Sarah Manager',
      email: 'manager@atomquest.com',
      password: hash,
      role: 'MANAGER',
      employeeId: 'AQ-MGR-001',
      departmentId: departments[0].id, // Engineering
      isActive: true,
    },
  });

  // ── Employees ─────────────────────────────────────────────────────────────
  const emp1 = await prisma.user.upsert({
    where: { email: 'john.doe@atomquest.com' },
    update: { password: hash, isActive: true },
    create: {
      name: 'John Doe',
      email: 'john.doe@atomquest.com',
      password: hash,
      role: 'EMPLOYEE',
      employeeId: 'AQ-EMP-001',
      departmentId: departments[0].id,
      managerId: manager.id,
      isActive: true,
    },
  });

  const emp2 = await prisma.user.upsert({
    where: { email: 'jane.smith@atomquest.com' },
    update: { password: hash, isActive: true },
    create: {
      name: 'Jane Smith',
      email: 'jane.smith@atomquest.com',
      password: hash,
      role: 'EMPLOYEE',
      employeeId: 'AQ-EMP-002',
      departmentId: departments[0].id,
      managerId: manager.id,
      isActive: true,
    },
  });

  const emp3 = await prisma.user.upsert({
    where: { email: 'bob.wilson@atomquest.com' },
    update: { password: hash, isActive: true },
    create: {
      name: 'Bob Wilson',
      email: 'bob.wilson@atomquest.com',
      password: hash,
      role: 'EMPLOYEE',
      employeeId: 'AQ-EMP-003',
      departmentId: departments[2].id,
      managerId: manager.id,
      isActive: true,
    },
  });

  console.log(`✅ Created users: Admin, Manager, 3 Employees`);

  // ── Cycles ────────────────────────────────────────────────────────────────
  const now = new Date();
  const year = now.getFullYear();

  const goalSettingCycle = await prisma.cycle.upsert({
    where: { id: 1 },
    update: {},
    create: {
      id: 1,
      name: `FY${year} Goal Setting`,
      year,
      phase: 'GOAL_SETTING',
      startDate: new Date(`${year}-05-01`),
      endDate: new Date(`${year}-05-31`),
      isActive: true,
    },
  });

  await prisma.cycle.upsert({
    where: { id: 2 },
    update: {},
    create: {
      id: 2,
      name: `FY${year} Q1 Check-in`,
      year,
      phase: 'Q1',
      startDate: new Date(`${year}-07-01`),
      endDate: new Date(`${year}-07-31`),
      isActive: false,
    },
  });

  await prisma.cycle.upsert({
    where: { id: 3 },
    update: {},
    create: {
      id: 3,
      name: `FY${year} Q2 Check-in`,
      year,
      phase: 'Q2',
      startDate: new Date(`${year}-10-01`),
      endDate: new Date(`${year}-10-31`),
      isActive: false,
    },
  });

  await prisma.cycle.upsert({
    where: { id: 4 },
    update: {},
    create: {
      id: 4,
      name: `FY${year} Q3 Check-in`,
      year,
      phase: 'Q3',
      startDate: new Date(`${year + 1}-01-01`),
      endDate: new Date(`${year + 1}-01-31`),
      isActive: false,
    },
  });

  await prisma.cycle.upsert({
    where: { id: 5 },
    update: {},
    create: {
      id: 5,
      name: `FY${year} Q4 / Annual`,
      year,
      phase: 'Q4',
      startDate: new Date(`${year + 1}-03-01`),
      endDate: new Date(`${year + 1}-04-30`),
      isActive: false,
    },
  });

  console.log(`✅ Created 5 cycle windows`);

  // ── Sample Goals for John Doe ──────────────────────────────────────────────
  const sampleGoals = [
    {
      employeeId: emp1.id,
      cycleId: goalSettingCycle.id,
      title: 'Deliver Core API Module',
      description: 'Complete the backend REST API for the goal portal',
      thrustArea: 'Product Delivery',
      uomType: 'PERCENTAGE',
      uomDirection: 'MIN',
      target: 100,
      weightage: 30,
      status: 'APPROVED',
      isLocked: true,
      approvedById: manager.id,
      approvedAt: new Date(),
      submittedAt: new Date(),
      currentAchievement: 75,
    },
    {
      employeeId: emp1.id,
      cycleId: goalSettingCycle.id,
      title: 'Achieve Code Coverage > 80%',
      description: 'Maintain unit test coverage above 80%',
      thrustArea: 'Quality',
      uomType: 'PERCENTAGE',
      uomDirection: 'MIN',
      target: 80,
      weightage: 20,
      status: 'SUBMITTED',
      isLocked: false,
      submittedAt: new Date(),
      currentAchievement: null,
    },
    {
      employeeId: emp1.id,
      cycleId: goalSettingCycle.id,
      title: 'Complete React Frontend Modules',
      description: 'Build all dashboard pages for the portal',
      thrustArea: 'Product Delivery',
      uomType: 'NUMERIC',
      uomDirection: 'MIN',
      target: 10,
      weightage: 25,
      status: 'DRAFT',
      isLocked: false,
      currentAchievement: null,
    },
    {
      employeeId: emp1.id,
      cycleId: goalSettingCycle.id,
      title: 'Zero Critical Production Bugs',
      description: 'Maintain zero P0 bugs post-release',
      thrustArea: 'Quality',
      uomType: 'ZERO_BASED',
      uomDirection: 'ZERO',
      target: 0,
      weightage: 15,
      status: 'DRAFT',
      isLocked: false,
      currentAchievement: null,
    },
    {
      employeeId: emp1.id,
      cycleId: goalSettingCycle.id,
      title: 'Submit Project Documentation',
      description: 'Complete and submit all project documentation',
      thrustArea: 'Compliance',
      uomType: 'TIMELINE',
      uomDirection: 'TIMELINE',
      target: 1,
      weightage: 10,
      status: 'DRAFT',
      isLocked: false,
      timelineDeadline: new Date(`${year}-12-31`),
      currentAchievement: null,
    },
  ];

  for (const goalData of sampleGoals) {
    await prisma.goal.create({ data: goalData });
  }

  console.log(`✅ Created ${sampleGoals.length} sample goals`);
  console.log('');
  console.log('─────────────────────────────────────────────');
  console.log('  DEMO CREDENTIALS');
  console.log('─────────────────────────────────────────────');
  console.log('  Admin   → admin@atomquest.com    / Password@123');
  console.log('  Manager → manager@atomquest.com  / Password@123');
  console.log('  Emp 1   → john.doe@atomquest.com / Password@123');
  console.log('  Emp 2   → jane.smith@atomquest.com / Password@123');
  console.log('─────────────────────────────────────────────');
  console.log('🎉 Seed complete!');
}

main()
  .catch((e) => {
    console.error('❌ Seed error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
