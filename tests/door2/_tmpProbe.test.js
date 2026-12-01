import { classicHarness, loadClassicPlannerModule, teardown } from './helpers/domHarness.js';

const dayTemplates = (name) => Array.from({ length: 14 }, (_, i) => ({
  title: `${name} day ${i + 1}`, intensity: 'Moderate', interests: ['Food'],
  morning: `${name} morning ${i + 1}`, afternoon: `${name} afternoon ${i + 1}`, evening: `${name} evening ${i + 1}`,
}));
const destination = (id, name, extra = {}) => ({
  id, name, country: 'Peru', region: 'South America', intro: `${name} intro.`, min_days: 2, max_days: 14,
  budget_categories: ['Moderate'], climate_tags: ['Mild'], traveller_types: ['Solo'], best_for_summary: '',
  top_experiences: [], image_url: '', primary_interests: ['Food'], day_templates: dayTemplates(name),
  gateway_lat: -13.52, gateway_lng: -71.97, ...extra,
});
const LIMA = destination('lima', 'Lima', { day_templates: [] });
const CUSCO = destination('cusco', 'Cusco');
const HUARAZ = destination('huaraz', 'Huaraz');
const PREFS = { residenceCountry: '', departureCity: '', citizenship: '', travelMonth: '4', travelDays: 14,
  travellerType: 'Solo', budget: 'Moderate', interests: ['Food'], climate: [], pace: 'Balanced',
  activity: 'Moderate', dietary: 'None', dietaryOther: '', visitedCountries: [], excludedDestinations: [] };

classicHarness({});
const M = await loadClassicPlannerModule();
const r = M.generateMultiDestItinerary([
  { destination: LIMA, days: 4 }, { destination: CUSCO, days: 7 }, { destination: HUARAZ, days: 3 },
], PREFS);
console.log('legDays', JSON.stringify(r.legDays), 'dropped', JSON.stringify(r.droppedLegs), 'days', r.days.length);
console.log('titles', r.days.map((d) => `${d.day}:${d.title}`).join(' | '));
console.log('journeys', r.days.filter((d) => d.journey).map((d) => `${d.day}: ${d.journey}`).join('\n'));
await teardown();
