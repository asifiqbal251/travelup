// Presentation-only copy adjustment for generated journey estimates.
//
// A single-destination trip starts and ends at the same place, so "about N
// hours each way" is a fair description of it. A stitched Combine trip can
// start from one stop and end at another, so its outward and homeward journeys
// are different routes; the generated sentence then asserts that the return
// takes the same time as the outward leg, which is untrue.
//
// This narrows the claim to the direction the card is about. It adds no
// endpoint, no mode and no number of its own — it only drops the "each way"
// symmetry claim, leaving the estimate that was actually computed.

export function oneDirectionJourney(text) {
  if (typeof text !== "string") return text;
  return text.replace(/\s*each way\.?$/i, ".");
}