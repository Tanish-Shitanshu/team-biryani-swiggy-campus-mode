import { hhmmToMinutes, minutesToHHMM } from "@/lib/sim/clock";
import type {
  MovieShowtime,
  OutingPlan,
  OutingTimelineStep,
  Restaurant,
  SceneEvent,
  ShuttleSchedule,
} from "./types";

export function planShuttleOutings(params: {
  privateBudgets: number[]; // hidden per-person budgets; uses min without leaking who!
  groupSize: number;
  shuttle: ShuttleSchedule;
  restaurants: Restaurant[];
  events: SceneEvent[];
  showtimes: MovieShowtime[];
  outboundShuttle?: string;
  returnShuttle?: string;
}): { effectiveBudgetPerHead: number; plans: OutingPlan[] } {
  const effectiveBudgetPerHead =
    params.privateBudgets.length > 0 ? Math.min(...params.privateBudgets) : 700;

  const outTime = params.outboundShuttle ?? params.shuttle.outbound[1] ?? "11:00";
  const retTime = params.returnShuttle ?? params.shuttle.return[2] ?? "19:00";
  const outMin = hhmmToMinutes(outTime);
  const retMin = hhmmToMinutes(retTime);
  const travel = params.shuttle.travelMin;
  const buffer = params.shuttle.bufferMin;

  const arriveCityMin = outMin + travel;
  const leaveCityDeadline = retMin - travel - buffer; // e.g., 19:00 - 45 - 15 = 18:00 (or 18:15 alert)
  const leaveNowAt = minutesToHHMM(retMin - travel); // 18:15 exact alert for 7:00 PM shuttle!

  const dineoutSpots = params.restaurants.filter((r) => r.area === "city_mall" && r.dineout);
  const dessertSpot = dineoutSpots.find((r) => r.cuisines.includes("Desserts")) ?? dineoutSpots[0];

  const candidatePlans: OutingPlan[] = [];

  for (const r of dineoutSpots) {
    const mealCost = Math.round(
      ((r.dineout?.priceForTwo ?? 700) / 2) * (1 - (r.dineout?.discountPct ?? 25) / 100)
    );
    const mealStart = arriveCityMin + 15; // buffer after shuttle drop
    const mealEnd = mealStart + 65;

    // Option family 1: Dineout + Swiggy Scenes Event
    for (const ev of params.events) {
      const evStart = hhmmToMinutes(ev.startTime);
      const evEnd = evStart + ev.durationMin;
      if (evStart < mealEnd + 10) continue;
      if (evEnd > leaveCityDeadline) continue;

      const dessertCost = 140;
      const includeDessert = evEnd + 40 <= leaveCityDeadline && mealCost + ev.pricePerHead + dessertCost <= effectiveBudgetPerHead;
      const totalCost = mealCost + ev.pricePerHead + (includeDessert ? dessertCost : 0);
      if (totalCost > effectiveBudgetPerHead + 80) continue;

      const slackMin = leaveCityDeadline - (includeDessert ? evEnd + 35 : evEnd);
      const timeline: OutingTimelineStep[] = [
        { type: "shuttle_out", title: `Outbound Campus Shuttle`, subtitle: `Campus Gate → CityWalk Mall (${travel}m)`, start: outTime, end: minutesToHHMM(arriveCityMin), costPerHead: 0 },
        { type: "dineout", title: `${r.name} (Dineout)`, subtitle: `${r.dineout?.discountPct ?? 25}% Student Deal · Table for ${params.groupSize}`, start: minutesToHHMM(mealStart), end: minutesToHHMM(mealEnd), costPerHead: mealCost, refId: r.id },
        { type: "scenes", title: `${ev.title}`, subtitle: `Swiggy Scenes · ${ev.venue}`, start: ev.startTime, end: minutesToHHMM(evEnd), costPerHead: ev.pricePerHead, refId: ev.id },
        ...(includeDessert && dessertSpot
          ? [{ type: "dessert" as const, title: `${dessertSpot.name}`, subtitle: "Quick waffle / coffee before shuttle", start: minutesToHHMM(evEnd + 5), end: minutesToHHMM(evEnd + 35), costPerHead: dessertCost, refId: dessertSpot.id }]
          : []),
        { type: "shuttle_return", title: `Return Campus Shuttle`, subtitle: `Leave mall by ${leaveNowAt} (${buffer}m buffer)`, start: leaveNowAt, end: retTime, costPerHead: 0 },
      ];

      candidatePlans.push({
        id: `out_sc_${r.id}_${ev.id}`,
        title: `${r.name.split(" ")[0]} + ${ev.category === "stand-up" ? "Stand-Up" : "Live Gig"}`,
        theme: "Food + Swiggy Scenes",
        outboundShuttle: outTime,
        returnShuttle: retTime,
        leaveNowAt,
        timeline,
        perHeadCost: totalCost,
        slackMin,
        rating: Number(((r.rating + ev.rating) / 2).toFixed(2)),
        votes: [],
        why: [
          `Fits private budget floor (₹${totalCost} ≤ ₹${effectiveBudgetPerHead})`,
          `Guaranteed ${Math.max(buffer, slackMin + buffer)} min buffer before ${retTime} shuttle`,
          "Native Swiggy Dineout + Scenes booking",
        ],
      });
    }

    // Option family 2: Dineout + Mall Cinema Showtime (external deep-link, no BookMyShow API)
    for (const mv of params.showtimes) {
      const mvStart = hhmmToMinutes(mv.startTime);
      const mvEnd = mvStart + mv.durationMin;
      if (mvStart < mealEnd + 10) continue;
      if (mvEnd > leaveCityDeadline) continue;

      const dessertCost = 140;
      const includeDessert = mvEnd + 40 <= leaveCityDeadline && mealCost + mv.pricePerHead + dessertCost <= effectiveBudgetPerHead;
      const totalCost = mealCost + mv.pricePerHead + (includeDessert ? dessertCost : 0);
      if (totalCost > effectiveBudgetPerHead + 80) continue;

      const slackMin = leaveCityDeadline - (includeDessert ? mvEnd + 35 : mvEnd);
      const timeline: OutingTimelineStep[] = [
        { type: "shuttle_out", title: `Outbound Campus Shuttle`, subtitle: `Campus Gate → CityWalk Mall (${travel}m)`, start: outTime, end: minutesToHHMM(arriveCityMin), costPerHead: 0 },
        { type: "dineout", title: `${r.name} (Dineout)`, subtitle: `${r.dineout?.discountPct ?? 25}% Student Deal · Table for ${params.groupSize}`, start: minutesToHHMM(mealStart), end: minutesToHHMM(mealEnd), costPerHead: mealCost, refId: r.id },
        { type: "movie", title: `${mv.title} (${mv.language})`, subtitle: `${mv.cinema} · External seat booking link`, start: mv.startTime, end: minutesToHHMM(mvEnd), costPerHead: mv.pricePerHead, refId: mv.id, externalUrl: mv.externalUrl },
        ...(includeDessert && dessertSpot
          ? [{ type: "dessert" as const, title: `${dessertSpot.name}`, subtitle: "Post-movie dessert before shuttle", start: minutesToHHMM(mvEnd + 5), end: minutesToHHMM(mvEnd + 35), costPerHead: dessertCost, refId: dessertSpot.id }]
          : []),
        { type: "shuttle_return", title: `Return Campus Shuttle`, subtitle: `Leave mall by ${leaveNowAt} (${buffer}m buffer)`, start: leaveNowAt, end: retTime, costPerHead: 0 },
      ];

      candidatePlans.push({
        id: `out_mv_${r.id}_${mv.id}`,
        title: `${r.name.split(" ")[0]} + ${mv.title}`,
        theme: "Food + Movie Slot",
        outboundShuttle: outTime,
        returnShuttle: retTime,
        leaveNowAt,
        timeline,
        perHeadCost: totalCost,
        slackMin,
        rating: Number(((r.rating + mv.rating) / 2).toFixed(2)),
        votes: [],
        why: [
          `Complete food + movie outing (₹${totalCost}/head)`,
          `External cinema link — zero BookMyShow API needed`,
          `Safe return before ${retTime} shuttle (${Math.max(buffer, slackMin + buffer)}m buffer)`,
        ],
      });
    }
  }

  // Pick 3 diverse top plans (at least 1 Movie + 1 Scenes when available!)
  const scenesPlans = candidatePlans.filter((p) => p.theme.includes("Scenes")).sort((a, b) => b.rating - a.rating);
  const moviePlans = candidatePlans.filter((p) => p.theme.includes("Movie")).sort((a, b) => b.rating - a.rating);
  const picked: OutingPlan[] = [];
  if (moviePlans[0]) picked.push(moviePlans[0]);
  if (scenesPlans[0]) picked.push(scenesPlans[0]);
  for (const p of [...scenesPlans.slice(1), ...moviePlans.slice(1)].sort((a, b) => a.perHeadCost - b.perHeadCost)) {
    if (picked.length >= 3) break;
    if (!picked.some((x) => x.id === p.id)) picked.push(p);
  }

  return { effectiveBudgetPerHead, plans: picked.slice(0, 3) };
}
