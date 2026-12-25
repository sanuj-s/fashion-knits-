import type { CountryMapRoute, RouteCoordinate } from '../MapRouteData';

const factory: RouteCoordinate = [77.3, 11.1];
const tuticorin: RouteCoordinate = [78.13, 8.75];
const coimbatore: RouteCoordinate = [77.04, 11.03];

export const US: CountryMapRoute = {
  origin: {
    factory,
    sea: { gateway: 'V.O. Chidambaranar Port, Tuticorin', point: tuticorin, roadWaypoints: [factory, [77.72, 10.55], tuticorin] },
    air: { gateway: 'Coimbatore Airport', code: 'CJB', point: coimbatore, roadWaypoints: [factory, [77.05, 11.08], coimbatore] },
  },
  sea: {
    gateway: 'Port of New York and New Jersey', point: [-74.04, 40.69],
    waterWaypoints: [tuticorin, [80.3, 5.8], [78.5, 4], [68, 7], [60, 12], [50, 12], [43.3, 12.6], [38, 20], [32.3, 30], [25, 34], [12, 36], [-5.6, 36], [-24, 39], [-43, 41], [-60, 41], [-68, 40.8], [-74.04, 40.69]],
  },
  air: { gateway: 'John F. Kennedy International Airport', code: 'JFK', point: [-73.7781, 40.6413] },
  transitDays: { sea: null, air: null },
  productionTime: null,
  minimumOrder: null,
  shippingTerms: null,
};
