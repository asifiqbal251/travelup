// Two single-country catalogue records for the handoff contract tests: one whose
// country the reviewed map resolves (Kenya -> KE) and one whose country it cannot
// ("Atlantis"), so the exporter's decline path runs on the real page rather than
// only in the serializer. Shapes mirror the Peru fixture: without day_templates
// generateItinerary returns [] and the trip cannot be built at all.

const dayTemplates = (name) => Array.from({ length: 14 }, (_, i) => ({
  title: `${name} day ${i + 1}`,
  intensity: 'Moderate',
  interests: ['Nature'],
  morning: `${name} morning ${i + 1}`,
  afternoon: `${name} afternoon ${i + 1}`,
  evening: `${name} evening ${i + 1}`,
}));

const destination = (id, name, country) => ({
  id, name, country, region: 'Test Region',
  intro: `${name} intro text.`, min_days: 2, max_days: 14,
  budget_categories: ['mid'], climate_tags: ['Warm'], traveller_types: ['solo'],
  best_for_summary: '', top_experiences: [`${name} experience one`], image_url: '',
  primary_interests: ['Nature'], day_templates: dayTemplates(name),
  gateway_lat: 0, gateway_lng: 0,
});

/** A reviewed country: the map resolves Kenya to KE. */
export const KENYA = destination('kenya-nairobi', 'Nairobi', 'Kenya');

/** A country the reviewed map does not know, so no code can be exported. */
export const UNMAPPED = destination('atlantis', 'Atlantis', 'Atlantis');