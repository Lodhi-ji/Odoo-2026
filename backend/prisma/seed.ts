import "dotenv/config";
import bcrypt from "bcryptjs";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();
const DEMO_PASSWORD = "Password123!";

const DEPARTMENT_NAMES = [
  "Human Resources (HR)",
  "Finance & Accounts",
  "Information Technology (IT)",
  "Operations",
  "Sales",
  "Marketing",
  "Administration",
  "Other",
] as const;

async function main() {
  const passwordHash = await bcrypt.hash(DEMO_PASSWORD, 10);

  await prisma.activityLog.deleteMany();
  await prisma.notification.deleteMany();
  await prisma.emailOtp.deleteMany();
  await prisma.auditLine.deleteMany();
  await prisma.auditAuditor.deleteMany();
  await prisma.auditCycle.deleteMany();
  await prisma.maintenanceRequest.deleteMany();
  await prisma.booking.deleteMany();
  await prisma.transferRequest.deleteMany();
  await prisma.returnRequest.deleteMany();
  await prisma.allocationRequest.deleteMany();
  await prisma.allocation.deleteMany();
  await prisma.asset.deleteMany();
  await prisma.assetCategory.deleteMany();
  // Clear head FK before deleting users
  await prisma.department.updateMany({ data: { headId: null } });
  await prisma.user.deleteMany();
  await prisma.department.deleteMany();
  await prisma.assetTagCounter.deleteMany();

  const created = await Promise.all(
    DEPARTMENT_NAMES.map((name) =>
      prisma.department.create({ data: { name, isActive: true } }),
    ),
  );

  const byName = Object.fromEntries(created.map((d) => [d.name, d])) as Record<
    (typeof DEPARTMENT_NAMES)[number],
    (typeof created)[number]
  >;

  const hr = byName["Human Resources (HR)"];
  const finance = byName["Finance & Accounts"];
  const it = byName["Information Technology (IT)"];
  const operations = byName["Operations"];
  const sales = byName["Sales"];
  const marketing = byName["Marketing"];
  const adminDept = byName["Administration"];
  const otherDept = byName["Other"];

  const admin = await prisma.user.create({
    data: {
      name: "Asha Admin",
      email: "admin@assetflow.local",
      passwordHash,
      role: "ADMIN",
      departmentId: adminDept.id,
    },
  });

  const manager = await prisma.user.create({
    data: {
      name: "Mohan Manager",
      email: "manager@assetflow.local",
      passwordHash,
      role: "ASSET_MANAGER",
      departmentId: it.id,
    },
  });

  // One department head per department
  const departmentHeads = [
    {
      dept: hr,
      name: "Neha Verma",
      email: "neha.verma@assetflow.local",
    },
    {
      dept: finance,
      name: "Amit Joshi",
      email: "amit.joshi@assetflow.local",
    },
    {
      dept: it,
      name: "Vikram Singh",
      email: "vikram.singh@assetflow.local",
    },
    {
      dept: operations,
      name: "Diya Head",
      email: "head@assetflow.local",
    },
    {
      dept: sales,
      name: "Anita Desai",
      email: "anita.desai@assetflow.local",
    },
    {
      dept: marketing,
      name: "Rohan Kapoor",
      email: "rohan.kapoor@assetflow.local",
    },
    {
      dept: adminDept,
      name: "Meera Nair",
      email: "meera.nair@assetflow.local",
    },
    {
      dept: otherDept,
      name: "Suresh Pillai",
      email: "suresh.pillai@assetflow.local",
    },
  ] as const;

  const headsByDeptId = new Map<string, { id: string; email: string }>();
  for (const entry of departmentHeads) {
    const headUser = await prisma.user.create({
      data: {
        name: entry.name,
        email: entry.email,
        passwordHash,
        role: "DEPARTMENT_HEAD",
        departmentId: entry.dept.id,
      },
    });
    await prisma.department.update({
      where: { id: entry.dept.id },
      data: { headId: headUser.id },
    });
    headsByDeptId.set(entry.dept.id, {
      id: headUser.id,
      email: headUser.email,
    });
  }

  // Employees in each department
  const departmentEmployees = [
    // HR
    { name: "Karan Mehta", email: "karan.mehta@assetflow.local", dept: hr },
    { name: "Sneha Iyer", email: "sneha.iyer@assetflow.local", dept: hr },
    // Finance
    {
      name: "Pooja Sharma",
      email: "pooja.sharma@assetflow.local",
      dept: finance,
    },
    {
      name: "Rahul Banerjee",
      email: "rahul.banerjee@assetflow.local",
      dept: finance,
    },
    // IT
    { name: "Priya Shah", email: "priya@assetflow.local", dept: it },
    { name: "Arjun Reddy", email: "arjun.reddy@assetflow.local", dept: it },
    // Operations
    { name: "Raj Patel", email: "raj@assetflow.local", dept: operations },
    {
      name: "Fatima Khan",
      email: "fatima.khan@assetflow.local",
      dept: operations,
    },
    // Sales
    { name: "Nikhil Rao", email: "nikhil.rao@assetflow.local", dept: sales },
    {
      name: "Ishita Malhotra",
      email: "ishita.malhotra@assetflow.local",
      dept: sales,
    },
    // Marketing
    {
      name: "Dev Patel",
      email: "dev.patel@assetflow.local",
      dept: marketing,
    },
    {
      name: "Kavya Menon",
      email: "kavya.menon@assetflow.local",
      dept: marketing,
    },
    // Administration
    {
      name: "Ravi Kumar",
      email: "ravi.kumar@assetflow.local",
      dept: adminDept,
    },
    {
      name: "Lakshmi Krishnan",
      email: "lakshmi.krishnan@assetflow.local",
      dept: adminDept,
    },
    // Other
    {
      name: "Omar Siddiqui",
      email: "omar.siddiqui@assetflow.local",
      dept: otherDept,
    },
    {
      name: "Tina D'Souza",
      email: "tina.dsouza@assetflow.local",
      dept: otherDept,
    },
  ] as const;

  const createdEmployees = [];
  for (const emp of departmentEmployees) {
    const user = await prisma.user.create({
      data: {
        name: emp.name,
        email: emp.email,
        passwordHash,
        role: "EMPLOYEE",
        departmentId: emp.dept.id,
      },
    });
    createdEmployees.push(user);
  }

  const employeeA = createdEmployees.find((u) => u.email === "priya@assetflow.local")!;
  const operationsHead = headsByDeptId.get(operations.id)!;
  const electronics = await prisma.assetCategory.create({
    data: {
      name: "Electronics",
      description: "Laptops, monitors, phones, tablets",
      customFields: { warrantyMonths: 24 },
    },
  });
  const furniture = await prisma.assetCategory.create({
    data: { name: "Furniture", description: "Desks, chairs, cabinets" },
  });
  const equipment = await prisma.assetCategory.create({
    data: {
      name: "Equipment",
      description: "Projectors, printers, HVAC, office machines",
    },
  });
  const vehicles = await prisma.assetCategory.create({
    data: {
      name: "Vehicles",
      description: "Company cars, vans, and fleet vehicles",
    },
  });
  const rooms = await prisma.assetCategory.create({
    data: {
      name: "Rooms",
      description: "Meeting rooms, storage spaces, bookable areas",
    },
  });
  const accessories = await prisma.assetCategory.create({
    data: {
      name: "Accessories",
      description: "Cables, docks, keyboards, headphones, bags",
    },
  });
  const other = await prisma.assetCategory.create({
    data: {
      name: "Other",
      description: "Miscellaneous assets that do not fit other categories",
    },
  });

  await prisma.assetTagCounter.create({ data: { id: 1, value: 16 } });

  const laptop = await prisma.asset.create({
    data: {
      assetTag: "AF-0114",
      name: "Laptop AF-0114",
      categoryId: electronics.id,
      serialNumber: "MBP-001",
      condition: "GOOD",
      location: "Floor 2",
      status: "ALLOCATED",
      departmentId: it.id,
      acquisitionCost: 180000,
      acquisitionDate: new Date("2025-01-10"),
    },
  });

  await prisma.allocation.create({
    data: {
      assetId: laptop.id,
      holderType: "EMPLOYEE",
      userId: employeeA.id,
      departmentId: it.id,
      expectedReturnDate: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
      isOverdue: true,
    },
  });

  await prisma.asset.createMany({
    data: [
      // Electronics
      {
        assetTag: "AF-0002",
        name: "Dell Monitor 27",
        categoryId: electronics.id,
        serialNumber: "MON-27-002",
        status: "AVAILABLE",
        location: "Floor 2",
        condition: "NEW",
        departmentId: it.id,
        acquisitionCost: 25000,
        acquisitionDate: new Date("2025-03-01"),
      },
      {
        assetTag: "AF-0003",
        name: "iPad Pro",
        categoryId: electronics.id,
        serialNumber: "IPAD-003",
        status: "AVAILABLE",
        location: "Floor 3",
        condition: "GOOD",
        departmentId: it.id,
        acquisitionCost: 95000,
        acquisitionDate: new Date("2025-02-15"),
      },
      // Furniture
      {
        assetTag: "AF-0004",
        name: "Standing Desk",
        categoryId: furniture.id,
        status: "AVAILABLE",
        location: "Floor 1",
        condition: "GOOD",
        departmentId: operations.id,
        acquisitionCost: 18000,
        acquisitionDate: new Date("2024-11-20"),
      },
      {
        assetTag: "AF-0005",
        name: "Office Chair Ergonomic",
        categoryId: furniture.id,
        status: "AVAILABLE",
        location: "Floor 1",
        condition: "NEW",
        departmentId: adminDept.id,
        acquisitionCost: 12000,
        acquisitionDate: new Date("2025-04-10"),
      },
      // Equipment
      {
        assetTag: "AF-0006",
        name: "Projector P1",
        categoryId: equipment.id,
        serialNumber: "PROJ-006",
        status: "AVAILABLE",
        isSharedBookable: true,
        location: "AV Closet",
        condition: "GOOD",
        departmentId: adminDept.id,
        acquisitionCost: 45000,
        acquisitionDate: new Date("2024-08-05"),
      },
      {
        assetTag: "AF-0007",
        name: "HP LaserJet Printer",
        categoryId: equipment.id,
        serialNumber: "PRT-007",
        status: "AVAILABLE",
        location: "Floor 2 Print Room",
        condition: "GOOD",
        departmentId: adminDept.id,
        acquisitionCost: 32000,
        acquisitionDate: new Date("2024-09-12"),
      },
      // Vehicles
      {
        assetTag: "AF-0008",
        name: "Company Car — Innova",
        categoryId: vehicles.id,
        serialNumber: "MH-12-AB-1234",
        status: "AVAILABLE",
        isSharedBookable: true,
        location: "Parking",
        condition: "FAIR",
        departmentId: operations.id,
        acquisitionCost: 1850000,
        acquisitionDate: new Date("2023-06-01"),
      },
      {
        assetTag: "AF-0009",
        name: "Delivery Van — Bolero",
        categoryId: vehicles.id,
        serialNumber: "MH-12-CD-5678",
        status: "AVAILABLE",
        isSharedBookable: true,
        location: "Parking",
        condition: "GOOD",
        departmentId: operations.id,
        acquisitionCost: 980000,
        acquisitionDate: new Date("2024-01-18"),
      },
      // Rooms
      {
        assetTag: "AF-0010",
        name: "Conference Room B2",
        categoryId: rooms.id,
        status: "AVAILABLE",
        isSharedBookable: true,
        location: "Building B",
        condition: "GOOD",
        departmentId: operations.id,
      },
      {
        assetTag: "AF-0011",
        name: "Storage Room C",
        categoryId: rooms.id,
        status: "AVAILABLE",
        isSharedBookable: true,
        location: "Building C Basement",
        condition: "GOOD",
        departmentId: adminDept.id,
      },
      // Accessories
      {
        assetTag: "AF-0012",
        name: "USB-C Docking Station",
        categoryId: accessories.id,
        serialNumber: "DOCK-012",
        status: "AVAILABLE",
        location: "IT Store",
        condition: "NEW",
        departmentId: it.id,
        acquisitionCost: 8500,
        acquisitionDate: new Date("2025-05-01"),
      },
      {
        assetTag: "AF-0013",
        name: "Noise-Canceling Headphones",
        categoryId: accessories.id,
        serialNumber: "HP-013",
        status: "AVAILABLE",
        location: "IT Store",
        condition: "GOOD",
        departmentId: it.id,
        acquisitionCost: 15000,
        acquisitionDate: new Date("2025-01-22"),
      },
      // Other
      {
        assetTag: "AF-0014",
        name: "First Aid Kit — Floor 1",
        categoryId: other.id,
        status: "AVAILABLE",
        location: "Floor 1 Reception",
        condition: "GOOD",
        departmentId: hr.id,
        acquisitionCost: 2500,
        acquisitionDate: new Date("2024-12-01"),
      },
      {
        assetTag: "AF-0015",
        name: "Espresso Machine",
        categoryId: other.id,
        serialNumber: "ESP-015",
        status: "AVAILABLE",
        location: "Pantry",
        condition: "GOOD",
        departmentId: adminDept.id,
        acquisitionCost: 42000,
        acquisitionDate: new Date("2024-07-15"),
      },
      {
        assetTag: "AF-0016",
        name: "Fire Extinguisher FE-02",
        categoryId: other.id,
        status: "AVAILABLE",
        location: "Floor 2 Corridor",
        condition: "NEW",
        departmentId: operations.id,
        acquisitionCost: 3500,
        acquisitionDate: new Date("2025-06-01"),
      },
    ],
  });

  console.log("Seed complete. Password for all:", DEMO_PASSWORD);
  console.log("Departments:", DEPARTMENT_NAMES.join(", "));
  console.log(
    "Categories: Electronics, Furniture, Equipment, Vehicles, Rooms, Accessories, Other",
  );
  console.log("People seeded: 1 admin, 1 asset manager, 8 department heads, 16 employees");
  console.log({
    admin: admin.email,
    manager: manager.email,
    operationsHead: operationsHead.email,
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
