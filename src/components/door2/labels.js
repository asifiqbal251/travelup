// The traveller-facing labels for places and travel modes, shared by the planner
// page and the day panels it renders.
import { PILOT_PLACES } from "@/lib/door2/pilotData";

const MODE_LABELS = {
  flight_international: "flight",
  flight_domestic: "flight",
  train: "train",
  road_private_transfer: "transfer",
  coach_scheduled: "coach",
  local_shuttle: "shuttle",
  ferry: "ferry",
};

export function placeName(id) {
  return PILOT_PLACES[id]?.name ?? id ?? "—";
}

export function nightsLabel(n) {
  return `${n} night${n === 1 ? "" : "s"}`;
}

export function modeLabel(mode) {
  return MODE_LABELS[mode] ?? String(mode ?? "").replace(/_/g, " ");
}