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
  subtotal: z.number().positive().max(5000),
  isMessEscape: z.boolean().optional(),
  tribeName: z.string().optional(),
});

export const JoinPoolInputSchema = z.object({
  studentId: z.string().min(1),
  mode: z.enum(["shared_bag", "ride_along"]),
  restaurantId: z.string().min(1).optional(),
  itemIds: z.array(z.string()).optional(),
  itemNames: z.array(z.string()).optional(),
  subtotal: z.number().positive().max(5000),
});

export const CreateOrderInputSchema = z.object({
  studentId: z.string().min(1),
  restaurantId: z.string().min(1),
  items: z
    .array(
      z.object({
        itemId: z.string(),
        name: z.string(),
        qty: z.number().int().positive().max(20),
        // Client-declared price is accepted for transport only; the server
        // recomputes every line item from the authoritative menu price.
        price: z.number().nonnegative().optional(),
      })
    )
    .min(1),
  coinsUsed: z.number().int().nonnegative().optional().default(0),
  poolId: z.string().optional(),
  deliveryFeeOverride: z.number().nonnegative().max(40).optional(),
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

export const SplitParticipantSchema = z.object({
  studentId: z.string().min(1),
  name: z.string().min(1),
  upiVpa: z.string().min(3),
  itemTotal: z.number().nonnegative(),
  customSharePct: z.number().nonnegative().optional(),
  amountOwed: z.number().int().nonnegative(),
  isPayer: z.boolean(),
  paid: z.boolean(),
});

export const SplitTransferSchema = z.object({
  fromId: z.string().min(1),
  fromName: z.string().min(1),
  toId: z.string().min(1),
  toName: z.string().min(1),
  toVpa: z.string().min(3),
  amount: z.number().int().positive(),
  note: z.string(),
  upiUrl: z.string().min(10),
  settled: z.boolean(),
});

export const SplitLedgerSchema = z.object({
  id: z.string().min(1),
  title: z.string().min(1),
  total: z.number().int().nonnegative(),
  mode: z.enum(["equal", "itemized", "custom"]),
  payerId: z.string().min(1),
  budgetCap: z.number().nonnegative().optional(),
  participants: z.array(SplitParticipantSchema).min(1),
  transfers: z.array(SplitTransferSchema),
  createdAt: z.string().min(1),
});

export const PaymentRefTypeSchema = z.enum(["order", "pool", "split", "envelope", "bot", "wall"]);

export const CreatePaymentIntentInputSchema = z.object({
  studentId: z.string().min(1),
  gateway: z.enum(["razorpay_upi", "paypal_sandbox", "test_card"]),
  amountInr: z.number().positive().max(100000),
  coinsUsed: z.number().int().nonnegative().optional(),
  description: z.string().min(1).max(160),
  methodLabel: z.string().min(1).max(60),
  refType: PaymentRefTypeSchema.optional(),
  refId: z.string().min(1).max(80).optional(),
});

export const WallInteractInputSchema = z.discriminatedUnion("action", [
  z.object({ action: z.literal("like"), studentId: z.string().min(1) }),
  z.object({ action: z.literal("comment"), authorName: z.string().min(1).max(60), text: z.string().min(1).max(420) }),
  z.object({ action: z.literal("vote"), optionId: z.string().min(1), studentId: z.string().min(1) }),
  z.object({ action: z.literal("reorder"), buyerId: z.string().min(1) }),
]);
