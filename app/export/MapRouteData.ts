import { AU } from './routes/AU';
import { CH } from './routes/CH';
import { FR } from './routes/FR';
import { JP } from './routes/JP';
import { US } from './routes/US';

export type RouteCoordinate = [longitude: number, latitude: number];
export type FreightMode = 'sea' | 'air';

export type GatewayRoute = {
  gateway: string;
  code?: string;
  point: RouteCoordinate;
  /** Water waypoints from the Indian origin port to the destination gateway. */
  waterWaypoints?: RouteCoordinate[];
  /** For a sea route into a landlocked market, a gateway-to-market road/rail line. */
  onwardWaypoints?: RouteCoordinate[];
  onwardDescription?: string;
};

export type CountryMapRoute = {
  origin: {
    factory: RouteCoordinate;
    sea: { gateway: string; point: RouteCoordinate; roadWaypoints: RouteCoordinate[] };
    air: { gateway: string; code?: string; point: RouteCoordinate; roadWaypoints: RouteCoordinate[] };
  };
  sea: GatewayRoute;
  air: GatewayRoute;
  transitDays: { sea: number | null; air: number | null };
  productionTime: string | null;
  minimumOrder: string | null;
  shippingTerms: string | null;
};

export const COUNTRY_MAP_ROUTES: Record<string, CountryMapRoute> = { FR, CH, JP, US, AU };

export function approximateGatewayDistanceKm(start: RouteCoordinate, end: RouteCoordinate) {
  const radians = Math.PI / 180;
  const [startLon, startLat] = start.map((coordinate) => coordinate * radians) as RouteCoordinate;
  const [endLon, endLat] = end.map((coordinate) => coordinate * radians) as RouteCoordinate;
  const latitudeDelta = endLat - startLat;
  const longitudeDelta = endLon - startLon;
  const a = Math.sin(latitudeDelta / 2) ** 2
    + Math.cos(startLat) * Math.cos(endLat) * Math.sin(longitudeDelta / 2) ** 2;
  return Math.round(6371 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)) / 10) * 10;
}
