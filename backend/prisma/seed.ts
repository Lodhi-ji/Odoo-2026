import "dotenv/config";
import bcrypt from "bcryptjs";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();
const DEMO_PASSWORD = "Password123!";

async function main() {
  const passwordHash = await bcrypt.hash(DEMO_PASSWORD, 10);

  await prisma.activityLog.deleteMany();
  await prisma.notification.deleteMany();
  await prisma.auditLine.deleteMany();
  await prisma.auditAuditor.deleteMany();
  await prisma.auditCycle.deleteMany();
  await prisma.maintenanceRequest.deleteMany();
  await prisma.booking.deleteMany();
  await prisma.transferRequest.deleteMany();
  await prisma.allocation.deleteMany();
  await prisma.asset.deleteMany();
  await prisma.assetCategory.deleteMany();
  await prisma.user.deleteMany();
  await prisma.department.deleteMany();
  await prisma.assetTagCounter.deleteMany();

  const engineering = await prisma.department.create({
    data: { name: "Engineering", isActive: true },
  });
  const operations = await prisma.department.create({
    data: { name: "Operations", isActive: true, parentId: engineering.id },
  });

  const admin = await prisma.user.create({
    data: {
      name: "Asha Admin",
      email: "admin@assetflow.local",
      passwordHash,
      role: "ADMIN",
      departmentId: engineering.id,
    },
  });

  const manager = await prisma.user.create({
    data: {
      name: "Mohan Manager",
      email: "manager@assetflow.local",
      passwordHash,
      role: "ASSET_MANAGER",
      departmentId: engineering.id,
    },
  });

  const head = await prisma.user.create({
    data: {
      name: "Diya Head",
      email: "head@assetflow.local",
      passwordHash,
      role: "DEPARTMENT_HEAD",
      departmentId: operations.id,
    },
  });

  await prisma.department.update({
    where: { id: operations.id },
    data: { headId: head.id },
  });

  const employeeA = await prisma.user.create({
    data: {
      name: "Priya Shah",
      email: "priya@assetflow.local",
      passwordHash,
      role: "EMPLOYEE",
      departmentId: engineering.id,
    },
  });

  await prisma.user.create({
    data: {
      name: "Raj Patel",
      email: "raj@assetflow.local",
      passwordHash,
      role: "EMPLOYEE",
      departmentId: operations.id,
    },
  });

  const electronics = await prisma.assetCategory.create({
    data: {
      name: "Electronics",
      description: "Laptops, monitors, phones",
      customFields: { warrantyMonths: 24 },
    },
  });
  const furniture = await prisma.assetCategory.create({
    data: { name: "Furniture", description: "Desks, chairs" },
  });
  const rooms = await prisma.assetCategory.create({
    data: { name: "Rooms & Vehicles", description: "Shared bookable resources" },
  });

  await prisma.assetTagCounter.create({ data: { id: 1, value: 8 } });

  const laptop = await prisma.asset.create({
    data: {
      assetTag: "AF-0114",
      name: "Laptop AF-0114",
      categoryId: electronics.id,
      serialNumber: "MBP-001",
      condition: "GOOD",
      location: "Floor 2",
      status: "ALLOCATED",
      departmentId: engineering.id,
      acquisitionCost: 180000,
      acquisitionDate: new Date("2025-01-10"),
    },
  });

  await prisma.allocation.create({
    data: {
      assetId: laptop.id,
      holderType: "EMPLOYEE",
      userId: employeeA.id,
      expectedReturnDate: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
      isOverdue: true,
    },
  });

  await prisma.asset.createMany({
    data: [
      {
        assetTag: "AF-0002",
        name: "Dell Monitor 27",
        categoryId: electronics.id,
        status: "AVAILABLE",
        location: "Floor 2",
        condition: "NEW",
        departmentId: engineering.id,
      },
      {
        assetTag: "AF-0003",
        name: "Standing Desk",
        categoryId: furniture.id,
        status: "AVAILABLE",
        location: "Floor 1",
        condition: "GOOD",
        departmentId: operations.id,
      },
      {
        assetTag: "AF-0004",
        name: "Conference Room B2",
        categoryId: rooms.id,
        status: "AVAILABLE",
        isSharedBookable: true,
        location: "Building B",
        condition: "GOOD",
        departmentId: operations.id,
      },
      {
        assetTag: "AF-0005",
        name: "Company Car — Innova",
        categoryId: rooms.id,
        status: "AVAILABLE",
        isSharedBookable: true,
        location: "Parking",
        condition: "FAIR",
        departmentId: operations.id,
      },
      {
        assetTag: "AF-0006",
        name: "iPad Pro",
        categoryId: electronics.id,
        status: "AVAILABLE",
        location: "Floor 3",
        condition: "GOOD",
        departmentId: engineering.id,
      },
      {
        assetTag: "AF-0007",
        name: "Projector P1",
        categoryId: electronics.id,
        status: "AVAILABLE",
        isSharedBookable: true,
        location: "AV Closet",
        condition: "GOOD",
        departmentId: operations.id,
      },
      {
        assetTag: "AF-0008",
        name: "Office Chair Ergonomic",
        categoryId: furniture.id,
        status: "AVAILABLE",
        location: "Floor 1",
        condition: "NEW",
        departmentId: engineering.id,
      },
    ],
  });

  console.log("Seed complete. Password for all:", DEMO_PASSWORD);
  console.log({
    admin: admin.email,
    manager: manager.email,
    head: head.email,
    priya: employeeA.email,
    raj: "raj@assetflow.local",
  });
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
