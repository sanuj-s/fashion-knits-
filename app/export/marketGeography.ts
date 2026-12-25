export const MARKET_MAP_WIDTH = 1200;
export const MARKET_MAP_HEIGHT = 600;

const EQUAL_EARTH_A1 = 1.340264;
const EQUAL_EARTH_A2 = -0.081106;
const EQUAL_EARTH_A3 = 0.000893;
const EQUAL_EARTH_A4 = 0.003796;
const EQUAL_EARTH_M = Math.sqrt(3) / 2;
const EQUAL_EARTH_SCALE = 216;

export type MapPoint = { x: number; y: number };
export type MapBounds = { minX: number; minY: number; maxX: number; maxY: number };

export type CountryFeature = {
  type: 'Feature';
  id: string;
  properties: {
    name: string;
    code: string;
    alpha2: string;
    continent: string;
    subregion: string;
    label: [number, number];
  };
  geometry: {
    type: 'MultiPolygon';
    coordinates: [number, number][][][];
  };
};

function wrapProjectedX(x: number, referenceX: number) {
  return x + Math.round((referenceX - x) / MARKET_MAP_WIDTH) * MARKET_MAP_WIDTH;
}

export function projectCoordinates(latitude: number, longitude: number, wrapCenterX = MARKET_MAP_WIDTH / 2): MapPoint {
  const phi = Math.max(-89.999, Math.min(89.999, latitude)) * Math.PI / 180;
  const lambda = Math.max(-180, Math.min(180, longitude)) * Math.PI / 180;
  const theta = Math.asin(EQUAL_EARTH_M * Math.sin(phi));
  const theta2 = theta * theta;
  const theta6 = theta2 * theta2 * theta2;
  const denominator = 3 * (
    9 * EQUAL_EARTH_A4 * theta6 * theta2
    + 7 * EQUAL_EARTH_A3 * theta6
    + 3 * EQUAL_EARTH_A2 * theta2
    + EQUAL_EARTH_A1
  );
  const projectedX = (2 * Math.sqrt(3) * lambda * Math.cos(theta)) / denominator;
  const projectedY = theta * (
    EQUAL_EARTH_A4 * theta6 * theta2 * theta2
    + EQUAL_EARTH_A3 * theta6 * theta2
    + EQUAL_EARTH_A2 * theta2
    + EQUAL_EARTH_A1
  );

  return {
    x: wrapProjectedX(MARKET_MAP_WIDTH / 2 + projectedX * EQUAL_EARTH_SCALE, wrapCenterX),
    y: MARKET_MAP_HEIGHT / 2 - projectedY * EQUAL_EARTH_SCALE,
  };
}

function featurePolygonsForFitting(feature: CountryFeature) {
  const [labelLongitude, labelLatitude] = feature.properties.label;
  return feature.geometry.coordinates.filter((polygon) => {
    const outerRing = polygon[0] ?? [];
    if (!outerRing.length) return false;
    const longitudeX = outerRing.reduce((sum, point) => sum + Math.cos(point[0] * Math.PI / 180), 0);
    const longitudeY = outerRing.reduce((sum, point) => sum + Math.sin(point[0] * Math.PI / 180), 0);
    const meanLongitude = Math.atan2(longitudeY, longitudeX) * 180 / Math.PI;
    const meanLatitude = outerRing.reduce((sum, point) => sum + point[1], 0) / outerRing.length;
    const radians = Math.PI / 180;
    const latitudeDelta = (meanLatitude - labelLatitude) * radians;
    const longitudeDelta = (meanLongitude - labelLongitude) * radians;
    const a = Math.sin(latitudeDelta / 2) ** 2
      + Math.cos(labelLatitude * radians) * Math.cos(meanLatitude * radians) * Math.sin(longitudeDelta / 2) ** 2;
    const distanceKm = 6371 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return distanceKm <= 2600;
  });
}

export function getProjectionWrapCenter(features: CountryFeature[], continent?: string, longitudes: number[] = []) {
  const featureLongitudes = features
    .filter((feature) => !continent || feature.properties.continent === continent)
    .filter((feature) => feature.properties.continent !== 'Seven seas (open ocean)' && feature.properties.continent !== 'Antarctica')
    .filter((feature) => !(continent === 'Europe' && feature.properties.alpha2 === 'RU'))
    .map((feature) => feature.properties.label[0]);
  const values = [...featureLongitudes, ...longitudes].filter(Number.isFinite);
  if (!values.length) return MARKET_MAP_WIDTH / 2;
  const x = values.reduce((sum, longitude) => sum + Math.cos(longitude * Math.PI / 180), 0);
  const y = values.reduce((sum, longitude) => sum + Math.sin(longitude * Math.PI / 180), 0);
  const longitude = Math.atan2(y, x) * 180 / Math.PI;
  return projectCoordinates(0, longitude, MARKET_MAP_WIDTH / 2).x;
}

export function getGeographicBounds(features: CountryFeature[], continent?: string, wrapCenterX = MARKET_MAP_WIDTH / 2, countryCode?: string): MapBounds | null {
  const selectedFeatures = features.filter((feature) => {
    if (countryCode) return feature.properties.alpha2 === countryCode || feature.id === countryCode;
    if (!continent) return feature.properties.continent !== 'Seven seas (open ocean)';
    return feature.properties.continent === continent
      || ((continent === 'Europe' || continent === 'Asia') && feature.properties.alpha2 === 'RU');
  });
  const bounds: MapBounds = { minX: Infinity, minY: Infinity, maxX: -Infinity, maxY: -Infinity };

  for (const feature of selectedFeatures) {
    const polygons = feature.properties.alpha2 === 'RU' && (continent === 'Europe' || continent === 'Asia')
      ? feature.geometry.coordinates
      : featurePolygonsForFitting(feature);
    for (const polygon of polygons) {
      let previousX: number | null = null;
      const outer = polygon[0] ?? [];
      const includedPoints = outer.filter(([longitude]) => {
        if (feature.properties.alpha2 !== 'RU') return true;
        if (continent === 'Europe') return longitude >= 15 && longitude <= 66;
        if (continent === 'Asia') return longitude >= 55;
        return true;
      });
      const projectedRing = includedPoints.map(([longitude, latitude]) => {
        const point = projectCoordinates(latitude, longitude, previousX ?? wrapCenterX);
        previousX = point.x;
        return point;
      });
      if (!projectedRing.length) continue;
      const ringMean = projectedRing.reduce((sum, point) => sum + point.x, 0) / projectedRing.length;
      const shift = Math.round((wrapCenterX - ringMean) / MARKET_MAP_WIDTH) * MARKET_MAP_WIDTH;
      for (const point of projectedRing) {
        bounds.minX = Math.min(bounds.minX, point.x + shift);
        bounds.maxX = Math.max(bounds.maxX, point.x + shift);
        bounds.minY = Math.min(bounds.minY, point.y);
        bounds.maxY = Math.max(bounds.maxY, point.y);
      }
    }
  }

  return Number.isFinite(bounds.minX) ? bounds : null;
}

export function mergeMapBounds(...entries: Array<MapBounds | null | undefined>): MapBounds | null {
  const valid = entries.filter((entry): entry is MapBounds => Boolean(entry));
  if (!valid.length) return null;
  return valid.reduce((result, entry) => ({
    minX: Math.min(result.minX, entry.minX), minY: Math.min(result.minY, entry.minY),
    maxX: Math.max(result.maxX, entry.maxX), maxY: Math.max(result.maxY, entry.maxY),
  }), { minX: Infinity, minY: Infinity, maxX: -Infinity, maxY: -Infinity });
}

export function getCoordinateBounds(points: Array<[number, number]>, wrapCenterX = MARKET_MAP_WIDTH / 2): MapBounds | null {
  if (!points.length) return null;
  const projected = points.map(([longitude, latitude]) => projectCoordinates(latitude, longitude, wrapCenterX));
  return projected.reduce((bounds, point) => ({
    minX: Math.min(bounds.minX, point.x), minY: Math.min(bounds.minY, point.y),
    maxX: Math.max(bounds.maxX, point.x), maxY: Math.max(bounds.maxY, point.y),
  }), { minX: Infinity, minY: Infinity, maxX: -Infinity, maxY: -Infinity });
}

export function createMapCamera(bounds: MapBounds, viewportWidth: number, viewportHeight: number, zoom = 1, padding = 38) {
  const safeWidth = Math.max(1, viewportWidth);
  const safeHeight = Math.max(1, viewportHeight);
  const u = Math.min(safeWidth / MARKET_MAP_WIDTH, safeHeight / MARKET_MAP_HEIGHT);
  const baseOffsetX = (safeWidth - MARKET_MAP_WIDTH * u) / 2;
  const baseOffsetY = (safeHeight - MARKET_MAP_HEIGHT * u) / 2;
  const width = Math.max(1, (bounds.maxX - bounds.minX) * u);
  const height = Math.max(1, (bounds.maxY - bounds.minY) * u);
  const inset = Math.max(8, Math.min(padding, safeWidth * 0.08, safeHeight * 0.12));
  const fitScale = Math.max(0.05, Math.min((safeWidth - inset * 2) / width, (safeHeight - inset * 2) / height));
  const scale = fitScale * zoom;
  const centerX = (bounds.minX + bounds.maxX) / 2;
  const centerY = (bounds.minY + bounds.maxY) / 2;
  const pointX = baseOffsetX + centerX * u;
  const pointY = baseOffsetY + centerY * u;
  return { x: (safeWidth / 2 - pointX) * scale, y: (safeHeight / 2 - pointY) * scale, scale };
}

function unwrappedRing(ring: [number, number][], wrapCenterX: number, ringCenterX?: number) {
  let previousX: number | null = ringCenterX ?? null;
  const points = ring.map(([longitude, latitude]) => {
    const point = projectCoordinates(latitude, longitude, previousX ?? wrapCenterX);
    previousX = point.x;
    return point;
  });
  if (!points.length) return points;
  const meanX = points.reduce((sum, point) => sum + point.x, 0) / points.length;
  const shift = Math.round(((ringCenterX ?? wrapCenterX) - meanX) / MARKET_MAP_WIDTH) * MARKET_MAP_WIDTH;
  return points.map((point) => ({ x: point.x + shift, y: point.y }));
}

function greatCirclePoints(start: [number, number], end: [number, number], steps: number) {
  const toVector = ([longitude, latitude]: [number, number]): [number, number, number] => {
    const lambda = longitude * Math.PI / 180;
    const phi = latitude * Math.PI / 180;
    return [Math.cos(phi) * Math.cos(lambda), Math.cos(phi) * Math.sin(lambda), Math.sin(phi)];
  };

  const from = toVector(start);
  const to = toVector(end);
  const dot = Math.max(-1, Math.min(1, from[0] * to[0] + from[1] * to[1] + from[2] * to[2]));
  const omega = Math.acos(dot);
  const sinOmega = Math.sin(omega);

  return Array.from({ length: steps + 1 }, (_, index) => {
    const amount = index / steps;
    const a = sinOmega < 1e-6 ? 1 - amount : Math.sin((1 - amount) * omega) / sinOmega;
    const b = sinOmega < 1e-6 ? amount : Math.sin(amount * omega) / sinOmega;
    const x = from[0] * a + to[0] * b;
    const y = from[1] * a + to[1] * b;
    const z = from[2] * a + to[2] * b;
    return [Math.atan2(y, x) * 180 / Math.PI, Math.atan2(z, Math.hypot(x, y)) * 180 / Math.PI] as [number, number];
  });
}

export function getGreatCircleBounds(start: [number, number], end: [number, number], wrapCenterX = MARKET_MAP_WIDTH / 2): MapBounds | null {
  let previousX: number | null = null;
  const projected = greatCirclePoints(start, end, 96).map(([longitude, latitude]) => {
    const point = projectCoordinates(latitude, longitude, previousX ?? wrapCenterX);
    previousX = point.x;
    return point;
  });
  if (!projected.length) return null;
  return projected.reduce((bounds, point) => ({
    minX: Math.min(bounds.minX, point.x), minY: Math.min(bounds.minY, point.y),
    maxX: Math.max(bounds.maxX, point.x), maxY: Math.max(bounds.maxY, point.y),
  }), { minX: Infinity, minY: Infinity, maxX: -Infinity, maxY: -Infinity });
}

export function createRoutePaths(start: [number, number], end: [number, number], wrapCenterX = MARKET_MAP_WIDTH / 2) {
  let previousX: number | null = null;
  const points = greatCirclePoints(start, end, 72).map(([longitude, latitude]) => {
    const point = projectCoordinates(latitude, longitude, previousX ?? wrapCenterX);
    previousX = point.x;
    return point;
  });
  const segments: MapPoint[][] = [[points[0]]];

  for (let index = 1; index < points.length; index += 1) {
    const previous = points[index - 1];
    const current = points[index];
    const segment = segments[segments.length - 1];

    if (Math.abs(current.x - previous.x) > MARKET_MAP_WIDTH / 2) {
      const crossesRightEdge = current.x < previous.x;
      const seamY = (previous.y + current.y) / 2;
      segment.push({ x: crossesRightEdge ? MARKET_MAP_WIDTH : 0, y: seamY });
      segments.push([
        { x: crossesRightEdge ? 0 : MARKET_MAP_WIDTH, y: seamY },
        current,
      ]);
      continue;
    }

    segment.push(current);
  }

  return segments
    .filter((segment) => segment.length > 1)
    .map((segment) => segment.map((point, index) => (
      (index === 0 ? 'M ' : 'L ') + point.x.toFixed(2) + ' ' + point.y.toFixed(2)
    )).join(' '));
}

export function createWaypointPath(waypoints: [number, number][], wrapCenterX = MARKET_MAP_WIDTH / 2) {
  let previousX: number | null = null;
  const points = waypoints.map(([longitude, latitude]) => {
    const point = projectCoordinates(latitude, longitude, previousX ?? wrapCenterX);
    previousX = point.x;
    return point;
  });
  return points.length > 1 ? points.map((point, index) => (
    (index === 0 ? 'M ' : 'L ') + point.x.toFixed(2) + ' ' + point.y.toFixed(2)
  )).join(' ') : '';
}

export function createRoutePath(start: [number, number], end: [number, number]) {
  return createRoutePaths(start, end).join(' ');
}

export function regionFromGeography(continent: string, subregion: string) {
  if (continent === 'North America') return 'North America';
  if (continent === 'South America') return 'Latin America';
  if (continent === 'Europe' || continent === 'Africa') return continent;
  if (continent === 'Asia') return /western asia|middle east/i.test(subregion) ? 'Middle East' : 'Asia-Pacific';
  if (continent === 'Oceania') return 'Asia-Pacific';
  return continent || 'International';
}

export function getFeaturePath(feature: CountryFeature, wrapCenterX = MARKET_MAP_WIDTH / 2) {
  return feature.geometry.coordinates.map((polygon) => {
    const outer = unwrappedRing(polygon[0] ?? [], wrapCenterX);
    if (!outer.length) return '';
    const outerCenterX = outer.reduce((sum, point) => sum + point.x, 0) / outer.length;
    const rings = [outer, ...polygon.slice(1).map((ring) => unwrappedRing(ring, wrapCenterX, outerCenterX))];
    const toPath = (offset = 0) => rings.map((ring) => ring.map((point, index) => (
      (index === 0 ? 'M ' : 'L ') + (point.x + offset).toFixed(2) + ' ' + point.y.toFixed(2)
    )).join(' ') + ' Z').join(' ');
    const minX = Math.min(...outer.map((point) => point.x));
    const maxX = Math.max(...outer.map((point) => point.x));
    const westEdgeCopy = minX < 120 ? ' ' + toPath(MARKET_MAP_WIDTH) : '';
    const eastEdgeCopy = maxX > MARKET_MAP_WIDTH - 120 ? ' ' + toPath(-MARKET_MAP_WIDTH) : '';
    return toPath() + westEdgeCopy + eastEdgeCopy;
  }).join(' ');
}
