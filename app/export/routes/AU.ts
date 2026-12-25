import type { CountryMapRoute, RouteCoordinate } from '../MapRouteData';

const factory: RouteCoordinate = [77.3, 11.1];
const tuticorin: RouteCoordinate = [78.13, 8.75];
const coimbatore: RouteCoordinate = [77.04, 11.03];

export const AU: CountryMapRoute = {
  origin: {
    factory,
    sea: { gateway: 'V.O. Chidambaranar Port, Tuticorin', point: tuticorin, roadWaypoints: [factory, [77.72, 10.55], tuticorin] },
    air: { gateway: 'Coimbatore Airport', code: 'CJB', point: coimbatore, roadWaypoints: [factory, [77.05, 11.08], coimbatore] },
  },
  sea: {
    gateway: 'Port Botany, Sydney', point: [151.22, -33.96],
    waterWaypoints: [tuticorin, [80.3, 5.8], [84, 2], [93, -1], [103, -5], [113, -11], [123, -20], [133, -27], [143, -32], [151.22, -33.96]],
  },
  air: { gateway: 'Sydney Airport', code: 'SYD', point: [151.1753, -33.9399] },
  transitDays: { sea: null, air: null },
  productionTime: null,
  minimumOrder: null,
  shippingTerms: null,
};
