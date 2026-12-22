import { DropZoneId } from "@/config/campus";

export type Diet = "veg" | "egg" | "non-veg" | "jain";
export type SpiceLevel = "mild" | "medium" | "spicy";
export type MessRating = "love" | "ok" | "skip";
export type MealSlot = "breakfast" | "lunch" | "snacks" | "dinner";
export type PoolMode = "shared_bag" | "ride_along";
export type SplitMode = "equal" | "itemized" | "custom";
export type HungerLevel = "normal" | "hungry" | "very_hungry";

export interface TasteDNA {
  diet: Diet;
  spice: SpiceLevel;
  cuisines: string[];
  budgetPerMeal: [number, number];
  proteinFocus: boolean;
  allergens: string[];
}

export interface VibeDNA {
  interests: string[];
  foodVibe:
    | "cafe_hopper"
    | "street_food"
    | "budget_feaster"
    | "late_night_snacker"
    | "high_protein";
  socialEnergy: 1 | 2 | 3 | 4 | 5;
  budgetBand: [number, number];
  availability: string[];
  groupSizePref: 4 | 5 | 6;
  womenOnly: boolean;
  personaLabel?: string;
}

export interface PastOrderRecord {
  id: string;
  restaurantId: string;
  restaurantName: string;
  itemIds: string[];
  itemNames: string[];
  total: number;
  hourOfDay: number;
  daysAgo: number;
  rating?: number;
}

export interface Student {
  id: string;
  name: string;
  firstName: string;
  dept: string;
  year: number;
  hostelId: string;
  dropZone: DropZoneId;
  gender: "M" | "F";
  avatarColor: string;
  initials: string;
  isNamedPersona: boolean;
  friends: string[];
  tasteDNA: TasteDNA;
  vibeDNA: VibeDNA;
  messRatings: Record<string, MessRating>; // normalized dish -> rating
  orderHistory: PastOrderRecord[];
  poolOptIn: boolean;
  openToSharedBag: boolean;
  pingsToday: number;
  lastOrderMinutesAgo: number;
  liveIntentRestaurantId?: string;
  liveIntentCuisine?: string;
  appOpenNow: boolean;
  histSkipRate: number;
  upiVpa: string;
  phone?: string;
  collegeEmail?: string;
  tagline?: string;
}

export interface Coupon {
  id: string;
  code: string;
  minOrder: number;
  discount: number;
  description: string;
}

export interface DineoutInfo {
  slots: string[];
  priceForTwo: number;
  discountPct: number;
  area: "campus_ring" | "city_mall";
  vibeTags: string[];
}

export interface Restaurant {
  id: string;
  name: string;
  cuisines: string[];
  rating: number;
  ratingCount: number;
  distanceKm: number;
  prepMin: number;
  deliveryFee: number;
  minOrder: number;
  openHour: number;
  closeHour: number; // may be 26 for 2:00 AM next day
  coupons: Coupon[];
  lat: number;
  lng: number;
  cluster: string; // e.g., "gate_food_street", "melrose_hub", "city_mall"
  reliability: number; // 0..1
  area: "campus" | "city_mall";
  badDeliveryFlag?: boolean;
  artworkKey: string;
  dineout?: DineoutInfo;
}

export interface MenuItem {
  id: string;
  restaurantId: string;
  name: string;
  category: string;
  price: number;
  veg: boolean;
  egg: boolean;
  serves: number;
  spice: SpiceLevel;
  tags: string[];
  rating: number;
  description: string;
  artworkKey: string;
}

export interface PoolParticipant {
  studentId: string;
  displayName: string;
  isFriend: boolean;
  isAnchor: boolean;
  isBot: boolean;
  mode: PoolMode;
  restaurantId: string;
  itemIds: string[];
  itemNames: string[];
  subtotal: number;
  deliveryFeePaid: number;
  couponShare: number;
  coinsEarned: number;
  whyJoined?: string[];
  joinedAt: string;
}

export interface DeliveryPool {
  id: string;
  anchorId: string;
  restaurantId: string;
  restaurantName: string;
  dropZone: DropZoneId;
  opensAt: string;
  closesAt: string;
  windowMinutes: number;
  status: "open" | "closed";
  participants: PoolParticipant[];
  isMessEscape?: boolean;
  tribeName?: string;
  settlement?: {
    n: number;
    mode: PoolMode | "mixed";
    riderCost: number;
    surplus: number;
    swiggyNetDelta: number;
    formulaSummary: string;
  };
}

export interface MessDayMenu {
  date: string; // YYYY-MM-DD
  label: string;
  meals: Record<MealSlot, string[]>;
}

export interface MessMenu {
  id: string;
  hostel: string;
  monthLabel: string;
  source: "sample" | "csv" | "paste" | "ocr";
  days: MessDayMenu[];
}

export interface TasteTribe {
  id: string;
  name: string;
  memberIds: string[];
  topSkips: string[];
  topLoves: string[];
  topRestaurants: string[];
}

export interface EnvelopeItem {
  item: MenuItem;
  restaurantName: string;
  qty: number;
}

export interface Envelope {
  id: string;
  theme: "Crowd-Pleaser" | "Max Food per ₹" | "Top-Rated" | "Wildcard";
  tagline: string;
  restaurantId: string;
  restaurantName: string;
  items: EnvelopeItem[];
  subtotal: number;
  deliveryFee: number;
  platformFee: number;
  tax: number;
  discount: number;
  total: number;
  portions: number;
  vegCount: number;
  nonVegCount: number;
  avgRating: number;
  votes: string[]; // studentIds
  why: string[];
}

export interface ShuttleSchedule {
  outbound: string[]; // HH:mm
  return: string[]; // HH:mm
  travelMin: number;
  bufferMin: number;
}

export interface SceneEvent {
  id: string;
  title: string;
  category: "stand-up" | "open-mic" | "gig" | "workshop";
  venue: string;
  area: "city_mall" | "campus_ring";
  startTime: string; // HH:mm
  durationMin: number;
  pricePerHead: number;
  rating: number;
  seatsLeft: number;
}

export interface MovieShowtime {
  id: string;
  title: string;
  genre: string;
  cinema: string;
  language: string;
  startTime: string; // HH:mm
  durationMin: number;
  pricePerHead: number;
  rating: number;
  externalUrl: string;
}

export interface OutingTimelineStep {
  type: "shuttle_out" | "dineout" | "scenes" | "movie" | "dessert" | "shuttle_return";
  title: string;
  subtitle: string;
  start: string; // HH:mm
  end: string; // HH:mm
  costPerHead: number;
  refId?: string;
  externalUrl?: string;
}

export interface OutingPlan {
  id: string;
  title: string;
  theme: string;
  outboundShuttle: string;
  returnShuttle: string;
  leaveNowAt: string; // HH:mm
  timeline: OutingTimelineStep[];
  perHeadCost: number;
  slackMin: number;
  rating: number;
  votes: string[];
  why: string[];
}

export interface SplitParticipant {
  studentId: string;
  name: string;
  upiVpa: string;
  itemTotal: number;
  customSharePct?: number;
  amountOwed: number;
  isPayer: boolean;
  paid: boolean;
}

export interface SplitTransfer {
  fromId: string;
  fromName: string;
  toId: string;
  toName: string;
  toVpa: string;
  amount: number;
  note: string;
  upiUrl: string;
  settled: boolean;
}

export interface SplitLedger {
  id: string;
  title: string;
  total: number;
  mode: SplitMode;
  payerId: string;
  budgetCap?: number;
  participants: SplitParticipant[];
  transfers: SplitTransfer[];
  createdAt: string;
}

export interface CoinTx {
  id: string;
  studentId: string;
  amount: number; // + earn, - redeem
  reason: string;
  formula: string;
  refType: "pool_mode_a" | "pool_mode_b" | "nudge_conversion" | "order_redeem" | "bonus";
  refId?: string;
  ts: string;
}

export interface Club {
  id: string;
  name: string;
  category: "tech" | "non-tech";
  tagline: string;
  membersCount: number;
  accentColor: string;
  upcomingEvent?: {
    id: string;
    title: string;
    date: string;
    headcount: number;
    budget: number;
    cuisinePref: string;
    checkedInIds: string[];
  };
}

export interface SponsorMatch {
  sponsorId: string;
  name: string;
  type: "restaurant" | "brand";
  matchScore: number;
  subsidyPct: number;
  maxCapInr: number;
  expectedCheckIns: number;
  why: string[];
}

export interface WallPost {
  id: string;
  authorId: string;
  authorName: string;
  authorDept: string;
  type: "post" | "poll" | "reorder_card";
  content: string;
  photoDataUrl?: string;
  pollOptions?: { id: string; label: string; votes: string[] }[];
  likes: string[];
  comments: { id: string; authorName: string; text: string; ts: string }[];
  reorderMeta?: {
    restaurantId: string;
    restaurantName: string;
    itemId: string;
    itemName: string;
    price: number;
    rating: number;
    raterId: string;
    orderCountCampus: number;
    conversions: string[]; // studentIds converted
  };
  flagged?: boolean;
  ts: string;
}

export interface VibeGroup {
  id: string;
  name: string;
  personaTheme: string;
  memberIds: string[];
  sharedInterests: string[];
  avgSimilarity: number;
  womenOnly: boolean;
  suggestedRestaurantId?: string;
  suggestedRestaurantName?: string;
  suggestedSlot?: string;
  booked?: boolean;
}

export interface AppNotification {
  id: string;
  studentId: string;
  kind: "pool_ping" | "mess_alert" | "shuttle_alert" | "nudge" | "coins" | "system";
  channel: "in-app-banner" | "push";
  title: string;
  body: string;
  whyChips: string[];
  ctaLabel?: string;
  ctaHref?: string;
  poolId?: string;
  ts: string;
  read: boolean;
}

export interface ActiveOrder {
  id: string;
  studentId: string;
  restaurantId: string;
  restaurantName: string;
  items: { itemId: string; name: string; qty: number; price: number }[];
  subtotal: number;
  deliveryFee: number;
  platformFee: number;
  tax: number;
  discount: number;
  coinsUsed: number;
  total: number;
  poolId?: string;
  poolMode?: PoolMode;
  status: "placed" | "preparing" | "picked_up" | "at_gate" | "delivered";
  etaMin: number;
  placedAt: string;
  rating?: number;
}

export interface TraceEvent {
  id: string;
  server: "swiggy-sim" | "swiggy-live" | "campus-mcp";
  tool: string;
  args: Record<string, unknown>;
  ms: number;
  ok: boolean;
  summary: string;
  transport: "inprocess" | "http";
  ts: string;
}

export interface CityRun {
  id: string;
  restaurantId: string;
  restaurantName: string;
  area: string;
  dealText: string;
  discountPct: number;
  targetCount: number;
  committedIds: string[];
  dayLabel: string;
}
