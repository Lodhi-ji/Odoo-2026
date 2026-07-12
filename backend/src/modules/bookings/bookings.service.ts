export type Booking = {
  id: string;
  resourceId: string; // The asset tag
  startAt: string; // ISO String
  endAt: string; // ISO String
  by: string;
  status: string;
};

// Seed with realistic data for AF-0114 as requested by the prompt
let memoryBookings: Booking[] = [
  {
    id: "B-1001",
    resourceId: "AF-0114",
    startAt: "2026-03-23T10:00:00.000Z",
    endAt: "2026-03-23T12:00:00.000Z",
    by: "Raj Patel",
    status: "CONFIRMED"
  },
  {
    id: "B-1002",
    resourceId: "AF-0114",
    startAt: "2026-03-24T14:00:00.000Z",
    endAt: "2026-03-24T16:00:00.000Z",
    by: "Diya Head",
    status: "CONFIRMED"
  },
  {
    id: "B-1003",
    resourceId: "AF-0114",
    startAt: "2026-03-27T09:00:00.000Z",
    endAt: "2026-03-27T13:00:00.000Z",
    by: "Sanya Mir",
    status: "CONFIRMED"
  }
];

export const bookingsService = {
  getAvailability: (resourceId: string, from: string, to: string) => {
    const fromTime = new Date(from).getTime();
    const toTime = new Date(to).getTime();

    return memoryBookings.filter(b => {
      if (b.resourceId !== resourceId) return false;
      const bStart = new Date(b.startAt).getTime();
      const bEnd = new Date(b.endAt).getTime();
      // Overlap condition:
      return bStart < toTime && bEnd > fromTime;
    });
  },

  createBooking: (resourceId: string, startAt: string, endAt: string, by: string) => {
    const fromTime = new Date(startAt).getTime();
    const toTime = new Date(endAt).getTime();

    // Validate
    if (fromTime >= toTime) {
      throw new Error("Invalid booking interval");
    }

    const startDate = new Date(startAt);
    const endDate = new Date(endAt);
    if (
      startDate.getUTCFullYear() !== endDate.getUTCFullYear() ||
      startDate.getUTCMonth() !== endDate.getUTCMonth() ||
      startDate.getUTCDate() !== endDate.getUTCDate()
    ) {
      throw new Error("Cross-day bookings are not allowed.");
    }

    const conflicting = memoryBookings.find(b => {
      if (b.resourceId !== resourceId) return false;
      const bStart = new Date(b.startAt).getTime();
      const bEnd = new Date(b.endAt).getTime();
      return bStart < toTime && bEnd > fromTime;
    });

    if (conflicting) {
      return { success: false, conflict: conflicting };
    }

    const newBooking: Booking = {
      id: `B-${Date.now()}`,
      resourceId,
      startAt,
      endAt,
      by,
      status: "CONFIRMED"
    };

    memoryBookings.push(newBooking);
    return { success: true, booking: newBooking };
  }
};
