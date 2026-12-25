import type { CountryMapRoute, RouteCoordinate } from '../MapRouteData';

const factory: RouteCoordinate = [77.3, 11.1];
const tuticorin: RouteCoordinate = [78.13, 8.75];
const coimbatore: RouteCoordinate = [77.04, 11.03];

export const CH: CountryMapRoute = {
  origin: {
    factory,
    sea: { gateway: 'V.O. Chidambaranar Port, Tuticorin', point: tuticorin, roadWaypoints: [factory, [77.72, 10.55], tuticorin] },
    air: { gateway: 'Coimbatore Airport', code: 'CJB', point: coimbatore, roadWaypoints: [factory, [77.05, 11.08], coimbatore] },
  },
  sea: {
    gateway: 'Port of Rotterdam', point: [4.48, 51.92],
    waterWaypoints: [tuticorin, [80.3, 5.8], [78.5, 4], [68, 7], [60, 12], [50, 12], [43.3, 12.6], [38, 20], [32.3, 30], [25, 34], [12, 36], [-5.6, 36], [-9, 43], [-5, 49], [0, 51], [4.48, 51.92]],
    onwardWaypoints: [[4.48, 51.92], [5.1, 51.1], [6.1, 50.2], [7.59, 47.56]],
    onwardDescription: 'road or rail to Basel',
  },
  air: { gateway: 'Zurich Airport', code: 'ZRH', point: [8.5492, 47.4581] },
  transitDays: { sea: null, air: null },
  productionTime: null,
  minimumOrder: null,
  shippingTerms: null,
};
