// Verification-only stub for the catalogue read (never part of the app bundle).
const CATALOGUE = [
  {
    id: "japan",
    name: "Japan",
    country: "Japan",
    destination_type: "single_base",
    min_days: 5,
    max_days: 14,
  },
  {
    id: "peru-classic",
    name: "Peru classic",
    country: "Peru",
    destination_type: "single_base",
    min_days: 4,
    max_days: 8,
  },
  {
    id: "huaraz",
    name: "Huaraz",
    country: "Peru",
    destination_type: "single_base",
    min_days: 3,
    max_days: 6,
  },
];

export const base44 = {
  entities: {
    Destination: {
      list: async () => CATALOGUE,
      filter: async () => ({ items: CATALOGUE }),
    },
    DestinationRequest: { create: async () => ({}) },
  },
  auth: { me: async () => null, isAuthenticated: async () => false },
};