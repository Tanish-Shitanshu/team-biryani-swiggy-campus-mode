import { z } from "zod";

export const AuditEntrySchema = z.object({
  id: z.string(),
  ts: z.string(),
  source: z.enum(["rest", "mcp-campus", "mcp-swiggy", "system"]),
  action: z.string(),
  actorId: z.string().optional(),
  summary: z.string(),
});

export type AuditEntry = z.infer<typeof AuditEntrySchema>;

export const OutingBookingSchema = z.object({
  id: z.string(),
  planId: z.string(),
  title: z.string(),
  studentId: z.string(),
  groupSize: z.number().int().positive(),
  perHeadCost: z.number().nonnegative(),
  leaveNowAt: z.string(),
  bookedAt: z.string(),
});

export type OutingBooking = z.infer<typeof OutingBookingSchema>;

export const DatabaseMetaSchema = z.object({
  schemaVersion: z.string(),
  engine: z.string(),
  seededAt: z.string(),
  updatedAt: z.string(),
  writeCount: z.number().int().nonnegative(),
});

export type DatabaseMeta = z.infer<typeof DatabaseMetaSchema>;

export const CreatePoolInputSchema = z.object({
  anchorId: z.string().min(1),
  restaurantId: z.string().min(1),
  dropZone: z.string().min(1).optional(),
  itemIds: z.array(z.string()).optional(),
  subtotal: z.number().positive(),
  isMessEscape: z.boolean().optional(),
  tribeName: z.string().optional(),
});

export const JoinPoolInputSchema = z.object({
  studentId: z.string().min(1),
  mode: z.enum(["shared_bag", "ride_along"]),
  restaurantId: z.string().min(1).optional(),
  itemIds: z.array(z.string()).optional(),
  itemNames: z.array(z.string()).optional(),
  subtotal: z.number().positive(),
});

export const CreateOrderInputSchema = z.object({
  studentId: z.string().min(1),
  restaurantId: z.string().min(1),
  items: z
    .array(
      z.object({
        itemId: z.string(),
        name: z.string(),
        qty: z.number().int().positive(),
        price: z.number().nonnegative(),
      })
    )
    .min(1),
  coinsUsed: z.number().int().nonnegative().optional().default(0),
  poolId: z.string().optional(),
  deliveryFeeOverride: z.number().nonnegative().optional(),
});

export const CreateWallPostInputSchema = z.object({
  authorId: z.string().min(1),
  type: z.enum(["post", "poll", "reorder_card"]).default("post"),
  content: z.string().min(3).max(420),
  pollOptions: z.array(z.string().min(1).max(80)).min(2).max(5).optional(),
  reorderMeta: z
    .object({
      restaurantId: z.string(),
      restaurantName: z.string(),
      itemId: z.string(),
      itemName: z.string(),
      price: z.number().nonnegative(),
      rating: z.number().min(1).max(5),
    })
    .optional(),
});

export const RateMessDishInputSchema = z.object({
  studentId: z.string().min(1),
  dish: z.string().min(1),
  rating: z.enum(["love", "ok", "skip"]),
});
