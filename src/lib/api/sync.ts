"use client";

import { DEMO_ADMIN_TOKEN } from "@/config/flags";
import type { ActiveOrder, DeliveryPool, MessRating, OutingPlan, WallPost } from "@/lib/domain/types";

function safeFetch(url: string, init: RequestInit): void {
  if (typeof window === "undefined") return;
  fetch(url, {
    ...init,
    headers: { "Content-Type": "application/json", ...(init.headers ?? {}) },
  }).catch(() => {
    // Non-blocking optimistic sync — UI remains responsive offline
  });
}

export function syncCreatePool(pool: DeliveryPool): void {
  const anchor = pool.participants.find((p) => p.isAnchor) ?? pool.participants[0];
  safeFetch("/api/pools", {
    method: "POST",
    body: JSON.stringify({
      anchorId: pool.anchorId,
      restaurantId: pool.restaurantId,
      dropZone: pool.dropZone,
      itemIds: anchor?.itemIds ?? [],
      subtotal: anchor?.subtotal ?? 229,
      isMessEscape: pool.isMessEscape,
      tribeName: pool.tribeName,
    }),
  });
}

export function syncClosePool(poolId: string): void {
  safeFetch(`/api/pools/${encodeURIComponent(poolId)}/close`, { method: "POST" });
}

export function syncPlaceOrder(order: ActiveOrder, coinsUsed: number): void {
  safeFetch("/api/orders", {
    method: "POST",
    body: JSON.stringify({
      studentId: order.studentId,
      restaurantId: order.restaurantId,
      items: order.items,
      coinsUsed,
      poolId: order.poolId,
      deliveryFeeOverride: order.deliveryFee,
    }),
  });
}

export function syncWallPost(post: WallPost): void {
  safeFetch("/api/wall", {
    method: "POST",
    body: JSON.stringify({
      authorId: post.authorId,
      type: post.type,
      content: post.content,
      pollOptions: post.pollOptions?.map((p) => p.label),
      reorderMeta: post.reorderMeta
        ? {
            restaurantId: post.reorderMeta.restaurantId,
            restaurantName: post.reorderMeta.restaurantName,
            itemId: post.reorderMeta.itemId,
            itemName: post.reorderMeta.itemName,
            price: post.reorderMeta.price,
            rating: post.reorderMeta.rating,
          }
        : undefined,
    }),
  });
}

export function syncMessRating(studentId: string, dish: string, rating: MessRating): void {
  safeFetch("/api/mess/rate", {
    method: "POST",
    body: JSON.stringify({ studentId, dish, rating }),
  });
}

export function syncCityRunCommit(runId: string, studentId: string): void {
  safeFetch(`/api/city-runs/${encodeURIComponent(runId)}/commit`, {
    method: "POST",
    body: JSON.stringify({ studentId }),
  });
}

export function syncOutingBooking(plan: OutingPlan, studentId: string, groupSize = 5): void {
  safeFetch("/api/outings", {
    method: "POST",
    body: JSON.stringify({
      planId: plan.id,
      title: plan.title,
      studentId,
      groupSize,
      perHeadCost: plan.perHeadCost,
      leaveNowAt: plan.leaveNowAt,
    }),
  });
}

export function syncResetBackend(): void {
  safeFetch("/api/state/reset", {
    method: "POST",
    headers: { "x-campus-admin": DEMO_ADMIN_TOKEN },
  });
}

export function syncClubCheckIn(clubId: string, studentId: string): void {
  safeFetch(`/api/clubs/${encodeURIComponent(clubId)}/checkin`, {
    method: "POST",
    body: JSON.stringify({ studentId }),
  });
}

export function syncSplitLedger(ledger: unknown, actorId?: string): void {
  safeFetch("/api/splits", {
    method: "POST",
    body: JSON.stringify({ ledger, actorId }),
  });
}

export function syncSplitSettle(splitId: string, fromId: string, toId: string): void {
  safeFetch(`/api/splits/${encodeURIComponent(splitId)}/settle`, {
    method: "POST",
    body: JSON.stringify({ fromId, toId }),
  });
}

export function syncWallInteract(
  postId: string,
  payload:
    | { action: "like"; studentId: string }
    | { action: "comment"; authorName: string; text: string }
    | { action: "vote"; optionId: string; studentId: string }
    | { action: "reorder"; buyerId: string }
): void {
  safeFetch(`/api/wall/${encodeURIComponent(postId)}/interact`, {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function syncStudentTaste(studentId: string, tasteDNA: unknown): void {
  safeFetch(`/api/students/${encodeURIComponent(studentId)}/taste`, {
    method: "POST",
    body: JSON.stringify({ tasteDNA }),
  });
}
