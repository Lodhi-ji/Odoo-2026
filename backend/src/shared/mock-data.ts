export const mockAssets = [
  {
    id: "a1",
    tag: "AF-0114",
    name: "Laptop AF-0114",
    category: "Electronics",
    status: "ALLOCATED",
    location: "Floor 2",
    bookable: false,
    holder: "Priya Shah",
  },
  {
    id: "a2",
    tag: "AF-0002",
    name: "Dell Monitor 27",
    category: "Electronics",
    status: "AVAILABLE",
    location: "Floor 2",
    bookable: false,
    holder: null,
  },
  {
    id: "a3",
    tag: "AF-0004",
    name: "Conference Room B2",
    category: "Rooms",
    status: "AVAILABLE",
    location: "Building B",
    bookable: true,
    holder: null,
  },
  {
    id: "a4",
    tag: "AF-0005",
    name: "Company Car — Innova",
    category: "Vehicles",
    status: "AVAILABLE",
    location: "Parking",
    bookable: true,
    holder: null,
  },
  {
    id: "a5",
    tag: "AF-0007",
    name: "Projector P1",
    category: "Electronics",
    status: "UNDER_MAINTENANCE",
    location: "AV Closet",
    bookable: true,
    holder: null,
  },
];

export const mockKpis = {
  available: 12,
  allocated: 8,
  maintenanceToday: 2,
  activeBookings: 5,
  pendingTransfers: 1,
  upcomingReturns: 3,
  overdueReturns: 2,
};

export const mockOverdue = [
  { tag: "AF-0114", holder: "Priya Shah", due: "2026-07-10", days: 2 },
  { tag: "AF-0009", holder: "Ops Desk", due: "2026-07-08", days: 4 },
];

export const mockActivity = [
  {
    id: "act1",
    action: "allocated",
    entity: "Asset AF-0114 allocated to Priya Shah",
    timestamp: new Date(Date.now() - 1000 * 60 * 30).toISOString(),
  },
  {
    id: "act2",
    action: "booked",
    entity: "Room B2 booking confirmed",
    timestamp: new Date(Date.now() - 1000 * 60 * 60 * 2).toISOString(),
  },
  {
    id: "act3",
    action: "approved",
    entity: "Maintenance request for AF-0062 approved",
    timestamp: new Date(Date.now() - 1000 * 60 * 60 * 5).toISOString(),
  },
  {
    id: "act4",
    action: "completed",
    entity: "Transfer request for AF-0089 completed",
    timestamp: new Date(Date.now() - 1000 * 60 * 60 * 24).toISOString(),
  },
];

export const mockDepartments = [
  { name: "Engineering", head: "—", parent: "—", status: "Active" },
  { name: "Operations", head: "Diya Head", parent: "Engineering", status: "Active" },
];

export const mockEmployees = [
  { name: "Asha Admin", email: "admin@assetflow.local", dept: "Engineering", role: "ADMIN", status: "Active" },
  { name: "Mohan Manager", email: "manager@assetflow.local", dept: "Engineering", role: "ASSET_MANAGER", status: "Active" },
  { name: "Diya Head", email: "head@assetflow.local", dept: "Operations", role: "DEPARTMENT_HEAD", status: "Active" },
  { name: "Priya Shah", email: "priya@assetflow.local", dept: "Engineering", role: "EMPLOYEE", status: "Active" },
  { name: "Raj Patel", email: "raj@assetflow.local", dept: "Operations", role: "EMPLOYEE", status: "Active" },
];

export const mockAllocations = [
  { tag: "AF-0114", holder: "Priya Shah", allocated: "2026-06-01", due: "2026-07-10", overdue: true },
  { tag: "AF-0006", holder: "Raj Patel", allocated: "2026-07-01", due: "2026-07-20", overdue: false },
];

export const mockTransfers = [
  { tag: "AF-0114", from: "Priya Shah", to: "Raj Patel", status: "REQUESTED" },
];

export const mockBookings = [
  { resource: "Room B2", start: "Today 09:00", end: "10:00", by: "Diya Head", status: "UPCOMING" },
  { resource: "Innova", start: "Today 14:00", end: "17:00", by: "Raj Patel", status: "UPCOMING" },
];

export const mockMaintenance = [
  { tag: "AF-0007", issue: "Lamp flickering", priority: "HIGH", status: "IN_PROGRESS" },
  { tag: "AF-0002", issue: "Dead pixels", priority: "MEDIUM", status: "PENDING" },
];

export const mockNotifications = [
  { type: "OVERDUE", title: "Overdue return", message: "AF-0114 past expected return", read: false, when: "2h ago" },
  { type: "TRANSFER", title: "Transfer requested", message: "Raj requested AF-0114", read: false, when: "5h ago" },
  { type: "BOOKING", title: "Booking confirmed", message: "Room B2 · 09:00–10:00", read: true, when: "Yesterday" },
];
