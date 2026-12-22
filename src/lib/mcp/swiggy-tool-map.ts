/**
 * Maps internal Swiggy MCP adapter names to published Swiggy Builders Club endpoints.
 * Live endpoints enforce OAuth 2.1 + PKCE (read-only discovery enabled when SWIGGY_MCP_MODE=live).
 */
export const SWIGGY_LIVE_ENDPOINTS = {
  food: "https://mcp.swiggy.com/food",
  dineout: "https://mcp.swiggy.com/dineout",
  scenes: "https://mcp.swiggy.com/scenes",
  instamart: "https://mcp.swiggy.com/im", // Coins redemption reference only
} as const;

export const SWIGGY_TOOL_MAP = {
  search_restaurants: { domain: "food", liveName: "search_restaurants" },
  get_restaurant_details: { domain: "food", liveName: "get_restaurant_details" },
  search_menu: { domain: "food", liveName: "search_menu" },
  get_addresses: { domain: "food", liveName: "get_addresses" },
  get_food_cart: { domain: "food", liveName: "get_food_cart" },
  update_food_cart: { domain: "food", liveName: "update_food_cart" },
  fetch_food_coupons: { domain: "food", liveName: "fetch_food_coupons" },
  apply_food_coupon: { domain: "food", liveName: "apply_food_coupon" },
  get_payment_options: { domain: "food", liveName: "get_payment_options" },
  place_food_order: { domain: "food", liveName: "place_food_order" },
  search_dineout: { domain: "dineout", liveName: "search_restaurants" },
  get_available_slots: { domain: "dineout", liveName: "get_available_slots" },
  book_table: { domain: "dineout", liveName: "book_table" },
  search_scenes: { domain: "scenes", liveName: "search_events" },
  book_scene: { domain: "scenes", liveName: "book_tickets" },
} as const;
