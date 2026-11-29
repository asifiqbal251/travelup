// Whole itineraries in the shape the AI returns them, so a test states only the thing it is
// about and everything else in the plan stays valid. `days` is the length the request asks
// for, so a test can pass `fixture.days.length` and never disagree with itself.

export const day = (dayNumber, place, title, summary) => ({ dayNumber, place, title, summary });

export function plan(stops, days, beforeYouBook = ['Check opening days.', 'Check whether permits are needed.']) {
  return {
    tripTitle: 'Jordan',
    country: 'Jordan',
    stops,
    days,
    gettingAround: 'Local buses and service taxis.',
    seasonNote: 'Mild days and cold nights in March.',
    beforeYouBook,
  };
}

/** Nine days from Vancouver that return to Amman for a second, listed stay before flying home. */
export const ROUND_TRIP = plan(
  [
    { place: 'Amman', nights: 3 },
    { place: 'Petra', nights: 3 },
    { place: 'Amman', nights: 2 },
  ],
  [
    day(1, 'Amman', 'Arrival', 'Arrive in Amman from Vancouver; the arrival time is not known, so keep the evening free.'),
    day(2, 'Amman', 'Markets', 'Wander the downtown markets of Amman.'),
    day(3, 'Amman', 'Food stalls', 'Eat your way through the food stalls of Amman.'),
    day(4, 'Petra', 'South', 'Drive south to Petra; the day is mostly travel.'),
    day(5, 'Petra', 'The Siq', 'Walk the Siq to the Treasury in Petra.'),
    day(6, 'Petra', 'The Monastery', 'Walk up to the Monastery above Petra.'),
    day(7, 'Amman', 'Back north', 'Drive back north to Amman; the day is mostly travel.'),
    day(8, 'Amman', 'Citadel', 'Walk the Citadel and the Roman Theater in Amman.'),
    day(9, 'Amman', 'Home', 'Leave Amman for the airport.'),
  ],
);

/** Seven days whose last day leaves from Amman without sleeping there again. */
export const ZERO_NIGHT_RETURN = plan(
  [
    { place: 'Amman', nights: 3 },
    { place: 'Petra', nights: 3 },
    { place: 'Amman', nights: 0 },
  ],
  [
    day(1, 'Amman', 'Arrival', 'Arrive in Amman from Vancouver; the arrival time is not known, so keep the evening free.'),
    day(2, 'Amman', 'Markets', 'Wander the downtown markets of Amman.'),
    day(3, 'Amman', 'Food stalls', 'Eat your way through the food stalls of Amman.'),
    day(4, 'Petra', 'South', 'Drive south to Petra; the day is mostly travel.'),
    day(5, 'Petra', 'The Siq', 'Walk the Siq to the Treasury in Petra.'),
    day(6, 'Petra', 'The Monastery', 'Walk up to the Monastery above Petra.'),
    day(7, 'Amman', 'Home', 'Fly home from Amman.'),
  ],
);

/** Seven days that start in Petra and finish in Aqaba, with no return leg at all. */
export const OPEN_JAW = plan(
  [
    { place: 'Petra', nights: 3 },
    { place: 'Aqaba', nights: 3 },
  ],
  [
    day(1, 'Petra', 'Arrival', 'Arrive in Petra and settle in.'),
    day(2, 'Petra', 'The Siq', 'Walk the Siq to the Treasury in Petra.'),
    day(3, 'Petra', 'The Monastery', 'Walk up to the Monastery above Petra.'),
    day(4, 'Aqaba', 'South', 'Drive to Aqaba; the day is mostly travel.'),
    day(5, 'Aqaba', 'The reef', 'Snorkel the reef off Aqaba.'),
    day(6, 'Aqaba', 'The beach', 'A day on the beach in Aqaba.'),
    day(7, 'Aqaba', 'Home', 'Leave from Aqaba for the airport.'),
  ],
);

/** Nine days that visit Petra, leave it, and come back to it as a listed second stay. */
export const DOUBLE_RETURN = plan(
  [
    { place: 'Amman', nights: 2 },
    { place: 'Petra', nights: 2 },
    { place: 'Aqaba', nights: 2 },
    { place: 'Petra', nights: 2 },
  ],
  [
    day(1, 'Amman', 'Arrival', 'Arrive in Amman from Vancouver; the arrival time is not known, so keep the evening free.'),
    day(2, 'Amman', 'Markets', 'Wander the downtown markets of Amman.'),
    day(3, 'Petra', 'South', 'Drive south to Petra; the day is mostly travel.'),
    day(4, 'Petra', 'The Siq', 'Walk the Siq to the Treasury in Petra.'),
    day(5, 'Aqaba', 'Further south', 'Drive on to Aqaba; the day is mostly travel.'),
    day(6, 'Aqaba', 'The reef', 'Snorkel the reef off Aqaba.'),
    day(7, 'Petra', 'Back to Petra', 'Drive back north to Petra; the day is mostly travel.'),
    day(8, 'Petra', 'The Monastery', 'Walk up to the Monastery above Petra.'),
    day(9, 'Petra', 'Home', 'Leave Petra for the airport.'),
  ],
);

/** Two stops whose names contain one another: the later visit is a stop of its own. */
export const NEAR_NAMES = plan(
  [
    { place: 'San Juan del Sur', nights: 2 },
    { place: 'San Juan', nights: 2 },
  ],
  [
    day(1, 'San Juan del Sur', 'Arrival', 'Arrive in San Juan del Sur and settle in.'),
    day(2, 'San Juan del Sur', 'The bay', 'Walk the bay at San Juan del Sur.'),
    day(3, 'San Juan', 'Inland', 'Drive inland to San Juan; the day is mostly travel.'),
    day(4, 'San Juan', 'The old town', 'Walk the old town of San Juan.'),
    day(5, 'San Juan', 'Home', 'Leave San Juan for the airport.'),
  ],
);

/** Nine days that return to Amman on the last day without ever listing a second stay. */
export const UNLISTED_RETURN = plan(
  [
    { place: 'Amman', nights: 4 },
    { place: 'Petra', nights: 4 },
  ],
  [
    day(1, 'Amman', 'Arrival', 'Arrive in Amman from Vancouver; the arrival time is not known, so keep the evening free.'),
    day(2, 'Amman', 'Markets', 'Wander the downtown markets of Amman.'),
    day(3, 'Amman', 'Food stalls', 'Eat your way through the food stalls of Amman.'),
    day(4, 'Amman', 'Citadel', 'Walk the Citadel and the Roman Theater in Amman.'),
    day(5, 'Petra', 'South', 'Drive south to Petra; the day is mostly travel.'),
    day(6, 'Petra', 'The Siq', 'Walk the Siq to the Treasury in Petra.'),
    day(7, 'Petra', 'The Monastery', 'Walk up to the Monastery above Petra.'),
    day(8, 'Petra', 'Rest', 'A slow day in Wadi Musa beside Petra.'),
    day(9, 'Amman', 'Home', 'Return to Amman for the flight home.'),
  ],
);

/** Nine days that jump over a two-night stay in Petra on the way to Aqaba. */
export const SKIPPED_VISIT = plan(
  [
    { place: 'Amman', nights: 2 },
    { place: 'Petra', nights: 2 },
    { place: 'Aqaba', nights: 4 },
  ],
  [
    day(1, 'Amman', 'Arrival', 'Arrive in Amman from Vancouver; the arrival time is not known, so keep the evening free.'),
    day(2, 'Amman', 'Markets', 'Wander the downtown markets of Amman.'),
    day(3, 'Aqaba', 'South', 'Drive south to Aqaba; the day is mostly travel.'),
    day(4, 'Aqaba', 'The reef', 'Snorkel the reef off Aqaba.'),
    day(5, 'Aqaba', 'The beach', 'A day on the beach in Aqaba.'),
    day(6, 'Aqaba', 'The fort', 'Walk the fort in Aqaba.'),
    day(7, 'Aqaba', 'Diving', 'A second day on the water in Aqaba.'),
    day(8, 'Aqaba', 'Market', 'Wander the market in Aqaba.'),
    day(9, 'Aqaba', 'Home', 'Leave from Aqaba for the airport.'),
  ],
);

/** Nine days that run backwards: Amman, Petra, Aqaba, then Petra again with no stay listed. */
export const BACKTRACK = plan(
  [
    { place: 'Amman', nights: 2 },
    { place: 'Petra', nights: 3 },
    { place: 'Aqaba', nights: 3 },
  ],
  [
    day(1, 'Amman', 'Arrival', 'Arrive in Amman from Vancouver; the arrival time is not known, so keep the evening free.'),
    day(2, 'Amman', 'Markets', 'Wander the downtown markets of Amman.'),
    day(3, 'Petra', 'South', 'Drive south to Petra; the day is mostly travel.'),
    day(4, 'Petra', 'The Siq', 'Walk the Siq to the Treasury in Petra.'),
    day(5, 'Petra', 'The Monastery', 'Walk up to the Monastery above Petra.'),
    day(6, 'Aqaba', 'Further south', 'Drive on to Aqaba; the day is mostly travel.'),
    day(7, 'Aqaba', 'The reef', 'Snorkel the reef off Aqaba.'),
    day(8, 'Aqaba', 'The beach', 'A day on the beach in Aqaba.'),
    day(9, 'Petra', 'Back north', 'Return to Petra for the flight home.'),
  ],
);