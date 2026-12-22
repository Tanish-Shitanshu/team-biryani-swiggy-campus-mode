import { z } from "zod";
import { McpServerRegistry } from "../../jsonrpc";
import restaurantsData from "@/data/seed/restaurants.json";
import menusData from "@/data/seed/menus.json";
import eventsData from "@/data/seed/events.json";
import couponsData from "@/data/seed/coupons.json";
import { CAMPUS_CONFIG } from "@/config/campus";
import type { Coupon, MenuItem, Restaurant, SceneEvent } from "@/lib/domain/types";

const restaurants = restaurantsData as Restaurant[];
const menus = menusData as MenuItem[];
const events = eventsData as SceneEvent[];
const globalCoupons = couponsData as Coupon[];

export function createSwiggySimServer(): McpServerRegistry {
  const srv = new McpServerRegistry("swiggy-sim", "swiggy-mcp-simulator");

  srv.register({
    name: "search_restaurants",
    description: "Search campus-deliverable restaurants by cuisine or query",
    inputSchema: z.object({
      query: z.string().optional(),
      cuisine: z.string().optional(),
      area: z.enum(["campus", "city_mall", "all"]).optional(),
    }),
    jsonSchema: { type: "object", properties: { query: { type: "string" }, cuisine: { type: "string" }, area: { type: "string" } } },
    handler: async ({ query, cuisine, area = "campus" }) => {
      let list = restaurants;
      if (area !== "all") list = list.filter((r) => r.area === area);
      if (query) {
        const q = query.toLowerCase();
        list = list.filter(
          (r) => r.name.toLowerCase().includes(q) || r.cuisines.some((c) => c.toLowerCase().includes(q))
        );
      }
      if (cuisine) {
        const c = cuisine.toLowerCase();
        list = list.filter((r) => r.cuisines.some((rc) => rc.toLowerCase().includes(c)));
      }
      return {
        summary: `Found ${list.length} restaurants`,
        data: { restaurants: list },
      };
    },
  });

  srv.register({
    name: "get_restaurant_details",
    description: "Get full metadata, prep time, and coupons for a restaurant",
    inputSchema: z.object({ restaurantId: z.string() }),
    jsonSchema: { type: "object", properties: { restaurantId: { type: "string" } }, required: ["restaurantId"] },
    handler: async ({ restaurantId }) => {
      const r = restaurants.find((x) => x.id === restaurantId) ?? null;
      return {
        summary: r ? `${r.name} (${r.rating}★, ${r.prepMin}m prep)` : "Restaurant not found",
        data: { restaurant: r },
      };
    },
  });

  srv.register({
    name: "search_menu",
    description: "Search menu items across restaurants or within a single restaurant",
    inputSchema: z.object({
      restaurantId: z.string().optional(),
      query: z.string().optional(),
      vegOnly: z.boolean().optional(),
    }),
    jsonSchema: { type: "object", properties: { restaurantId: { type: "string" }, query: { type: "string" }, vegOnly: { type: "boolean" } } },
    handler: async ({ restaurantId, query, vegOnly }) => {
      let items = menus;
      if (restaurantId) items = items.filter((m) => m.restaurantId === restaurantId);
      if (vegOnly) items = items.filter((m) => m.veg && !m.egg);
      if (query) {
        const q = query.toLowerCase();
        items = items.filter(
          (m) =>
            m.name.toLowerCase().includes(q) ||
            m.tags.some((t) => t.toLowerCase().includes(q)) ||
            m.category.toLowerCase().includes(q)
        );
      }
      return {
        summary: `Returned ${items.length} menu items`,
        data: { items: items.slice(0, 40) },
      };
    },
  });

  srv.register({
    name: "get_addresses",
    description: "Get verified campus hostel drop gates",
    inputSchema: z.object({ studentId: z.string().optional() }),
    jsonSchema: { type: "object", properties: { studentId: { type: "string" } } },
    handler: async () => ({
      summary: `${CAMPUS_CONFIG.dropZones.length} campus drop gates`,
      data: { addresses: CAMPUS_CONFIG.dropZones },
    }),
  });

  srv.register({
    name: "get_food_cart",
    description: "Retrieve active food cart summary",
    inputSchema: z.object({ items: z.array(z.object({ itemId: z.string(), qty: z.number() })).optional() }),
    jsonSchema: { type: "object", properties: { items: { type: "array" } } },
    handler: async ({ items = [] }) => {
      const subtotal = items.reduce((s, x) => {
        const found = menus.find((m) => m.id === x.itemId);
        return s + (found ? found.price * x.qty : 0);
      }, 0);
      return { summary: `Cart subtotal ₹${subtotal}`, data: { items, subtotal } };
    },
  });

  srv.register({
    name: "update_food_cart",
    description: "Update cart items and recalculate subtotal",
    inputSchema: z.object({ restaurantId: z.string(), itemId: z.string(), qty: z.number() }),
    jsonSchema: { type: "object", properties: { restaurantId: { type: "string" }, itemId: { type: "string" }, qty: { type: "number" } }, required: ["restaurantId", "itemId", "qty"] },
    handler: async ({ restaurantId, itemId, qty }) => {
      const item = menus.find((m) => m.id === itemId);
      const total = item ? item.price * qty : 0;
      return {
        summary: `Added ${qty}× ${item?.name ?? itemId} (₹${total})`,
        data: { restaurantId, itemId, qty, subtotal: total },
      };
    },
  });

  srv.register({
    name: "fetch_food_coupons",
    description: "Fetch applicable student & restaurant coupons",
    inputSchema: z.object({ restaurantId: z.string().optional(), subtotal: z.number().optional() }),
    jsonSchema: { type: "object", properties: { restaurantId: { type: "string" }, subtotal: { type: "number" } } },
    handler: async ({ restaurantId, subtotal = 0 }) => {
      const rest = restaurants.find((r) => r.id === restaurantId);
      const all = [...(rest?.coupons ?? []), ...globalCoupons];
      const applicable = all.filter((c) => subtotal === 0 || subtotal >= c.minOrder);
      return {
        summary: `${applicable.length} eligible coupons`,
        data: { coupons: applicable },
      };
    },
  });

  srv.register({
    name: "apply_food_coupon",
    description: "Apply a coupon code to an order",
    inputSchema: z.object({ code: z.string(), subtotal: z.number() }),
    jsonSchema: { type: "object", properties: { code: { type: "string" }, subtotal: { type: "number" } }, required: ["code", "subtotal"] },
    handler: async ({ code, subtotal }) => {
      const all = [...restaurants.flatMap((r) => r.coupons), ...globalCoupons];
      const found = all.find((c) => c.code.toUpperCase() === code.toUpperCase());
      const discount = found && subtotal >= found.minOrder ? found.discount : 0;
      return {
        summary: discount > 0 ? `Applied ${code}: -₹${discount}` : `Coupon ${code} not eligible`,
        data: { code, discount, applied: discount > 0 },
      };
    },
  });

  srv.register({
    name: "get_payment_options",
    description: "Fetch instant UPI and sandbox payment options",
    inputSchema: z.object({ amount: z.number() }),
    jsonSchema: { type: "object", properties: { amount: { type: "number" } }, required: ["amount"] },
    handler: async ({ amount }) => ({
      summary: `UPI options ready for ₹${amount}`,
      data: {
        options: [
          { id: "gpay", label: "Google Pay UPI", instant: true },
          { id: "phonepe", label: "PhonePe UPI", instant: true },
          { id: "paytm", label: "Paytm UPI", instant: true },
        ],
        sandbox: true,
      },
    }),
  });

  srv.register({
    name: "place_food_order",
    description: "Place a simulated sandbox food order (LIVE_ORDERING=false)",
    inputSchema: z.object({ restaurantId: z.string(), total: z.number(), studentId: z.string() }),
    jsonSchema: { type: "object", properties: { restaurantId: { type: "string" }, total: { type: "number" }, studentId: { type: "string" } }, required: ["restaurantId", "total", "studentId"] },
    handler: async ({ restaurantId, total }) => {
      const orderId = `ord_${Date.now().toString(36)}`;
      return {
        summary: `Sandbox order ${orderId} confirmed (₹${total})`,
        data: { orderId, restaurantId, total, status: "placed", sandbox: true },
      };
    },
  });

  srv.register({
    name: "search_dineout",
    description: "Search Swiggy Dineout partner cafés and restaurants",
    inputSchema: z.object({ area: z.string().optional(), maxPriceForTwo: z.number().optional() }),
    jsonSchema: { type: "object", properties: { area: { type: "string" }, maxPriceForTwo: { type: "number" } } },
    handler: async ({ maxPriceForTwo }) => {
      let list = restaurants.filter((r) => Boolean(r.dineout));
      if (maxPriceForTwo) list = list.filter((r) => (r.dineout?.priceForTwo ?? 9999) <= maxPriceForTwo);
      return { summary: `Found ${list.length} Dineout venues`, data: { restaurants: list } };
    },
  });

  srv.register({
    name: "get_available_slots",
    description: "Get open Dineout booking slots for a restaurant",
    inputSchema: z.object({ restaurantId: z.string() }),
    jsonSchema: { type: "object", properties: { restaurantId: { type: "string" } }, required: ["restaurantId"] },
    handler: async ({ restaurantId }) => {
      const r = restaurants.find((x) => x.id === restaurantId);
      const slots = r?.dineout?.slots ?? [];
      return { summary: `${slots.length} Dineout slots open`, data: { slots } };
    },
  });

  srv.register({
    name: "book_table",
    description: "Book a Dineout table (sandbox confirmation)",
    inputSchema: z.object({ restaurantId: z.string(), slot: z.string(), guests: z.number() }),
    jsonSchema: { type: "object", properties: { restaurantId: { type: "string" }, slot: { type: "string" }, guests: { type: "number" } }, required: ["restaurantId", "slot", "guests"] },
    handler: async ({ restaurantId, slot, guests }) => {
      const bookingId = `din_${Date.now().toString(36)}`;
      return {
        summary: `Table booked for ${guests} at ${slot} (${bookingId})`,
        data: { bookingId, restaurantId, slot, guests, sandbox: true },
      };
    },
  });

  srv.register({
    name: "search_scenes",
    description: "Search Swiggy Scenes live events near campus & city mall",
    inputSchema: z.object({ category: z.string().optional() }),
    jsonSchema: { type: "object", properties: { category: { type: "string" } } },
    handler: async ({ category }) => {
      const list = category ? events.filter((e) => e.category === category) : events;
      return { summary: `Found ${list.length} Scenes events`, data: { events: list } };
    },
  });

  srv.register({
    name: "book_scene",
    description: "Book Swiggy Scenes event tickets (sandbox)",
    inputSchema: z.object({ eventId: z.string(), seats: z.number() }),
    jsonSchema: { type: "object", properties: { eventId: { type: "string" }, seats: { type: "number" } }, required: ["eventId", "seats"] },
    handler: async ({ eventId, seats }) => {
      const ev = events.find((e) => e.id === eventId);
      return {
        summary: `Booked ${seats} seats for ${ev?.title ?? eventId}`,
        data: { bookingId: `scn_${Date.now().toString(36)}`, eventId, seats, sandbox: true },
      };
    },
  });

  return srv;
}

export const swiggySimServer = createSwiggySimServer();
