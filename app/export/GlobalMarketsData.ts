export const CONTINENTS = [
  'Europe',
  'Asia',
  'North America',
  'South America',
  'Africa',
  'Oceania',
] as const;

export type Continent = (typeof CONTINENTS)[number];
