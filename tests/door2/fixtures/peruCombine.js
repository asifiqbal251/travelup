// The Peru shape the classic Combine path reports (Lima dropped, Cusco then
// Huaraz built), as a shared fixture for the planner → organizer handoff tests.
// Enough authored days for the stitcher to build a full leg; without
// day_templates generateItinerary returns [] and the leg is dropped.

const dayTemplates = (name) => Array.from({ length: 14 }, (_, i) => ({
  title: `${name} day ${i + 1}`,
  intensity: 'Moderate',
  interests: ['Food'],
  morning: `${name} morning ${i + 1}`,
  afternoon: `${name} afternoon ${i + 1}`,
  evening: `${name} evening ${i + 1}`,
}));

const destination = (id, name, extra = {}) => ({
  id, name, country: 'Peru', region: 'Test Region',
  intro: `${name} intro text.`, min_days: 2, max_days: 14,
  budget_categories: ['mid'], climate_tags: ['Warm'], traveller_types: ['solo'],
  best_for_summary: '', top_experiences: [`${name} experience one`], image_url: '',
  primary_interests: ['Food'], day_templates: dayTemplates(name),
  ...extra,
});

export const LIMA = destination('lima', 'Lima', { gateway_lat: -12.02, gateway_lng: -77.11 });
export const CUSCO = destination('cusco', 'Cusco', { gateway_lat: -13.52, gateway_lng: -71.97 });
export const HUARAZ = destination('huaraz', 'Huaraz', { gateway_lat: -9.53, gateway_lng: -77.53 });

export const PERU_CATALOGUE = [LIMA, CUSCO, HUARAZ];