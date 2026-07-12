import { z } from "zod";
import { Prisma } from "@prisma/client";
import { prisma } from "../../config/db.js";
import { AppError } from "../../middleware/error.middleware.js";
import { paginate } from "../../shared/utils/index.js";
import { writeActivityLog } from "../../shared/activity-log/index.js";

export const createAssetSchema = z.object({
  name: z.string().min(1).max(200),
  categoryId: z.string().min(1),
  serialNumber: z.string().max(100).optional(),
  location: z.string().max(200).optional(),
  acquisitionDate: z.string().optional(),
  acquisitionCost: z.number().nonnegative().optional(),
  condition: z.enum(["NEW", "GOOD", "FAIR", "POOR"]).optional(),
  isSharedBookable: z.boolean().optional(),
  photoUrl: z.string().optional(),
  documentUrl: z.string().optional(),
  departmentId: z.string().optional(),
});

export const updateAssetSchema = z
  .object({
    name: z.string().min(1).max(200).optional(),
    categoryId: z.string().min(1).optional(),
    serialNumber: z.string().max(100).nullable().optional(),
    location: z.string().max(200).nullable().optional(),
    acquisitionDate: z.string().optional().nullable(),
    acquisitionCost: z.number().nonnegative().nullable().optional(),
    condition: z.enum(["NEW", "GOOD", "FAIR", "POOR"]).optional(),
    isSharedBookable: z.boolean().optional(),
    photoUrl: z.string().nullable().optional(),
    documentUrl: z.string().nullable().optional(),
    departmentId: z.string().nullable().optional(),
  })
  .refine((d) => Object.keys(d).length > 0, { message: "No fields to update" });

function nextAssetTag(value: number) {
  return `AF-${String(value).padStart(4, "0")}`;
}

export const assetsService = {
  async list(query: Record<string, unknown>, actor?: { role: string; departmentId?: string | null; id: string }) {
    const page = Number(query.page ?? 1) || 1;
    const pageSize = Number(query.pageSize ?? 20) || 20;
    const { skip, take } = paginate(page, pageSize);
    const search = typeof query.search === "string" ? query.search.trim() : "";
    const where: Prisma.AssetWhereInput = {};

    // Employees only see shared/bookable assets. Explicit query wins for staff filters.
    // Department heads / managers see the full inventory (optionally filtered by query).
    if (typeof query.isSharedBookable === "string") {
      where.isSharedBookable = query.isSharedBookable === "true";
    } else if (actor?.role === "EMPLOYEE") {
      where.isSharedBookable = true;
    }

    if (search) {
      where.OR = [
        { name: { contains: search, mode: "insensitive" } },
        { assetTag: { contains: search, mode: "insensitive" } },
        { serialNumber: { contains: search, mode: "insensitive" } },
        { qrCode: { contains: search, mode: "insensitive" } },
        { location: { contains: search, mode: "insensitive" } },
      ];
    }
    if (typeof query.categoryId === "string") where.categoryId = query.categoryId;
    if (typeof query.status === "string") {
      where.status = query.status as Prisma.EnumAssetStatusFilter["equals"];
    }
    if (typeof query.departmentId === "string") {
      where.departmentId = query.departmentId;
    }
    if (typeof query.location === "string") {
      where.location = { contains: query.location, mode: "insensitive" };
    }

    const [items, total] = await Promise.all([
      prisma.asset.findMany({
        where,
        skip,
        take,
        orderBy: { createdAt: "desc" },
        include: {
          category: { select: { id: true, name: true } },
          department: { select: { id: true, name: true } },
          allocations: {
            where: { returnedAt: null },
            take: 1,
            include: {
              user: { select: { id: true, name: true } },
              department: { select: { id: true, name: true } },
            },
          },
        },
      }),
      prisma.asset.count({ where }),
    ]);

    const mapped = items.map((item) => {
      const active = item.allocations[0];
      const holder =
        active?.user?.name ?? active?.department?.name ?? null;
      const { allocations: _allocations, ...rest } = item;
      return { ...rest, holder };
    });

    return { items: mapped, total, page, pageSize: take };
  },

  async create(body: unknown, actorId: string) {
    const data = createAssetSchema.parse(body);

    const category = await prisma.assetCategory.findUnique({
      where: { id: data.categoryId },
    });
    if (!category) throw new AppError(404, "Category not found.");

    if (data.departmentId) {
      const dept = await prisma.department.findUnique({
        where: { id: data.departmentId },
      });
      if (!dept) throw new AppError(404, "Department not found.");
    }

    const asset = await prisma.$transaction(async (tx) => {
      const counter = await tx.assetTagCounter.upsert({
        where: { id: 1 },
        create: { id: 1, value: 1 },
        update: { value: { increment: 1 } },
      });
      const assetTag = nextAssetTag(counter.value);

      return tx.asset.create({
        data: {
          assetTag,
          name: data.name,
          categoryId: data.categoryId,
          serialNumber: data.serialNumber,
          location: data.location,
          acquisitionDate: data.acquisitionDate
            ? new Date(data.acquisitionDate)
            : undefined,
          acquisitionCost: data.acquisitionCost,
          condition: data.condition ?? "GOOD",
          isSharedBookable: data.isSharedBookable ?? false,
          photoUrl: data.photoUrl,
          documentUrl: data.documentUrl,
          departmentId: data.departmentId,
          status: "AVAILABLE",
          qrCode: assetTag,
        },
        include: {
          category: { select: { id: true, name: true } },
          department: { select: { id: true, name: true } },
        },
      });
    });

    await writeActivityLog({
      actorId,
      action: "ASSET_REGISTERED",
      entityType: "Asset",
      entityId: asset.id,
      after: { assetTag: asset.assetTag, name: asset.name },
    });

    return asset;
  },

  async getById(
    id: string,
    actor?: { role: string; departmentId?: string | null },
  ) {
    const asset = await prisma.asset.findUnique({
      where: { id },
      include: {
        category: true,
        department: { select: { id: true, name: true } },
        allocations: {
          orderBy: { allocatedAt: "desc" },
          include: {
            user: {
              select: {
                id: true,
                name: true,
                email: true,
                department: { select: { id: true, name: true } },
              },
            },
            department: { select: { id: true, name: true } },
          },
        },
        bookings: {
          orderBy: { startAt: "desc" },
          include: {
            user: {
              select: {
                id: true,
                name: true,
                email: true,
                department: { select: { id: true, name: true } },
              },
            },
          },
        },
        maintenance: {
          orderBy: { createdAt: "desc" },
          include: {
            raisedBy: { select: { id: true, name: true } },
          },
        },
        transfers: {
          orderBy: { createdAt: "desc" },
          take: 20,
        },
      },
    });
    if (!asset) throw new AppError(404, "Asset not found.");

    let allocations = asset.allocations;
    let bookings = asset.bookings;

    // Department heads only see holdings/bookings by their department members
    if (actor?.role === "DEPARTMENT_HEAD" && actor.departmentId) {
      const deptId = actor.departmentId;
      allocations = allocations.filter(
        (a) =>
          a.user?.department?.id === deptId || a.departmentId === deptId,
      );
      bookings = bookings.filter((b) => b.user?.department?.id === deptId);
    }

    return {
      asset: {
        id: asset.id,
        name: asset.name,
        assetTag: asset.assetTag,
        status: asset.status,
        condition: asset.condition,
        location: asset.location,
        isSharedBookable: asset.isSharedBookable,
        photoUrl: asset.photoUrl,
        category: asset.category,
        department: asset.department,
      },
      allocations,
      bookings,
      maintenance: asset.maintenance,
    };
  },

  async update(id: string, body: unknown, actorId: string) {
    const data = updateAssetSchema.parse(body);
    const existing = await prisma.asset.findUnique({ where: { id } });
    if (!existing) throw new AppError(404, "Asset not found.");

    const asset = await prisma.asset.update({
      where: { id },
      data: {
        name: data.name,
        categoryId: data.categoryId,
        serialNumber: data.serialNumber === null ? null : data.serialNumber,
        location: data.location === null ? null : data.location,
        acquisitionDate:
          data.acquisitionDate === null
            ? null
            : data.acquisitionDate
              ? new Date(data.acquisitionDate)
              : undefined,
        acquisitionCost:
          data.acquisitionCost === null ? null : data.acquisitionCost,
        condition: data.condition,
        isSharedBookable: data.isSharedBookable,
        photoUrl: data.photoUrl === null ? null : data.photoUrl,
        documentUrl: data.documentUrl === null ? null : data.documentUrl,
        departmentId: data.departmentId === null ? null : data.departmentId,
      },
      include: {
        category: { select: { id: true, name: true } },
        department: { select: { id: true, name: true } },
      },
    });

    await writeActivityLog({
      actorId,
      action: "ASSET_UPDATED",
      entityType: "Asset",
      entityId: asset.id,
      before: { name: existing.name },
      after: { name: asset.name },
    });

    return asset;
  },
};
