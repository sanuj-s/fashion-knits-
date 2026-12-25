import type { CountryMapRoute, RouteCoordinate } from '../MapRouteData';

const factory: RouteCoordinate = [77.3, 11.1];
const tuticorin: RouteCoordinate = [78.13, 8.75];
const coimbatore: RouteCoordinate = [77.04, 11.03];

export const FR: CountryMapRoute = {
  origin: {
    factory,
    sea: { gateway: 'V.O. Chidambaranar Port, Tuticorin', point: tuticorin, roadWaypoints: [factory, [77.72, 10.55], tuticorin] },
    air: { gateway: 'Coimbatore Airport', code: 'CJB', point: coimbatore, roadWaypoints: [factory, [77.05, 11.08], coimbatore] },
  },
  sea: {
    gateway: 'Le Havre Port', point: [0.1079, 49.4944],
    waterWaypoints: [tuticorin, [80.3, 5.8], [78.5, 4], [68, 7], [60, 12], [50, 12], [43.3, 12.6], [38, 19.8], [32.3, 30], [25, 34], [12, 36], [-5.6, 36], [-9.5, 42.8], [-5.3, 48], [0.1079, 49.4944]],
  },
  air: { gateway: 'Paris Charles de Gaulle Airport', code: 'CDG', point: [2.55, 49.0097] },
  transitDays: { sea: null, air: null },
  productionTime: null,
  minimumOrder: null,
  shippingTerms: null,
};
