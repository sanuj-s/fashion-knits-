'use client';

import { AnimatePresence, motion, useReducedMotion, type Variants } from 'motion/react';
import { useCallback, useEffect, useMemo, useRef, useState, type KeyboardEvent as ReactKeyboardEvent } from 'react';
import { track } from '@vercel/analytics/react';
import {
  Check,
  Copy,
  Globe2,
  MessageCircle,
  Plane,
  Ship,
} from 'lucide-react';
import { CONTINENTS, type Continent } from './GlobalMarketsData';
import { InteractiveCountryMap, type JourneyStop, type MapMarker, type MapStage } from './InteractiveCountryMap';
import { approximateGatewayDistanceKm, COUNTRY_MAP_ROUTES, type CountryMapRoute, type FreightMode, type RouteCoordinate } from './MapRouteData';
import { getCountryExportData, type DayRange, type ExportJourneyStep, type ExportTerm } from './ExportData';
import { createRoutePaths, createWaypointPath, getCoordinateBounds, getGeographicBounds, getGreatCircleBounds, getProjectionWrapCenter, mergeMapBounds, projectCoordinates, MARKET_MAP_HEIGHT, MARKET_MAP_WIDTH, type CountryFeature } from './marketGeography';
import styles from './GlobalExperience.module.css';

type MapFeatureCollection = { features?: CountryFeature[] };
type CountryPane = 'journey' | 'terms' | 'documents' | 'questions';
type JourneyStep = { id: string; mapStage: MapStage; title: string; detail: string; duration?: string };
type PaneDefinition = { id: CountryPane; label: string };

const PANEL_QUICK_COUNTRY_CODES = ['FR', 'CH', 'JP', 'US', 'AU'];

const marketTitleVariants: Variants = {
  hidden: {},
  visible: {
    transition: { delayChildren: 0.12, staggerChildren: 0.09 },
  },
};

const marketTitleWordVariants: Variants = {
  hidden: { opacity: 0.94, y: 8 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.5, ease: [0.22, 1, 0.36, 1] },
  },
};

const COUNTRY_PANES: PaneDefinition[] = [
  { id: 'journey', label: 'Journey' },
  { id: 'terms', label: 'Terms' },
  { id: 'documents', label: 'Documents' },
  { id: 'questions', label: 'Questions' },
];

function formatDayRange(range: DayRange | null | undefined) {
  if (!range) return null;
  return range[0] === range[1] ? `${range[0]} days` : `${range[0]}–${range[1]} days`;
}

function fillJourneyTemplate(step: ExportJourneyStep, values: Record<string, string>) {
  const fill = (text: string) => text.replace(/\{([^}]+)\}/g, (match, key: string) => values[key] ?? match);
  return { ...step, title: fill(step.title), detail: fill(step.detail) };
}

function routeCoordinate(gateway: { lon: number; lat: number }): RouteCoordinate {
  return [gateway.lon, gateway.lat];
}

function replaceCountryToken(text: string, country: string) {
  return text.replaceAll('{country}', country);
}

function getFreightModeDetails(faqs: Array<{ q: string; a: string }>, mode: FreightMode) {
  const advice = faqs.find((faq) => faq.q === 'Should I choose sea or air freight?')?.a;
  const label = mode === 'sea' ? 'Sea' : 'Air';
  const sentence = advice?.split('.').find((part) => part.trim().startsWith(`${label} suits `));
  if (!sentence) return null;
  const details = sentence.trim().replace(/\.$/, '').split(`${label} suits `)[1];
  const costSeparator = ' and costs ';
  const costIndex = details?.lastIndexOf(costSeparator) ?? -1;
  if (!details || costIndex < 0) return null;
  return {
    bestFor: details.slice(0, costIndex),
    relativeCost: details.slice(costIndex + costSeparator.length),
  };
}

function flagEmoji(code: string) {
  if (!/^[A-Z]{2}$/i.test(code)) return '';
  const point = (letter: string) => 127397 + letter.toUpperCase().charCodeAt(0);
  return String.fromCodePoint(point(code[0]), point(code[1]));
}

function middleCoordinate(points: RouteCoordinate[], fallback: RouteCoordinate): RouteCoordinate {
  if (points.length) return points[Math.floor(points.length / 2)];
  return fallback;
}

export function GlobalMarkets() {
  const [activeContinent, setActiveContinent] = useState<Continent | 'WORLD'>('WORLD');
  const [selectedCode, setSelectedCode] = useState('');
  const [routeMode, setRouteMode] = useState<FreightMode>('sea');
  const [activePane, setActivePane] = useState<CountryPane>('journey');
  const [selectedTermByMode, setSelectedTermByMode] = useState<Record<FreightMode, ExportTerm>>(() => {
    const terms = getCountryExportData().global.terms;
    return { sea: terms.sea.default, air: terms.air.default };
  });
  const [openFaqId, setOpenFaqId] = useState<number | null>(null);
  const [pageOrigin, setPageOrigin] = useState('https://fashionknits.com');
  const [mapFeatures, setMapFeatures] = useState<CountryFeature[]>([]);
  const [mapViewport, setMapViewport] = useState({ width: 1200, height: 600 });
  const [selectedStage, setSelectedStage] = useState<MapStage>('manufacturing');
  const [copiedLink, setCopiedLink] = useState(false);
  const reduceMotion = useReducedMotion();
  const mapCanvasRef = useRef<HTMLDivElement>(null);
  const copiedTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => setPageOrigin(window.location.origin), []);

  useEffect(() => {
    let active = true;
    fetch('/assets/export/countries-50m.json')
      .then((response) => {
        if (!response.ok) throw new Error('Country boundary data could not be loaded.');
        return response.json() as Promise<MapFeatureCollection>;
      })
      .then((collection) => {
        if (!active || !Array.isArray(collection.features)) return;
        const sourceFeatures = collection.features.filter((feature) => feature?.geometry?.type === 'MultiPolygon' && feature.properties?.name);
        const codeCounts = new Map<string, number>();
        sourceFeatures.forEach((feature) => {
          const code = typeof feature.properties.alpha2 === 'string' ? feature.properties.alpha2.toUpperCase() : '';
          if (/^[A-Z]{2}$/.test(code)) codeCounts.set(code, (codeCounts.get(code) ?? 0) + 1);
        });
        const canonicalFeatureByCode = new Map<string, (typeof sourceFeatures)[number]>();
        for (const [code, count] of codeCounts) {
          if (count < 2) continue;
          // Natural Earth ISO_A2_EH is normalized into alpha2 by the bundled boundary asset.
          const marketName = getCountryExportData(code).country?.name;
          const canonical = sourceFeatures.find((feature) => feature.properties.alpha2?.toUpperCase() === code && feature.properties.name === marketName);
          const fallback = sourceFeatures.find((feature) => feature.properties.alpha2?.toUpperCase() === code);
          if (canonical ?? fallback) canonicalFeatureByCode.set(code, canonical ?? fallback!);
        }
        setMapFeatures(sourceFeatures.map((feature) => {
          const sourceCode = typeof feature.properties.alpha2 === 'string' ? feature.properties.alpha2.toUpperCase() : '';
          const multiple = (codeCounts.get(sourceCode) ?? 0) > 1;
          const alpha2 = /^[A-Z]{2}$/.test(sourceCode) && (!multiple || canonicalFeatureByCode.get(sourceCode) === feature) ? sourceCode : '';
          const stableId = alpha2 || feature.properties.name.toLocaleLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
          return { ...feature, id: stableId, properties: { ...feature.properties, alpha2 } };
        }));
      })
      .catch(() => { if (active) setMapFeatures([]); });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    const element = mapCanvasRef.current;
    if (!element) return;
    const measure = () => {
      const rect = element.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      setMapViewport((previous) => Math.abs(previous.width - rect.width) < 0.5 && Math.abs(previous.height - rect.height) < 0.5 ? previous : { width: rect.width, height: rect.height });
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  const countryFeatures = useMemo(() => mapFeatures
    .filter((feature) => feature.properties.continent !== 'Seven seas (open ocean)' && feature.properties.continent !== 'Antarctica')
    .sort((left, right) => left.properties.name.localeCompare(right.properties.name)), [mapFeatures]);
  const selectedFeature = selectedCode
    ? countryFeatures.find((feature) => feature.properties.alpha2 === selectedCode || feature.id === selectedCode) ?? null
    : null;
  const exportData = getCountryExportData(selectedFeature ? selectedCode : null);
  const countryRecord = exportData.country;
  const globalData = exportData.global;
  const lane = exportData.lane;
  const selectedName = selectedFeature?.properties.name ?? countryRecord?.name ?? '';
  const selectedContinent = selectedFeature?.properties.continent ?? countryRecord?.continent ?? '';
  const isOpenCountry = countryRecord?.status === 'open';
  const isReviewCountry = countryRecord?.status === 'review';
  const isRestrictedCountry = countryRecord?.status === 'restricted';
  const isDomesticCountry = countryRecord?.status === 'domestic';
  const statusMessage = exportData.statusMessage ? {
    title: replaceCountryToken(exportData.statusMessage.title, selectedFeature?.properties.name ?? countryRecord?.name ?? ''),
    body: replaceCountryToken(exportData.statusMessage.body, selectedFeature?.properties.name ?? countryRecord?.name ?? ''),
  } : null;
  const factoryPoint: RouteCoordinate = [globalData.origin.lon, globalData.origin.lat];
  const existingRoute = selectedFeature && isOpenCountry ? COUNTRY_MAP_ROUTES[selectedCode] : undefined;
  const routeBase = existingRoute ?? COUNTRY_MAP_ROUTES.FR;
  const selectedSeaPoint = countryRecord?.seaGateway ? routeCoordinate(countryRecord.seaGateway) : null;
  const selectedAirPoint = countryRecord?.airport ? routeCoordinate(countryRecord.airport) : null;
  const primarySeaOrigin = globalData.preCarriage.seaPorts.find((item) => item.primary) ?? globalData.preCarriage.seaPorts[0];
  const primaryAirOrigin = globalData.preCarriage.airports.find((item) => item.primary) ?? globalData.preCarriage.airports[0];
  const routeData: CountryMapRoute | undefined = selectedFeature && isOpenCountry && lane && countryRecord?.seaGateway && countryRecord.airport && selectedSeaPoint && selectedAirPoint ? {
    ...routeBase,
    origin: {
      ...routeBase.origin,
      factory: factoryPoint,
      sea: {
        ...routeBase.origin.sea,
        gateway: primarySeaOrigin?.name ?? routeBase.origin.sea.gateway,
        roadWaypoints: [factoryPoint, ...routeBase.origin.sea.roadWaypoints.slice(1)],
      },
      air: {
        ...routeBase.origin.air,
        gateway: primaryAirOrigin?.name ?? routeBase.origin.air.gateway,
        code: primaryAirOrigin?.iata ?? routeBase.origin.air.code,
        roadWaypoints: [factoryPoint, ...routeBase.origin.air.roadWaypoints.slice(1)],
      },
    },
    sea: {
      ...(existingRoute?.sea ?? {}),
      gateway: countryRecord.seaGateway.name,
      point: selectedSeaPoint,
      waterWaypoints: existingRoute?.sea.waterWaypoints?.length
        ? [...existingRoute.sea.waterWaypoints.slice(0, -1), selectedSeaPoint]
        : undefined,
      onwardWaypoints: existingRoute?.sea.onwardWaypoints?.length
        ? [selectedSeaPoint, ...existingRoute.sea.onwardWaypoints.slice(1)]
        : undefined,
    },
    air: {
      ...(existingRoute?.air ?? {}),
      gateway: countryRecord.airport.name,
      code: countryRecord.airport.iata,
      point: selectedAirPoint,
    },
  } : undefined;
  const destinationGateway = routeData?.[routeMode];
  const originGateway = routeData?.origin[routeMode];
  const panelDestinationLabel = routeMode === 'sea' ? countryRecord?.seaGateway?.name : countryRecord?.airport?.name;
  const destinationLabel = destinationGateway?.gateway ?? 'Route details on request';
  const seaTransitBase = formatDayRange(lane?.sea.days);
  const airTransitBase = formatDayRange(lane?.air.days);
  const inlandSuffix = countryRecord?.inland ? ` + ${formatDayRange(countryRecord.inland.days)} by ${countryRecord.inland.mode}` : '';
  const seaTransitLabel = seaTransitBase ? `${seaTransitBase}${inlandSuffix}` : null;
  const airTransitLabel = airTransitBase ? `${airTransitBase}${inlandSuffix}` : null;
  const transitLabel = routeMode === 'sea' ? seaTransitLabel : airTransitLabel;
  const productionLeadTimeLabel = formatDayRange(globalData.production.bulkDays);
  const distancePoint = destinationGateway?.point ?? null;
  const distanceLabel = distancePoint ? `~${approximateGatewayDistanceKm(factoryPoint, distancePoint).toLocaleString('en-US')} km` : null;
  const worldBounds = useMemo(() => getGeographicBounds(countryFeatures, undefined, MARKET_MAP_WIDTH / 2)
    ?? { minX: 0, minY: 0, maxX: MARKET_MAP_WIDTH, maxY: MARKET_MAP_HEIGHT }, [countryFeatures]);
  const wrapCenterX = activeContinent === 'WORLD'
    ? MARKET_MAP_WIDTH / 2
    : getProjectionWrapCenter(countryFeatures, activeContinent);

  const routeCoordinates = useMemo(() => {
    if (!routeData || !destinationGateway || !originGateway) return [] as RouteCoordinate[];
    return [
      routeData.origin.factory,
      ...originGateway.roadWaypoints,
      originGateway.point,
      ...(destinationGateway.waterWaypoints ?? []),
      destinationGateway.point,
      ...(destinationGateway.onwardWaypoints ?? []),
    ];
  }, [destinationGateway, originGateway, routeData]);

  const featureBounds = useMemo(() => selectedFeature
    ? getGeographicBounds([selectedFeature], undefined, wrapCenterX, selectedCode)
    : null, [selectedCode, selectedFeature, wrapCenterX]);
  const routeBounds = useMemo(() => routeData && destinationGateway
    ? mergeMapBounds(
      getCoordinateBounds(routeCoordinates, wrapCenterX),
      routeMode === 'air' || (routeMode === 'sea' && !existingRoute?.sea.waterWaypoints?.length)
        ? getGreatCircleBounds(originGateway?.point ?? factoryPoint, destinationGateway.point, wrapCenterX)
        : null,
    )
    : null, [destinationGateway, existingRoute, factoryPoint, originGateway, routeCoordinates, routeData, routeMode, wrapCenterX]);
  const continentBounds = useMemo(() => activeContinent === 'WORLD'
    ? worldBounds
    : getGeographicBounds(countryFeatures, activeContinent, wrapCenterX), [activeContinent, countryFeatures, worldBounds, wrapCenterX]);
  const cameraBounds = useMemo(() => activeContinent === 'WORLD'
    ? worldBounds
    : selectedFeature
      ? mergeMapBounds(featureBounds, routeBounds) ?? featureBounds ?? worldBounds
      : continentBounds ?? worldBounds, [activeContinent, continentBounds, featureBounds, routeBounds, selectedFeature, worldBounds]);
  const cameraKey = `${activeContinent}:${selectedCode}:${routeMode}`;

  const projectedFactory = projectCoordinates(factoryPoint[1], factoryPoint[0], wrapCenterX);
  const projectedOriginGateway = originGateway ? projectCoordinates(originGateway.point[1], originGateway.point[0], wrapCenterX) : projectedFactory;
  const projectedDestination = destinationGateway ? projectCoordinates(destinationGateway.point[1], destinationGateway.point[0], wrapCenterX) : selectedFeature ? projectCoordinates(selectedFeature.properties.label[1], selectedFeature.properties.label[0], wrapCenterX) : projectedFactory;
  const routePaths = routeData && destinationGateway && originGateway
    ? routeMode === 'sea'
      ? destinationGateway.waterWaypoints?.length
        ? [createWaypointPath(destinationGateway.waterWaypoints, wrapCenterX)].filter(Boolean)
        : createRoutePaths(originGateway.point, destinationGateway.point, wrapCenterX)
      : createRoutePaths(originGateway.point, destinationGateway.point, wrapCenterX)
    : [];
  const originRoadPath = routeData && originGateway ? createWaypointPath(originGateway.roadWaypoints, wrapCenterX) : '';
  const onwardPath = routeMode === 'sea' && destinationGateway?.onwardWaypoints ? createWaypointPath(destinationGateway.onwardWaypoints, wrapCenterX) : '';
  const midpoint = destinationGateway
    ? routeMode === 'sea'
      ? middleCoordinate(destinationGateway.waterWaypoints ?? [], destinationGateway.point)
      : [
        ((routeData?.origin.air.point[0] ?? factoryPoint[0]) + destinationGateway.point[0]) / 2,
        ((routeData?.origin.air.point[1] ?? factoryPoint[1]) + destinationGateway.point[1]) / 2,
      ] as RouteCoordinate
    : [selectedFeature?.properties.label[0] ?? factoryPoint[0], selectedFeature?.properties.label[1] ?? factoryPoint[1]] as RouteCoordinate;
  const stageCoordinate = selectedStage === 'manufacturing'
    ? factoryPoint
    : selectedStage === 'origin-road' || selectedStage === 'export-customs'
      ? originGateway?.point ?? factoryPoint
      : selectedStage === 'international-transport'
        ? midpoint
        : selectedStage === 'destination-gateway'
          ? destinationGateway?.point ?? [selectedFeature?.properties.label[0] ?? factoryPoint[0], selectedFeature?.properties.label[1] ?? factoryPoint[1]]
          : selectedStage === 'onward-road-rail'
            ? middleCoordinate(destinationGateway?.onwardWaypoints ?? [], destinationGateway?.point ?? factoryPoint)
            : [selectedFeature?.properties.label[0] ?? factoryPoint[0], selectedFeature?.properties.label[1] ?? factoryPoint[1]];
  const focusedStagePoint = projectCoordinates(stageCoordinate[1], stageCoordinate[0], wrapCenterX);
  const markers: MapMarker[] = routeData ? [
    { name: routeData.origin.sea.gateway, code: 'IN', coordinate: routeData.origin.sea.point, kind: 'port', stage: 'origin-road', mode: 'sea' },
    { name: routeData.sea.gateway, coordinate: routeData.sea.point, kind: 'port', stage: 'destination-gateway', mode: 'sea' },
    { name: routeData.origin.air.gateway, code: routeData.origin.air.code, coordinate: routeData.origin.air.point, kind: 'airport', stage: 'origin-road', mode: 'air' },
    { name: routeData.air.gateway, code: routeData.air.code, coordinate: routeData.air.point, kind: 'airport', stage: 'destination-gateway', mode: 'air' },
  ] : [];
  const journeyStops: JourneyStop[] = routeData && originGateway && destinationGateway && selectedFeature ? [
    { label: 'Factory', caption: 'Made in Tiruppur, India', coordinate: factoryPoint },
    { label: 'Indian gateway', caption: `Road to ${originGateway.gateway}`, coordinate: originGateway.point },
    { label: 'International leg', caption: `Across the ${routeMode} route`, coordinate: midpoint },
    { label: 'Destination gateway', caption: `Arriving at ${destinationGateway.gateway}`, coordinate: destinationGateway.point },
    { label: 'Buyer', caption: `Delivery into ${selectedName}`, coordinate: [selectedFeature.properties.label[0], selectedFeature.properties.label[1]] },
  ] : [];

  const chooseCountry = useCallback((feature: CountryFeature, pushHistory = true) => {
    const code = feature.properties.alpha2 || feature.id;
    const continent = CONTINENTS.find((item) => item === feature.properties.continent);
    setActiveContinent(continent ?? 'WORLD');
    setSelectedCode(code);
    setSelectedStage('manufacturing');
      setActivePane('journey');
      setOpenFaqId(null);
    if (typeof window !== 'undefined' && pushHistory && code.length === 2) {
      const next = new URL(window.location.href);
      next.searchParams.set('country', code);
      const href = `${next.pathname}${next.search}${next.hash}`;
      if (href !== `${window.location.pathname}${window.location.search}${window.location.hash}`) window.history.pushState({ marketCountry: code }, '', href);
    }
  }, []);

  const resetWorld = useCallback((pushHistory = true) => {
    setActiveContinent('WORLD');
    setSelectedStage('manufacturing');
    if (typeof window !== 'undefined' && pushHistory) {
      const next = new URL(window.location.href);
      if (selectedCode.length === 2) next.searchParams.set('country', selectedCode);
      else next.searchParams.delete('country');
      const href = `${next.pathname}${next.search}${next.hash}`;
      if (href !== `${window.location.pathname}${window.location.search}${window.location.hash}`) window.history.pushState({}, '', href);
    }
  }, [selectedCode]);

  useEffect(() => {
    if (!countryFeatures.length) return;
    const syncFromUrl = () => {
      const code = new URLSearchParams(window.location.search).get('country')?.toUpperCase() ?? '';
      if (!code) { setActiveContinent('WORLD'); setSelectedCode(''); setActivePane('journey'); return; }
      const feature = countryFeatures.find((item) => item.properties.alpha2 === code || item.id === code);
      if (feature) chooseCountry(feature, false);
      else { setActiveContinent('WORLD'); setSelectedCode(''); setActivePane('journey'); }
    };
    syncFromUrl();
    window.addEventListener('popstate', syncFromUrl);
    return () => window.removeEventListener('popstate', syncFromUrl);
  }, [chooseCountry, countryFeatures]);

  useEffect(() => () => { if (copiedTimerRef.current) clearTimeout(copiedTimerRef.current); }, []);

  const selectContinent = useCallback((continent: Continent) => {
    setActiveContinent(continent);
    const keepsSelectedCountry = selectedFeature && (selectedFeature.properties.continent === continent || selectedFeature.properties.alpha2 === 'RU');
    if (!keepsSelectedCountry) {
      setSelectedCode('');
      setActivePane('journey');
      setOpenFaqId(null);
    }
    setSelectedStage('manufacturing');
    if (typeof window !== 'undefined') {
      const next = new URL(window.location.href);
      if (keepsSelectedCountry && selectedCode.length === 2) next.searchParams.set('country', selectedCode);
      else next.searchParams.delete('country');
      const href = `${next.pathname}${next.search}${next.hash}`;
      if (href !== `${window.location.pathname}${window.location.search}${window.location.hash}`) window.history.pushState({}, '', href);
    }
  }, [selectedCode, selectedFeature]);

  async function copyCountryLink() {
    if (!selectedCode || typeof window === 'undefined') return;
    const url = new URL(window.location.href);
    url.searchParams.set('country', selectedCode);
    try {
      await navigator.clipboard.writeText(url.toString());
      setCopiedLink(true);
      if (copiedTimerRef.current) clearTimeout(copiedTimerRef.current);
      copiedTimerRef.current = setTimeout(() => setCopiedLink(false), 1800);
    } catch {
      setCopiedLink(false);
    }
  }

  const countryQuoteHref = selectedFeature
    ? `/get-a-quote?country=${encodeURIComponent(selectedCode)}&countryName=${encodeURIComponent(selectedName)}&mode=${routeMode}`
    : '/get-a-quote';
  const whatsappNumber = globalData.contact.whatsappNumber;

  function getWhatsAppHref(topic: string) {
    if (!whatsappNumber) return null;
    const pageLink = new URL('/export', pageOrigin);
    if (selectedFeature && /^[A-Z]{2}$/.test(selectedCode)) pageLink.searchParams.set('country', selectedCode);
    else pageLink.searchParams.delete('country');
    pageLink.hash = 'markets';
    const country = selectedFeature ? selectedName : 'your destination';
    const gateway = selectedFeature ? panelDestinationLabel ?? 'gateway to be confirmed' : 'gateway to be confirmed';
    const message = `Hello Fashion Knits, I'm exploring ${routeMode} shipping to ${country} (via ${gateway}). My question: ${topic}. ${pageLink.toString()}`;
    return `https://wa.me/${whatsappNumber.replace(/\D/g, '')}?text=${encodeURIComponent(message)}`;
  }

  function trackWhatsAppClick(topic: string) {
    track('WhatsApp Click', {
      country: selectedFeature ? selectedCode : 'Unselected',
      mode: routeMode,
      topic,
    });
  }

  function handlePaneTabKeyDown(event: ReactKeyboardEvent<HTMLButtonElement>, index: number) {
    const availablePanes = isReviewCountry ? COUNTRY_PANES.filter((pane) => pane.id !== 'journey') : COUNTRY_PANES;
    const nextIndex = event.key === 'ArrowRight' ? (index + 1) % availablePanes.length
      : event.key === 'ArrowLeft' ? (index - 1 + availablePanes.length) % availablePanes.length
        : event.key === 'Home' ? 0
          : event.key === 'End' ? availablePanes.length - 1
            : -1;
    if (nextIndex < 0) return;
    event.preventDefault();
    setActivePane(availablePanes[nextIndex].id);
    event.currentTarget.parentElement?.querySelectorAll<HTMLButtonElement>('[role="tab"]')[nextIndex]?.focus();
  }

  const availablePanes = isReviewCountry ? COUNTRY_PANES.filter((pane) => pane.id !== 'journey') : COUNTRY_PANES;
  const activeVisiblePane = availablePanes.some((pane) => pane.id === activePane) ? activePane : availablePanes[0]?.id;
  const journeyTemplateValues = {
    'production.bulkDays': formatDayRange(globalData.production.bulkDays) ?? '',
    originPort: primarySeaOrigin?.name ?? '',
    originAirport: primaryAirOrigin?.name ?? '',
    originRoadHours: (routeMode === 'sea' ? primarySeaOrigin?.roadHours : primaryAirOrigin?.roadHours)?.join('–') ?? '',
    seaDays: lane?.sea.days.join('–') ?? '',
    airDays: lane?.air.days.join('–') ?? '',
    destinationGateway: panelDestinationLabel ?? '',
  };
  const stageForJourney: Record<string, MapStage> = {
    production: 'manufacturing',
    packing: 'manufacturing',
    preCarriage: 'origin-road',
    exportClearance: 'export-customs',
    mainCarriage: 'international-transport',
    arrival: 'import-customs',
    delivery: 'final-delivery',
  };
  const journeySteps: JourneyStep[] = routeData && selectedFeature
    ? globalData.journey[routeMode].map((step) => {
      const filled = fillJourneyTemplate(step, journeyTemplateValues);
      const isMainCarriage = step.key === 'mainCarriage';
      const duration = step.key === 'production'
        ? productionLeadTimeLabel
        : isMainCarriage ? transitLabel : undefined;
      const inlandNote = isMainCarriage && countryRecord?.inland
        ? ` Add ${formatDayRange(countryRecord.inland.days)} by ${countryRecord.inland.mode} for inland delivery.`
        : '';
      const transitBasisNote = isMainCarriage
        ? ` Indicative, ${routeMode === 'sea' ? 'port to port' : 'airport to airport'}. ${globalData.transitBasis[routeMode]}`
        : '';
      return {
        id: step.key,
        mapStage: stageForJourney[step.key] ?? 'manufacturing',
        title: filled.title,
        detail: `${filled.detail}${inlandNote}${transitBasisNote}`,
        duration: duration ?? undefined,
      };
    })
    : [];

  const routeChildren = routeData && destinationGateway && originGateway ? (
    <>
      <defs><radialGradient id="market-route-dot"><stop offset="0" stopColor="#fff4d9" /><stop offset="1" stopColor="#c5a46d" /></radialGradient></defs>
      {originRoadPath && <motion.path key={`${selectedCode}-${routeMode}-origin-road`} d={originRoadPath} fill="none" className={`${styles.mapRoute} ${styles.mapRouteRoad}`} initial={reduceMotion ? false : { pathLength: 0, opacity: 0 }} animate={{ pathLength: 1, opacity: 0.9 }} transition={{ duration: reduceMotion ? 0 : 0.62, ease: [0.22, 1, 0.36, 1] }} />}
      {routePaths.map((path, index) => <motion.path key={`${selectedCode}-${routeMode}-line-${index}`} d={path} fill="none" className={`${styles.mapRoute} ${routeMode === 'sea' ? styles.mapRouteSea : styles.mapRouteAir}`} initial={reduceMotion ? false : { pathLength: 0, opacity: 0 }} animate={{ pathLength: 1, opacity: 0.94 }} transition={{ duration: reduceMotion ? 0 : 1.15, ease: [0.22, 1, 0.36, 1] }} />)}
      {onwardPath && <motion.path key={`${selectedCode}-onward-road`} d={onwardPath} fill="none" className={`${styles.mapRoute} ${styles.mapRouteRoad}`} initial={reduceMotion ? false : { pathLength: 0, opacity: 0 }} animate={{ pathLength: 1, opacity: 0.9 }} transition={{ duration: reduceMotion ? 0 : 0.6, ease: [0.22, 1, 0.36, 1] }} />}
      <g className={styles.mapFactoryMarker} aria-label="Fashion Knits factory, Tiruppur, India">
        <circle cx={projectedFactory.x} cy={projectedFactory.y} r="7" fill="url(#market-route-dot)" />
        <circle cx={projectedFactory.x} cy={projectedFactory.y} r="13" fill="none" className={styles.mapFactoryHalo} />
      </g>
      <circle cx={projectedDestination.x} cy={projectedDestination.y} r="13" className={styles.mapDestinationHalo} />
      <circle cx={focusedStagePoint.x} cy={focusedStagePoint.y} r="17" className={styles.mapStageFocusHalo} />
      {!reduceMotion && routePaths.map((path, index) => <g key={`route-vehicle-${index}`} className={styles.mapRouteVehicle}>
        {routeMode === 'sea' ? <path d="M-7 -2 H7 L4 4 H-4 Z M-3 -3 L0 -8 L3 -3" className={styles.mapShipGlyph}><animateMotion path={path} dur="6.4s" begin={`${index * -1.7}s`} repeatCount="indefinite" rotate="auto" /></path>
          : <path d="M0 -8 L2 -2 L8 1 L7 3 L2 2 L1 8 L-1 8 L-2 2 L-7 3 L-8 1 L-2 -2 Z" className={styles.mapPlaneGlyph}><animateMotion path={path} dur="5.4s" begin={`${index * -1.6}s`} repeatCount="indefinite" rotate="auto" /></path>}
      </g>)}
    </>
  ) : null;

  function selectMapStage(stage: MapStage) {
    setSelectedStage(stage);
  }

  function renderTermsMode(mode: FreightMode) {
    const termsConfig = globalData.terms;
    const offeredTerms = [
      ...termsConfig[mode].offered,
      ...termsConfig.onRequest.filter((term) => termsConfig.table[term]?.modes.includes(mode)),
    ];
    const selectedTerm = offeredTerms.includes(selectedTermByMode[mode]) ? selectedTermByMode[mode] : termsConfig[mode].default;
    const termDetails = termsConfig.table[selectedTerm];
    const responsibilityRows: Array<[string, string]> = [
      ['Production and export clearance', termDetails.rows.exportClearance],
      ['Main freight', termDetails.rows.mainFreight],
      ['Insurance', termDetails.rows.insurance],
      ['Import clearance, duties and taxes', termDetails.rows.importClearanceAndDuties],
      ['Delivery to your door', termDetails.rows.deliveryToDoor],
    ];

    return (
      <section key={mode} className={styles.termsModeGroup} aria-label={`${mode === 'sea' ? 'Sea' : 'Air'} shipping terms`}>
        {(!selectedFeature || isReviewCountry || !isOpenCountry) && <h4 className={styles.countrySubheading}>{mode === 'sea' ? 'Sea terms' : 'Air terms'}</h4>}
        <div className={styles.termChips} role="group" aria-label={`Choose ${mode} shipping term`}>
          {offeredTerms.map((term) => (
            <button
              key={term}
              type="button"
              className={selectedTerm === term ? styles.termChipActive : styles.termChip}
              aria-pressed={selectedTerm === term}
              onClick={() => setSelectedTermByMode((current) => ({ ...current, [mode]: term }))}
            >
              {term}{termsConfig.onRequest.includes(term) ? ' · On request' : ''}
            </button>
          ))}
        </div>
        {termDetails && <p className={styles.countryBodyCopy}>These summaries follow {termsConfig.standard} meanings.</p>}
        {termDetails ? (
          <>
            <div className={styles.termsTableWrap}>
              <table className={styles.termsTable}>
                <caption>{termDetails.label} responsibilities</caption>
                <thead><tr><th scope="col">Responsibility</th><th scope="col">Who handles it</th></tr></thead>
                <tbody>
                  {responsibilityRows.map(([label, value]) => {
                    const us = value.toLowerCase().startsWith('us');
                    const detail = value.match(/\(([^)]+)\)/)?.[1];
                    return <tr key={label}>
                      <th scope="row">{label}</th>
                      <td><span className={styles.responsibilityValue}>{us ? 'Us' : 'You'}</span>{detail ? ` (${detail})` : ''}</td>
                    </tr>
                  })}
                </tbody>
              </table>
            </div>
            <p className={styles.termRisk}><strong>Where risk passes:</strong> {termDetails.risk}</p>
          </>
        ) : <p className={styles.countryBodyCopy}>Shipping terms are confirmed on your quote.</p>}
      </section>
    );
  }

  function renderTermsPane() {
    const terms = selectedFeature && isOpenCountry
      ? renderTermsMode(routeMode)
      : <>{renderTermsMode('sea')}{renderTermsMode('air')}</>;
    return <>
      {terms}
      <section className={styles.documentGroup}>
        <h4>Payment</h4>
        <p>{globalData.payment.standard}</p>
        <p>{globalData.payment.alternative}</p>
      </section>
      <p className={styles.termsQuoteNote}>{globalData.terms.closing}</p>
    </>;
  }

  function renderDocumentsPane() {
    return (
      <div className={styles.documentGroups}>
        <section className={styles.documentGroup}>
          <h4>We prepare</h4>
          <ul>{globalData.documents.weProvide.map((document) => <li key={document}>{document}</li>)}</ul>
        </section>
        <section className={styles.documentGroup}>
          <h4>You arrange</h4>
          <ul>{globalData.documents.youArrange.map((document) => <li key={document}>{document}</li>)}</ul>
        </section>
        {countryRecord?.notes?.length ? (
          <section className={styles.countryNotes}>
            <h4>Country notes</h4>
            <ul>{countryRecord.notes.map((note) => <li key={note}>{note}</li>)}</ul>
          </section>
        ) : null}
      </div>
    );
  }

  function renderQuestionsPane() {
    return (
      <div className={styles.countryQuestions}>
        {globalData.faqs.map((faq, index) => {
          const expanded = openFaqId === index;
          return (
            <article key={faq.q} className={styles.countryFaq}>
              <h4>
                <button
                  type="button"
                  aria-expanded={expanded}
                  aria-controls={`country-faq-answer-${index}`}
                  onClick={() => setOpenFaqId(expanded ? null : index)}
                >
                  {faq.q}
                </button>
              </h4>
              <div id={`country-faq-answer-${index}`} className={expanded ? styles.countryFaqAnswerOpen : styles.countryFaqAnswer} aria-hidden={!expanded} inert={!expanded}>
                <div>
                  <p>{faq.a}</p>
                  {getWhatsAppHref(faq.q) && <a href={getWhatsAppHref(faq.q)!} target="_blank" rel="noopener noreferrer" onClick={() => trackWhatsAppClick(faq.q)}>Still unsure? Ask on WhatsApp</a>}
                </div>
              </div>
            </article>
          );
        })}
      </div>
    );
  }

  const seaModeDetails = getFreightModeDetails(globalData.faqs, 'sea');
  const airModeDetails = getFreightModeDetails(globalData.faqs, 'air');

  return (
    <section id="markets" className={styles.marketSection} aria-labelledby="markets-title">
      <div className={styles.marketSectionGlow} aria-hidden="true" />
      <div className={styles.container}>
        <div className={styles.marketHeading}>
          <div>
            <motion.span
              className={styles.marketHeadingRule}
              aria-hidden="true"
              initial={{ scaleX: 0 }}
              whileInView={{ scaleX: 1 }}
              viewport={{ once: true, amount: 0.4 }}
              transition={{ duration: reduceMotion ? 0 : 0.68, ease: [0.22, 1, 0.36, 1] }}
            />
            <motion.h2
              id="markets-title"
              className={styles.marketTitle}
              aria-label="Where are you shipping to?"
              variants={marketTitleVariants}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, amount: 0.4 }}
              transition={reduceMotion ? { delayChildren: 0, staggerChildren: 0 } : undefined}
            >
              <span className={styles.marketTitleLine} aria-hidden="true">
                <motion.span className={styles.marketTitleWord} variants={marketTitleWordVariants} transition={reduceMotion ? { duration: 0 } : undefined}>Where</motion.span>{' '}
                <motion.span className={styles.marketTitleWord} variants={marketTitleWordVariants} transition={reduceMotion ? { duration: 0 } : undefined}>are</motion.span>{' '}
                <motion.span className={styles.marketTitleWord} variants={marketTitleWordVariants} transition={reduceMotion ? { duration: 0 } : undefined}>you</motion.span>
              </span>
              <span className={`${styles.marketTitleLine} ${styles.marketTitleLineItalic}`} aria-hidden="true">
                <motion.span className={styles.marketTitleWord} variants={marketTitleWordVariants} transition={reduceMotion ? { duration: 0 } : undefined}>shipping</motion.span>{' '}
                <motion.span className={styles.marketTitleWord} variants={marketTitleWordVariants} transition={reduceMotion ? { duration: 0 } : undefined}>to?</motion.span>
              </span>
            </motion.h2>
            <motion.p
              className={styles.marketIntro}
              initial={{ y: 7 }}
              whileInView={{ y: 0 }}
              viewport={{ once: true, amount: 0.4 }}
              transition={{ duration: reduceMotion ? 0 : 0.62, delay: reduceMotion ? 0 : 1, ease: [0.22, 1, 0.36, 1] }}
            >
              Pick your country to see how an order travels from our Tiruppur factory.
            </motion.p>
          </div>
          <p className={styles.countryKey}><span aria-hidden="true" /> Potential market</p>
        </div>

        <nav className={styles.continentNav} aria-label="Map continent selector">
          <button type="button" aria-pressed={activeContinent === 'WORLD'} className={`${styles.continentNavButton} ${activeContinent === 'WORLD' ? styles.continentNavButtonActive : ''}`} onClick={() => resetWorld()}>World</button>
          {CONTINENTS.map((continent) => <button key={continent} type="button" aria-pressed={activeContinent === continent} className={`${styles.continentNavButton} ${activeContinent === continent ? styles.continentNavButtonActive : ''}`} onClick={() => selectContinent(continent)}>{continent}</button>)}
        </nav>

        <div className={styles.explorerStage}>
          <figure className={styles.mapPanel}>
            <div className={styles.mapHeader}>
              <div><span className={styles.mapEyebrow}>Geographic view</span><p className={styles.mapTitle}>{activeContinent === 'WORLD' ? 'World market geography' : `${activeContinent} market geography`}</p></div>
              <span className={styles.mapDataBadge}><Globe2 aria-hidden="true" /> Natural Earth boundaries</span>
            </div>
            <div ref={mapCanvasRef} className={styles.mapCanvas}>
              <InteractiveCountryMap
                selectedCode={selectedCode}
                activeContinent={activeContinent}
                features={countryFeatures}
                wrapCenterX={wrapCenterX}
                viewportWidth={mapViewport.width}
                viewportHeight={mapViewport.height}
                cameraBounds={cameraBounds}
                worldBounds={worldBounds}
                cameraKey={cameraKey}
                reducedMotion={Boolean(reduceMotion)}
                routeMode={routeMode}
                markers={markers}
                journeyStops={journeyStops}
                onSelectCountry={(feature) => chooseCountry(feature)}
                onSelectContinent={selectContinent}
                onResetWorld={() => resetWorld()}
                onSelectStage={selectMapStage}
                onRouteModeChange={setRouteMode}
              >
                {routeChildren}
              </InteractiveCountryMap>
            </div>
          </figure>

          <aside className={styles.marketSpotlight} aria-label={selectedFeature ? `Shipment details for ${selectedName}` : 'Shipment details'}>
            <div className={styles.countryPanelFrame}>
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={`${selectedFeature ? selectedCode : 'empty'}:${routeMode}`}
                  className={styles.countryPanelBody}
                  initial={reduceMotion ? false : { opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={reduceMotion ? undefined : { opacity: 0 }}
                  transition={{ duration: reduceMotion ? 0 : 0.15 }}
                >
                  <header className={styles.shipmentPanelHeader}>
                    <div className={styles.shipmentPanelIdentity}>
                      {selectedFeature
                        ? <span className={styles.shipmentPanelFlagEmoji} aria-hidden="true">{flagEmoji(selectedCode) || '🌐'}</span>
                        : <span className={styles.shipmentPanelFlagPlaceholder} aria-hidden="true"><Globe2 /></span>}
                      <div className={styles.countryPanelIdentityCopy}>
                        {selectedFeature && <p className={styles.countryPanelContinent}>{selectedContinent}</p>}
                        <h3 id="market-profile-title" className={styles.countryPanelTitle}>{selectedFeature ? selectedName : 'Pick a country on the map'}</h3>
                      </div>
                    </div>
                    <button
                      type="button"
                      className={styles.copyCountryLink}
                      onClick={() => void copyCountryLink()}
                      disabled={!selectedFeature}
                      aria-label={copiedLink ? 'Country link copied' : 'Copy link'}
                      title={copiedLink ? 'Copied' : 'Copy link'}
                    >
                      {copiedLink ? <Check aria-hidden="true" /> : <Copy aria-hidden="true" />}
                    </button>
                  </header>

                  <div className={styles.spotlightScroll}>
                    <div className={styles.spotlightContent}>
                      {(isReviewCountry || isRestrictedCountry || isDomesticCountry) && statusMessage && (
                        <div className={styles.routeDataNotice} role="status">
                          <strong>{statusMessage.title}</strong>
                          {statusMessage.body && <span>{statusMessage.body}</span>}
                        </div>
                      )}

                      {selectedFeature && !isReviewCountry && !isRestrictedCountry && !isDomesticCountry && (
                        <>
                          <h4 className={styles.countrySubheading}>At a glance</h4>
                          <div className={styles.countryMetrics} aria-label="Shipping details at a glance">
                            <div className={styles.countryMetric}>
                              <strong className={seaTransitLabel ? styles.countryMetricValue : styles.countryMetricMissing}>{seaTransitLabel ?? 'Route details on request'}</strong>
                              <span>Sea transit</span>
                              <small>Indicative, port to port. {globalData.transitBasis.sea}</small>
                              {lane?.sea.routingNote && <small>{lane.sea.routingNote}</small>}
                              {!seaTransitLabel && whatsappNumber && <small className={styles.confirmOnWhatsApp}>Confirm on WhatsApp</small>}
                            </div>
                            <div className={styles.countryMetric}>
                              <strong className={airTransitLabel ? styles.countryMetricValue : styles.countryMetricMissing}>{airTransitLabel ?? 'Route details on request'}</strong>
                              <span>Air transit</span>
                              <small>Indicative, airport to airport. {globalData.transitBasis.air}</small>
                              {!airTransitLabel && whatsappNumber && <small className={styles.confirmOnWhatsApp}>Confirm on WhatsApp</small>}
                            </div>
                            <div className={styles.countryMetric}>
                              <strong className={productionLeadTimeLabel ? styles.countryMetricValue : styles.countryMetricMissing}>{productionLeadTimeLabel ?? '—'}</strong>
                              <span>Production lead time</span>
                              {globalData.production.basis && <small>{globalData.production.basis}</small>}
                              {!productionLeadTimeLabel && whatsappNumber && <small className={styles.confirmOnWhatsApp}>Confirm on WhatsApp</small>}
                            </div>
                            <div className={styles.countryMetric}>
                              <strong className={distanceLabel ? styles.countryMetricValue : styles.countryMetricMissing}>{distanceLabel ?? 'Route details on request'}</strong>
                              <span>Approx. distance</span>
                              {!distanceLabel && whatsappNumber && <small className={styles.confirmOnWhatsApp}>Confirm on WhatsApp</small>}
                            </div>
                          </div>
                          <p className={styles.countryRouteSummary}>{routeData ? `Tiruppur to ${panelDestinationLabel}` : 'Route details on request'}</p>
                          <div className={styles.countryModeSwitch} role="group" aria-label="Choose shipping mode">
                            <button type="button" aria-pressed={routeMode === 'sea'} className={routeMode === 'sea' ? styles.countryModeActive : styles.countryModeButton} onClick={() => { setRouteMode('sea'); setSelectedStage('international-transport'); }}>
                              <Ship aria-hidden="true" /> <span>Sea</span>
                              <strong>{seaTransitLabel ?? 'Route details on request'}</strong>
                              <small>{countryRecord?.seaGateway?.name ?? 'Route details on request'}</small>
                              <small>Indicative, port to port. {globalData.transitBasis.sea}</small>
                              {lane?.sea.routingNote && <small>{lane.sea.routingNote}</small>}
                              {seaModeDetails && <small><strong>Best for:</strong> {seaModeDetails.bestFor}</small>}
                              {seaModeDetails && <small><strong>Relative cost:</strong> {seaModeDetails.relativeCost}</small>}
                            </button>
                            <button type="button" aria-pressed={routeMode === 'air'} className={routeMode === 'air' ? styles.countryModeActive : styles.countryModeButton} onClick={() => { setRouteMode('air'); setSelectedStage('international-transport'); }}>
                              <Plane aria-hidden="true" /> <span>Air</span>
                              <strong>{airTransitLabel ?? 'Route details on request'}</strong>
                              <small>{countryRecord?.airport?.name ?? 'Route details on request'}</small>
                              <small>Indicative, airport to airport. {globalData.transitBasis.air}</small>
                              {airModeDetails && <small><strong>Best for:</strong> {airModeDetails.bestFor}</small>}
                              {airModeDetails && <small><strong>Relative cost:</strong> {airModeDetails.relativeCost}</small>}
                            </button>
                          </div>
                          {(globalData.moq.note || countryRecord?.tradeAgreement) && <div className={styles.countryKeyNumbers}>
                            {globalData.moq.note && <p><strong>Minimum order:</strong> {globalData.moq.note}</p>}
                            {countryRecord?.tradeAgreement && <p><strong>Trade agreement:</strong> {countryRecord.tradeAgreement}. We provide the origin documents.</p>}
                          </div>}
                          {countryRecord?.altPorts?.length ? <p className={styles.countryBodyCopy}><strong>Also available:</strong> {countryRecord.altPorts.join(', ')}</p> : null}
                        </>
                      )}

                      {!isRestrictedCountry && !isDomesticCountry && <div className={styles.countryPaneTabs} role="tablist" aria-label="Country shipping information">
                        {availablePanes.map((pane, index) => (
                          <button
                            key={pane.id}
                            id={`country-tab-${pane.id}`}
                            type="button"
                            role="tab"
                            aria-selected={activeVisiblePane === pane.id}
                            aria-controls={`country-pane-${pane.id}`}
                            tabIndex={activeVisiblePane === pane.id ? 0 : -1}
                            className={activeVisiblePane === pane.id ? styles.countryPaneTabActive : styles.countryPaneTab}
                            onClick={() => setActivePane(pane.id)}
                            onKeyDown={(event) => handlePaneTabKeyDown(event, index)}
                          >
                            {pane.label}
                          </button>
                        ))}
                      </div>}

                      {!isRestrictedCountry && !isDomesticCountry && availablePanes.map((pane) => (
                        <section
                          key={pane.id}
                          id={`country-pane-${pane.id}`}
                          className={styles.countryPane}
                          role="tabpanel"
                          aria-labelledby={`country-tab-${pane.id}`}
                          tabIndex={activeVisiblePane === pane.id ? 0 : -1}
                          hidden={activeVisiblePane !== pane.id}
                        >
                          {pane.id === 'journey' && (routeData ? (
                            <ol className={styles.journeySteps} aria-label={`Journey from Tiruppur to ${selectedName}`}>
                              {journeySteps.map((step, index) => (
                                <li key={step.id} className={styles.journeyStep}>
                                  <span className={styles.journeyMarker} aria-hidden="true">{index + 1}</span>
                                  <div className={styles.journeyStepCopy}>
                                    <div className={styles.journeyStepHeading}>
                                      <h4>{step.title}</h4>
                                      {step.duration && <span className={styles.journeyDuration}>{step.duration}</span>}
                                    </div>
                                    <p>{step.detail}</p>
                                    {getWhatsAppHref(step.title) && <a href={getWhatsAppHref(step.title)!} target="_blank" rel="noopener noreferrer" onClick={() => { selectMapStage(step.mapStage); trackWhatsAppClick(step.title); }}>Ask about this</a>}
                                  </div>
                                </li>
                              ))}
                            </ol>
                          ) : selectedFeature ? (
                            <div className={styles.routeDataNotice}><strong>Route details on request</strong></div>
                          ) : (
                            <div className={styles.quickPickPanel}>
                              <p>Choose a destination to see its route, or start with one of these countries.</p>
                              <div className={styles.quickCountryPicks}>
                                {PANEL_QUICK_COUNTRY_CODES.map((code) => {
                                  const feature = countryFeatures.find((item) => item.properties.alpha2 === code);
                                  if (!feature) return null;
                                  return <button key={code} type="button" onClick={() => chooseCountry(feature)}><span className={styles.countryFlagEmoji} aria-hidden="true">{flagEmoji(code) || '🌐'}</span><span>{feature.properties.name}</span></button>;
                                })}
                              </div>
                            </div>
                          ))}
                          {pane.id === 'terms' && renderTermsPane()}
                          {pane.id === 'documents' && renderDocumentsPane()}
                          {pane.id === 'questions' && renderQuestionsPane()}
                        </section>
                      ))}
                    </div>
                  </div>
                </motion.div>
              </AnimatePresence>

              {!isDomesticCountry && <footer className={styles.shipmentPanelActions}>
                {whatsappNumber && !isRestrictedCountry && <div className={styles.quickQuestionStrip} role="group" aria-label="Quick questions">
                  {['Transit time', 'Freight cost', 'Documents', 'Samples', 'Minimum order', 'Shipping terms'].map((topic) => (
                    <a key={topic} href={getWhatsAppHref(topic)!} target="_blank" rel="noopener noreferrer" className={styles.quickQuestionChip} onClick={() => trackWhatsAppClick(topic)}>{topic}</a>
                  ))}
                </div>}
                <div className={styles.shipmentPanelActionButtons}>
                  {whatsappNumber && <a href={getWhatsAppHref('General shipping question')!} target="_blank" rel="noopener noreferrer" className={styles.shipmentWhatsAppButton} onClick={() => trackWhatsAppClick('General shipping question')}><MessageCircle aria-hidden="true" /> Chat on WhatsApp</a>}
                  {(!isRestrictedCountry || !whatsappNumber) && <a href={countryQuoteHref} className={styles.shipmentQuoteButton}>Request a formal quote</a>}
                </div>
                {globalData.contact.replyHours !== null && <p className={styles.shipmentReplyHours}>Usually replies within {globalData.contact.replyHours} hours</p>}
              </footer>}
            </div>
          </aside>
        </div>

        <p className={styles.marketDisclaimer}>Selectable markets are for exploration and do not indicate confirmed Fashion Knits customers, orders or export destinations.</p>
      </div>
    </section>
  );
}
