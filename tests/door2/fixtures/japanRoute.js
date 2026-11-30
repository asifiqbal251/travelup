// Small representative stand-in for the live "Tokyo & Kyoto, Japan" catalogue
// record. It carries the nine reviewed route titles with shortened versions of
// their authored slot text, plus the two catalogue days the route deliberately
// never selects — including the Himeji & Kobe day whose evening reads "Return to
// Osaka", the text the 7-day repro used to show without Osaka ever existing.
//
// Titles, interests and intensities match the live record so the generator and
// the route module behave here exactly as they do there. The text is shortened
// to keep the fixture readable; no assertion depends on the full catalogue copy.

export const JAPAN_ID = '6a7ced35c41497521b54e0bc';

const template = (title, morning, afternoon, evening, extra = {}) => ({
  title,
  intensity: 'Moderate',
  flexible: false,
  interests: ['History and culture', 'Cities', 'Food'],
  morning,
  afternoon,
  evening,
  food_note: 'A local speciality worth trying.',
  ...extra,
});

export const JAPAN_TEMPLATES = [
  template('Tokyo arrival & Shinjuku', 'Stroll Shinjuku Gyoen garden.', 'Explore Shibuya crossing.', 'Dinner in Omoide Yokocho.', {
    interests: ['Cities', 'Food', 'Photography'],
  }),
  template('Asakusa & the old city', 'Visit Senso-ji temple and Nakamise market.', 'Cruise the Sumida river.', 'Izakaya hopping in Ueno.'),
  template('Meiji Shrine, Harajuku & Shibuya', 'Quiet morning at Meiji Shrine forest.', 'Cat Street and Omotesando.', 'Shibuya skyline view.'),
  template('Day trip to Nikko', "Train north to Nikko's Toshogu shrine.", 'Kegon Falls and Lake Chuzenji.', 'Return to Tokyo for a relaxed dinner.', {
    intensity: 'High',
    interests: ['History and culture', 'Nature', 'Photography'],
  }),
  template('Hakone & Mt Fuji views', 'Transfer to Hakone; hot spring lunch.', 'Lake Ashi cruise and Mt Fuji views.', 'Stay in a ryokan with kaiseki dinner.', {
    intensity: 'Light',
    interests: ['Nature', 'Relaxation', 'Photography'],
  }),
  template('Bullet train to Kyoto & Gion', 'Shinkansen to Kyoto, check in.', 'Wander Gion and Kiyomizu-dera.', 'Traditional kaiseki dinner.', {
    intensity: 'Light',
    interests: ['History and culture', 'Food', 'Nature'],
  }),
  template('Arashiyama bamboo & temples', 'Bamboo grove and Togetsukyo bridge.', 'Golden Pavilion and zen gardens.', 'Relaxed tea house evening.', {
    interests: ['Nature', 'History and culture', 'Photography'],
  }),
  template('Fushimi Inari & Nara', 'Dawn walk through the torii gates.', 'Train to Nara for the deer and great Buddha.', 'Return to Kyoto for dinner.', {
    intensity: 'High',
    interests: ['History and culture', 'Nature', 'Wildlife'],
  }),
  template('Kyoto to Osaka', 'Short train to Osaka; explore the castle.', 'Umeda skyline and shopping districts.', 'Dotonbori street food crawl.', {
    interests: ['Cities', 'Food'],
  }),
  template('Himeji & Kobe day trip', 'Morning train to Himeji Castle.', 'Kobe waterfront and Chinatown.', 'Return to Osaka for a relaxed evening.'),
  template('Hiroshima & Miyajima', 'Train west to Hiroshima.', 'Miyajima island and its shrine.', 'Evening back in the city.', {
    interests: ['History and culture', 'Nature'],
  }),
  template('Return to Tokyo & departure', 'Last Tokyo morning.', 'Head for the airport.', 'Fly home.', {
    intensity: 'Light',
    flexible: true,
    interests: ['Cities', 'Relaxation', 'Food'],
  }),
];

export function japanDestination(overrides = {}) {
  return {
    id: JAPAN_ID,
    name: 'Tokyo & Kyoto, Japan',
    country: 'Japan',
    region: 'East Asia',
    gateway_lat: 35.68,
    gateway_lng: 139.77,
    internal_access_penalty: 2.5,
    connection_hours: 3,
    travel_mode: 'International flight + local rail/ground transportation',
    // The live record's own transport copy, verbatim. It is written for the
    // whole two-city record, which is why a Tokyo-only plan must not show it.
    airport_transfer_note: 'Use the Narita Express or Keisei Skyliner for fast rail access to Tokyo.',
    local_transport_note: 'Extensive subway and bus networks cover both cities; use IC cards for convenience.',
    intercity_note: 'The Shinkansen bullet train is the fastest way to travel between Tokyo and Kyoto.',
    min_days: 7,
    max_days: 14,
    primary_interests: ['Cities', 'History and culture', 'Food'],
    intro: 'Tokyo and Kyoto, in one trip.',
    best_for_summary: 'Cities, history and food',
    top_experiences: ['Temple districts', 'Mountain views', 'Street food'],
    day_templates: JAPAN_TEMPLATES,
    ...overrides,
  };
}

// The same name, a different record: the route must never leak onto it.
export function sameNameOtherRecord(overrides = {}) {
  return japanDestination({ id: 'not-the-japan-record', ...overrides });
}