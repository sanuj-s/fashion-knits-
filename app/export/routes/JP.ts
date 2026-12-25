import type { CountryMapRoute, RouteCoordinate } from '../MapRouteData';

const factory: RouteCoordinate = [77.3, 11.1];
const tuticorin: RouteCoordinate = [78.13, 8.75];
const coimbatore: RouteCoordinate = [77.04, 11.03];

export const JP: CountryMapRoute = {
  origin: {
    factory,
    sea: { gateway: 'V.O. Chidambaranar Port, Tuticorin', point: tuticorin, roadWaypoints: [factory, [77.72, 10.55], tuticorin] },
    air: { gateway: 'Coimbatore Airport', code: 'CJB', point: coimbatore, roadWaypoints: [factory, [77.05, 11.08], coimbatore] },
  },
  sea: {
    gateway: 'Port of Yokohama', point: [139.64, 35.45],
    waterWaypoints: [tuticorin, [80, 5.5], [87, 4], [95, 5], [100.8, 2.2], [104, 4], [108, 8], [114, 13], [120, 18], [126, 22], [132, 27], [137, 32], [139.64, 35.45]],
  },
  air: { gateway: 'Narita International Airport', code: 'NRT', point: [140.3929, 35.772] },
  transitDays: { sea: null, air: null },
  productionTime: null,
  minimumOrder: null,
  shippingTerms: null,
};
