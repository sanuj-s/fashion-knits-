'use client';

import { useEffect, useMemo, useRef, useState, type KeyboardEvent as ReactKeyboardEvent, type ReactNode } from 'react';
import { select } from 'd3-selection';
import { easeCubicOut } from 'd3-ease';
import 'd3-transition';
import { zoom, zoomIdentity, type ZoomBehavior, type ZoomTransform } from 'd3-zoom';
import { motion } from 'motion/react';
import { Layers3, Maximize2, Minus, Plane, Plus, RotateCcw, Ship, X } from 'lucide-react';
import { CONTINENTS, type Continent } from './GlobalMarketsData';
import {
  getFeaturePath,
  getGeographicBounds,
  projectCoordinates,
  regionFromGeography,
  type CountryFeature,
  type MapBounds,
} from './marketGeography';
import type { FreightMode, RouteCoordinate } from './MapRouteData';
import styles from './GlobalExperience.module.css';

export type MapStage = 'manufacturing' | 'origin-road' | 'export-customs' | 'international-transport' | 'destination-gateway' | 'onward-road-rail' | 'import-customs' | 'final-delivery';

export type MapMarker = {
  name: string;
  code?: string;
  coordinate: RouteCoordinate;
  kind: 'factory' | 'port' | 'airport';
  stage: MapStage;
  mode?: FreightMode;
};

export type JourneyStop = { label: string; caption: string; coordinate: RouteCoordinate };

type InteractiveCountryMapProps = {
  selectedCode: string;
  activeContinent: Continent | 'WORLD';
  features: CountryFeature[];
  wrapCenterX: number;
  viewportWidth: number;
  viewportHeight: number;
  cameraBounds: MapBounds;
  worldBounds: MapBounds;
  cameraKey: string;
  reducedMotion: boolean;
  routeMode: FreightMode;
  markers: MapMarker[];
  journeyStops: JourneyStop[];
  children?: ReactNode;
  onSelectCountry: (feature: CountryFeature) => void;
  onSelectContinent: (continent: Continent) => void;
  onResetWorld: () => void;
  onSelectStage: (stage: MapStage) => void;
  onRouteModeChange: (mode: FreightMode) => void;
};

type TooltipState = { kind: 'country'; feature: CountryFeature } | { kind: 'marker'; marker: MapMarker } | null;

function flagEmoji(code: string) {
  if (!/^[A-Z]{2}$/i.test(code)) return '';
  const point = (letter: string) => 127397 + letter.toUpperCase().charCodeAt(0);
  return String.fromCodePoint(point(code[0]), point(code[1]));
}

function fitTransform(bounds: MapBounds, width: number, height: number, padding = 42): ZoomTransform {
  const safeWidth = Math.max(1, width);
  const safeHeight = Math.max(1, height);
  const dx = Math.max(12, bounds.maxX - bounds.minX);
  const dy = Math.max(12, bounds.maxY - bounds.minY);
  const inset = Math.max(12, Math.min(padding, safeWidth * 0.12, safeHeight * 0.12));
  const k = Math.max(0.01, Math.min((safeWidth - inset * 2) / dx, (safeHeight - inset * 2) / dy));
  return zoomIdentity.translate(safeWidth / 2 - ((bounds.minX + bounds.maxX) / 2) * k, safeHeight / 2 - ((bounds.minY + bounds.maxY) / 2) * k).scale(k);
}

function clampTransform(transform: ZoomTransform, minimum: number, maximum: number) {
  return zoomIdentity.translate(transform.x, transform.y).scale(Math.max(minimum, Math.min(maximum, transform.k)));
}

function featureInContinent(feature: CountryFeature, continent: Continent | 'WORLD') {
  if (continent === 'WORLD') return true;
  return feature.properties.continent === continent
    || (feature.properties.alpha2 === 'RU' && (continent === 'Europe' || continent === 'Asia'));
}

function isSelectableFeature(feature: CountryFeature) {
  return CONTINENTS.some((continent) => continent === feature.properties.continent)
    || feature.properties.alpha2 === 'RU';
}

export function InteractiveCountryMap({
  selectedCode,
  activeContinent,
  features,
  wrapCenterX,
  viewportWidth,
  viewportHeight,
  cameraBounds,
  worldBounds,
  cameraKey,
  reducedMotion,
  routeMode,
  markers,
  journeyStops,
  children,
  onSelectCountry,
  onSelectContinent,
  onResetWorld,
  onSelectStage,
  onRouteModeChange,
}: InteractiveCountryMapProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const zoomRef = useRef<ZoomBehavior<SVGSVGElement, unknown> | null>(null);
  const transformRef = useRef<ZoomTransform>(zoomIdentity);
  const activeRef = useRef(false);
  const targetRef = useRef({ width: viewportWidth, height: viewportHeight, worldBounds });
  const callbacksRef = useRef({ onSelectCountry, onSelectContinent });
  const velocityRef = useRef({ x: 0, y: 0, time: 0 });
  const journeyTokenRef = useRef(0);
  const [camera, setCamera] = useState<ZoomTransform>(zoomIdentity);
  const [mapActive, setMapActive] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [hovered, setHovered] = useState<TooltipState>(null);
  const [tooltipPosition, setTooltipPosition] = useState({ x: 0, y: 0 });
  const [search, setSearch] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);
  const [layersOpen, setLayersOpen] = useState(false);
  const [countryNamesVisible, setCountryNamesVisible] = useState(true);
  const [portsVisible, setPortsVisible] = useState(true);
  const [airportsVisible, setAirportsVisible] = useState(true);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [journeyCaption, setJourneyCaption] = useState('');
  const [journeyPlaying, setJourneyPlaying] = useState(false);
  const [journeyWorldView, setJourneyWorldView] = useState(false);

  const safeWidth = Math.max(1, viewportWidth);
  const safeHeight = Math.max(1, viewportHeight);
  activeRef.current = mapActive;
  targetRef.current = { width: safeWidth, height: safeHeight, worldBounds };
  callbacksRef.current = { onSelectCountry, onSelectContinent };

  const projectedFeatures = useMemo(() => features.map((feature) => ({
    feature,
    path: getFeaturePath(feature, wrapCenterX),
    bounds: getGeographicBounds([feature], undefined, wrapCenterX, feature.properties.alpha2 || feature.id),
  })), [features, wrapCenterX]);

  const visibleSuggestions = useMemo(() => {
    const query = search.trim().toLocaleLowerCase();
    if (!query) return [];
    return features.filter((feature) => isSelectableFeature(feature) && feature.properties.name.toLocaleLowerCase().includes(query)).slice(0, 7);
  }, [features, search]);

  const displayContinent = journeyWorldView ? 'WORLD' : activeContinent;

  const labelFeatures = useMemo(() => {
    if (!countryNamesVisible) return new Set<string>();
    const candidates = projectedFeatures
      .filter(({ feature, bounds }) => featureInContinent(feature, displayContinent) && bounds)
      .map(({ feature, bounds }) => {
        const [longitude, latitude] = feature.properties.label;
        const point = projectCoordinates(latitude, longitude, wrapCenterX);
        const screenX = camera.x + point.x * camera.k;
        const screenY = camera.y + point.y * camera.k;
        const projectedArea = (bounds!.maxX - bounds!.minX) * (bounds!.maxY - bounds!.minY) * camera.k * camera.k;
        const labelWidth = Math.max(24, feature.properties.name.length * 5.8 + 8);
        return { feature, screenX, screenY, projectedArea, labelWidth };
      })
      .filter(({ projectedArea, feature }) => projectedArea > 1450 || feature.properties.alpha2 === selectedCode)
      .sort((a, b) => b.projectedArea - a.projectedArea);
    const occupied: Array<{ x: number; y: number; width: number; height: number }> = [];
    const visible = new Set<string>();
    for (const candidate of candidates) {
      const box = { x: candidate.screenX - candidate.labelWidth / 2, y: candidate.screenY - 7, width: candidate.labelWidth, height: 14 };
      if (box.x < 2 || box.y < 2 || box.x + box.width > safeWidth - 2 || box.y + box.height > safeHeight - 2) continue;
      const overlaps = occupied.some((other) => box.x < other.x + other.width + 4 && box.x + box.width + 4 > other.x && box.y < other.y + other.height + 4 && box.y + box.height + 4 > other.y);
      if (overlaps) continue;
      occupied.push(box);
      visible.add(candidate.feature.id);
    }
    return visible;
  }, [camera, countryNamesVisible, displayContinent, projectedFeatures, safeHeight, safeWidth, selectedCode, wrapCenterX]);

  const markerPoints = useMemo(() => markers.map((marker) => ({
    marker,
    point: projectCoordinates(marker.coordinate[1], marker.coordinate[0], wrapCenterX),
  })), [markers, wrapCenterX]);

  useEffect(() => {
    const svg = svgRef.current;
    if (!svg) return;
    const behavior = zoom<SVGSVGElement, unknown>()
      .scaleExtent([0.05, 32])
      .extent(() => [[0, 0], [targetRef.current.width, targetRef.current.height]])
      .clickDistance(6)
      .filter((event: Event & { touches?: TouchList; deltaX?: number; deltaY?: number }) => {
        if ((event.type === 'touchstart' || event.type === 'touchmove') && event.touches && event.touches.length < 2) return false;
        if (event.type === 'wheel') {
          if (!activeRef.current) return false;
          const deltaX = event.deltaX ?? 0;
          const deltaY = event.deltaY ?? 0;
          if (Math.abs(deltaX) > Math.max(12, Math.abs(deltaY) * 1.12)) {
            event.preventDefault();
            const current = transformRef.current;
            select(svg).call(behavior.translateBy, -deltaX / Math.max(current.k, 0.01), -deltaY / Math.max(current.k, 0.01));
            return false;
          }
        }
        return !('button' in event) || (event as MouseEvent).button === 0;
      })
      .on('start.fashion-knits', (event) => {
        if (event.sourceEvent && !['wheel', 'keydown'].includes(event.sourceEvent.type)) {
          velocityRef.current = { x: 0, y: 0, time: performance.now() };
          setDragging(true);
          setHovered(null);
        }
      })
      .on('zoom.fashion-knits', (event) => {
        const now = performance.now();
        const previous = velocityRef.current;
        const elapsed = Math.max(8, now - previous.time);
        velocityRef.current = {
          x: (event.transform.x - previous.x) / elapsed,
          y: (event.transform.y - previous.y) / elapsed,
          time: now,
        };
        transformRef.current = event.transform;
        setCamera(event.transform);
      })
      .on('end.fashion-knits', (event) => {
        setDragging(false);
        if (event.sourceEvent?.type !== 'mouseup' || reducedMotion) return;
        const velocity = velocityRef.current;
        if (Math.hypot(velocity.x, velocity.y) < 0.24) return;
        select(svg).interrupt().transition().duration(440).ease(easeCubicOut)
          .call(behavior.translateBy, velocity.x * 260 / Math.max(transformRef.current.k, 0.01), velocity.y * 260 / Math.max(transformRef.current.k, 0.01));
      });

    zoomRef.current = behavior;
    select(svg).call(behavior);
    select(svg).on('dblclick.zoom', null);
    return () => { select(svg).interrupt(); select(svg).on('.zoom', null); };
  }, [reducedMotion]);

  useEffect(() => {
    const svg = svgRef.current;
    const behavior = zoomRef.current;
    if (!svg || !behavior) return;
    const fitWorld = fitTransform(worldBounds, safeWidth, safeHeight, 36);
    const min = Math.max(0.035, fitWorld.k * 0.72);
    const max = Math.max(8, fitWorld.k * 26);
    behavior
      .scaleExtent([min, max])
      .extent([[0, 0], [safeWidth, safeHeight]])
      .translateExtent([[worldBounds.minX, worldBounds.minY], [worldBounds.maxX, worldBounds.maxY]]);
  }, [safeHeight, safeWidth, worldBounds]);

  useEffect(() => {
    const svg = svgRef.current;
    const behavior = zoomRef.current;
    if (!svg || !behavior) return;
    const target = clampTransform(fitTransform(cameraBounds, safeWidth, safeHeight, 42), Math.max(0.035, fitTransform(worldBounds, safeWidth, safeHeight, 36).k * 0.72), Math.max(8, fitTransform(worldBounds, safeWidth, safeHeight, 36).k * 26));
    const duration = reducedMotion ? 0 : cameraKey === 'initial' ? 0 : 960;
    select(svg).interrupt().transition().duration(duration).ease(easeCubicOut).call(behavior.transform, target);
  }, [cameraBounds, cameraKey, reducedMotion, safeHeight, safeWidth, worldBounds]);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const onPointerDown = (event: PointerEvent) => {
      if (!root.contains(event.target as Node)) {
        setMapActive(false);
        activeRef.current = false;
        setHovered(null);
      }
    };
    const onKeyDown = (event: globalThis.KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMapActive(false);
        activeRef.current = false;
        setHovered(null);
        setLayersOpen(false);
        setSearchOpen(false);
      }
    };
    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, []);

  useEffect(() => {
    const handleFullscreen = () => setIsFullscreen(Boolean(rootRef.current && document.fullscreenElement === rootRef.current));
    document.addEventListener('fullscreenchange', handleFullscreen);
    return () => document.removeEventListener('fullscreenchange', handleFullscreen);
  }, []);

  useEffect(() => () => { journeyTokenRef.current += 1; }, []);

  function activateMap() {
    activeRef.current = true;
    setMapActive(true);
  }

  function zoomTo(transform: ZoomTransform, duration: number) {
    const svg = svgRef.current;
    const behavior = zoomRef.current;
    if (!svg || !behavior) return Promise.resolve();
    const transition = select(svg).interrupt().transition().duration(reducedMotion ? 0 : duration).ease(easeCubicOut).call(behavior.transform, transform);
    return transition.end().catch(() => undefined);
  }

  function zoomToPoint(coordinate: RouteCoordinate, scale: number, duration: number) {
    const point = projectCoordinates(coordinate[1], coordinate[0], wrapCenterX);
    const target = zoomIdentity.translate(safeWidth / 2 - point.x * scale, safeHeight / 2 - point.y * scale).scale(scale);
    return zoomTo(target, duration);
  }

  async function playJourney() {
    if (journeyStops.length < 2) return;
    const token = ++journeyTokenRef.current;
    setJourneyPlaying(true);
    activateMap();
    const worldFit = fitTransform(worldBounds, safeWidth, safeHeight, 36);
    setJourneyWorldView(true);
    await zoomTo(worldFit, 720);
    const scale = Math.min(Math.max(worldFit.k * 3.7, fitTransform(cameraBounds, safeWidth, safeHeight, 42).k * 0.68), worldFit.k * 11);
    for (const stop of journeyStops) {
      if (journeyTokenRef.current !== token) return;
      setJourneyCaption(stop.caption);
      await zoomToPoint(stop.coordinate, scale, 1200);
    }
    if (journeyTokenRef.current !== token) return;
    setJourneyCaption('Arriving in your market');
    await zoomTo(fitTransform(cameraBounds, safeWidth, safeHeight, 42), 760);
    if (journeyTokenRef.current === token) {
      setJourneyWorldView(false);
      setJourneyCaption('');
      setJourneyPlaying(false);
    }
  }

  async function skipJourney() {
    journeyTokenRef.current += 1;
    setJourneyCaption('Returning to the country view');
    await zoomTo(fitTransform(cameraBounds, safeWidth, safeHeight, 42), 480);
    setJourneyWorldView(false);
    setJourneyCaption('');
    setJourneyPlaying(false);
  }

  function zoomBy(factor: number) {
    const svg = svgRef.current;
    const behavior = zoomRef.current;
    if (!svg || !behavior) return;
    activateMap();
    select(svg).transition().duration(reducedMotion ? 0 : 320).ease(easeCubicOut).call(behavior.scaleBy, factor, [safeWidth / 2, safeHeight / 2]);
  }

  function resetView() {
    activateMap();
    void zoomTo(fitTransform(cameraBounds, safeWidth, safeHeight, 42), 620);
  }

  async function toggleFullscreen() {
    const fullscreenTarget = rootRef.current;
    if (!fullscreenTarget) return;
    try {
      if (document.fullscreenElement === fullscreenTarget) await document.exitFullscreen();
      else await fullscreenTarget.requestFullscreen();
    } catch {
      setIsFullscreen(false);
    }
  }

  function handleMapKeyDown(event: ReactKeyboardEvent<SVGSVGElement>) {
    if (event.key === 'Escape') {
      setMapActive(false);
      activeRef.current = false;
      return;
    }
    if (event.key === 'Home') {
      event.preventDefault();
      resetView();
      return;
    }
    if (event.key === '+' || event.key === '=') {
      event.preventDefault();
      zoomBy(1.28);
      return;
    }
    if (event.key === '-' || event.key === '_') {
      event.preventDefault();
      zoomBy(0.78);
      return;
    }
    const deltas: Record<string, [number, number]> = { ArrowLeft: [70, 0], ArrowRight: [-70, 0], ArrowUp: [0, 70], ArrowDown: [0, -70] };
    const delta = deltas[event.key];
    if (delta) {
      event.preventDefault();
      const svg = svgRef.current;
      const behavior = zoomRef.current;
      if (svg && behavior) select(svg).transition().duration(reducedMotion ? 0 : 220).call(behavior.translateBy, delta[0] / camera.k, delta[1] / camera.k);
    }
  }

  function handleCountryKeyDown(event: ReactKeyboardEvent<SVGPathElement>, feature: CountryFeature, selectable: CountryFeature[]) {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      if (activeContinent === 'WORLD') {
        const continent = CONTINENTS.find((item) => item === feature.properties.continent);
        if (continent) callbacksRef.current.onSelectContinent(continent);
      } else callbacksRef.current.onSelectCountry(feature);
      return;
    }
    if (!['ArrowRight', 'ArrowDown', 'ArrowLeft', 'ArrowUp', 'Home', 'End'].includes(event.key)) return;
    event.preventDefault();
    const current = selectable.findIndex((item) => item.id === feature.id);
    const next = event.key === 'Home' ? 0 : event.key === 'End' ? selectable.length - 1 : (current + (event.key === 'ArrowRight' || event.key === 'ArrowDown' ? 1 : -1) + selectable.length) % selectable.length;
    document.getElementById('market-country-' + selectable[next]?.id)?.focus();
  }

  const selectableFeatures = projectedFeatures.map(({ feature }) => feature).filter((feature) => isSelectableFeature(feature) && featureInContinent(feature, activeContinent));
  const showPortPins = selectedCode.length > 0 && portsVisible;
  const showAirportPins = selectedCode.length > 0 && airportsVisible;

  return (
    <div ref={rootRef} className={[styles.interactiveMap, isFullscreen ? styles.interactiveMapFullscreen : '', mapActive ? styles.interactiveMapActive : ''].filter(Boolean).join(' ')} onClick={(event) => {
      if (!(event.target instanceof Element) || !event.target.closest('button, input, summary, a')) activateMap();
    }}>
      {features.length === 0 && <>
        <img src="/assets/export/world-map.svg" alt="" aria-hidden="true" loading="eager" className={styles.worldMapFallback} />
        <div className={styles.mapLoading} role="status">Loading country boundaries…</div>
      </>}
      <svg
        ref={svgRef}
        viewBox={`0 0 ${safeWidth} ${safeHeight}`}
        preserveAspectRatio="none"
        className={styles.countryMapSvg}
        role="group"
        tabIndex={0}
        aria-label={displayContinent === 'WORLD' ? 'World map. Select a continent or country.' : `${displayContinent} map. Focus a country, use arrow keys to browse, and press Enter to select.`}
        onKeyDown={handleMapKeyDown}
        onPointerDown={(event) => { if (event.pointerType === 'mouse') activateMap(); }}
      >
        <g transform={camera.toString()}>
          {projectedFeatures.map(({ feature, path }) => {
            const inRegion = featureInContinent(feature, displayContinent);
            const selected = selectedCode && (feature.properties.alpha2 === selectedCode || feature.id === selectedCode);
            const hoveredCountry = hovered?.kind === 'country' && hovered.feature.id === feature.id;
            const hoveredRegion = displayContinent === 'WORLD' && hovered?.kind === 'country' && featureInContinent(feature, (CONTINENTS.find((item) => item === hovered.feature.properties.continent) ?? 'Europe') as Continent);
            const selectable = isSelectableFeature(feature);
            const regionLabel = displayContinent === 'WORLD' ? (CONTINENTS.find((item) => item === feature.properties.continent) ?? 'International') : feature.properties.name;
            const focusTarget = selectedCode || selectableFeatures[0]?.id;
            const labelPoint = projectCoordinates(feature.properties.label[1], feature.properties.label[0], wrapCenterX);
            const labelOnScreen = labelFeatures.has(feature.id);
            const labelScale = 1 / Math.max(0.01, camera.k);
            return (
              <g key={feature.id}>
                <path
                  id={'market-country-' + feature.id}
                  d={path}
                  className={[
                    styles.countryShape,
                    activeContinent !== 'WORLD' && inRegion ? styles.countryShapeInContinent : '',
                    activeContinent !== 'WORLD' && !inRegion ? styles.countryShapeFaded : '',
                    selectedCode && !selected ? styles.countryShapeDimmed : '',
                    hoveredRegion ? styles.countryShapeHoveredContinent : '',
                    hoveredCountry ? styles.countryShapeHovered : '',
                    selected ? styles.countryShapeSelected : '',
                  ].filter(Boolean).join(' ')}
                  role={selectable ? 'button' : undefined}
                  tabIndex={selectable && inRegion && feature.id === focusTarget ? 0 : -1}
                  aria-label={selectable ? `${displayContinent === 'WORLD' ? `Open ${regionLabel}` : `Select ${feature.properties.name}`} (${feature.properties.alpha2 || feature.id})` : undefined}
                  aria-pressed={selectable && displayContinent !== 'WORLD' ? Boolean(selected) : undefined}
                  onPointerEnter={(event) => {
                    if (dragging) return;
                    const rect = rootRef.current?.getBoundingClientRect();
                    if (!rect) return;
                    setHovered({ kind: 'country', feature });
                    setTooltipPosition({ x: event.clientX - rect.left, y: event.clientY - rect.top });
                  }}
                  onPointerMove={(event) => {
                    if (dragging || !hovered || hovered.kind !== 'country' || hovered.feature.id !== feature.id) return;
                    const rect = rootRef.current?.getBoundingClientRect();
                    if (rect) setTooltipPosition({ x: event.clientX - rect.left, y: event.clientY - rect.top });
                  }}
                  onPointerLeave={() => setHovered(null)}
                  onFocus={() => setHovered({ kind: 'country', feature })}
                  onBlur={() => setHovered(null)}
                  onClick={() => {
                    if (!selectable) return;
                    activateMap();
                    if (displayContinent === 'WORLD') {
                      const continent = CONTINENTS.find((item) => item === feature.properties.continent);
                      if (continent) callbacksRef.current.onSelectContinent(continent);
                    } else callbacksRef.current.onSelectCountry(feature);
                  }}
                  onKeyDown={(event) => handleCountryKeyDown(event, feature, selectableFeatures)}
                />
                {labelOnScreen && (
                  <g transform={`translate(${labelPoint.x} ${labelPoint.y}) scale(${labelScale})`} className={selected ? styles.mapCountryLabelSelected : styles.mapCountryLabelGroup} aria-hidden="true">
                    <text className={styles.mapCountryLabel} y="3.5">{feature.properties.name}</text>
                  </g>
                )}
              </g>
            );
          })}

          {children}

          {(showPortPins || showAirportPins) && markerPoints.map(({ marker, point }) => {
            if ((marker.kind === 'port' && !showPortPins) || (marker.kind === 'airport' && !showAirportPins)) return null;
            const active = hovered?.kind === 'marker' && hovered.marker.name === marker.name;
            const reverse = 1 / Math.max(0.01, camera.k);
            const symbolPath = marker.kind === 'airport'
              ? 'M0 -8 L2 -2 L8 1 L7 3 L2 2 L1 8 L-1 8 L-2 2 L-7 3 L-8 1 L-2 -2 Z'
              : 'M-8 0 L8 0 L5 5 L-5 5 Z M-3 -1 L0 -7 L3 -1 M0 -7 L0 -9 M-8 7 Q-4 9 0 7 Q4 9 8 7';
            return (
              <g
                key={marker.name}
                transform={`translate(${point.x} ${point.y}) scale(${reverse})`}
                className={styles.mapGatewayMarker}
                role="button"
                tabIndex={0}
                aria-label={`${marker.kind === 'port' ? 'Port' : 'Airport'}: ${marker.name}`}
                onPointerEnter={(event) => {
                  const rect = rootRef.current?.getBoundingClientRect();
                  setHovered({ kind: 'marker', marker });
                  if (rect) setTooltipPosition({ x: event.clientX - rect.left, y: event.clientY - rect.top });
                }}
                onPointerLeave={() => setHovered(null)}
                onClick={(event) => { event.stopPropagation(); if (marker.mode && marker.mode !== routeMode) onRouteModeChange(marker.mode); onSelectStage(marker.stage); setHovered({ kind: 'marker', marker }); }}
                onKeyDown={(event) => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); if (marker.mode && marker.mode !== routeMode) onRouteModeChange(marker.mode); onSelectStage(marker.stage); setHovered({ kind: 'marker', marker }); } }}
              >
                <circle r="11" className={active ? styles.mapGatewayMarkerActive : ''} />
                <path d={symbolPath} />
              </g>
            );
          })}
        </g>
      </svg>

      <div className={styles.mapBreadcrumb} aria-label="Map location">
        {activeContinent === 'WORLD' ? <span>World</span> : <><button type="button" onClick={onResetWorld}>World</button><span aria-hidden="true">›</span><span aria-current="location">{activeContinent}</span></>}
      </div>

      <div className={styles.mapCountryPicker}>
        <label htmlFor="map-floating-country">Find a country</label>
        <input
          id="map-floating-country"
          type="search"
          value={search}
          autoComplete="off"
          aria-autocomplete="list"
          aria-expanded={searchOpen && visibleSuggestions.length > 0}
          aria-controls="map-country-suggestions"
          placeholder="Search all countries"
          onFocus={() => setSearchOpen(true)}
          onChange={(event) => { setSearch(event.currentTarget.value); setSearchOpen(true); }}
          onKeyDown={(event) => {
            if (event.key === 'Escape') { setSearchOpen(false); setSearch(''); }
            if (event.key === 'Enter' && visibleSuggestions[0]) { event.preventDefault(); onSelectCountry(visibleSuggestions[0]); setSearch(''); setSearchOpen(false); }
          }}
        />
        {searchOpen && visibleSuggestions.length > 0 && (
          <ul id="map-country-suggestions" role="listbox" aria-label="Country search results">
            {visibleSuggestions.map((feature) => <li key={feature.id} role="option" aria-selected={feature.properties.alpha2 === selectedCode}>
              <button type="button" onClick={() => { onSelectCountry(feature); setSearch(''); setSearchOpen(false); }}>
                <span className={styles.mapCountryFlagEmoji} aria-hidden="true">{flagEmoji(feature.properties.alpha2) || '🌐'}</span>
                <span>{feature.properties.name}</span><small>{feature.properties.alpha2 || '—'}</small>
              </button>
            </li>)}
          </ul>
        )}
      </div>

      <div className={styles.mapTopActions}>
        <div className={styles.routeModeSwitcher} role="group" aria-label="Choose freight mode">
          <button type="button" aria-pressed={routeMode === 'sea'} onClick={() => onRouteModeChange('sea')} className={routeMode === 'sea' ? styles.routeModeButtonActive : ''}><Ship aria-hidden="true" /><span>Sea</span></button>
          <button type="button" aria-pressed={routeMode === 'air'} onClick={() => onRouteModeChange('air')} className={routeMode === 'air' ? styles.routeModeButtonActive : ''}><Plane aria-hidden="true" /><span>Air</span></button>
        </div>
        <div className={styles.mapLayerControl}>
          <button type="button" aria-expanded={layersOpen} aria-label="Map layers" onClick={() => setLayersOpen((open) => !open)}><Layers3 aria-hidden="true" /><span>Layers</span></button>
          {layersOpen && <div className={styles.mapLayerMenu} role="group" aria-label="Map layers">
            <label><input type="checkbox" checked={countryNamesVisible} onChange={(event) => setCountryNamesVisible(event.currentTarget.checked)} /> Country names</label>
            <label><input type="checkbox" checked={portsVisible} onChange={(event) => setPortsVisible(event.currentTarget.checked)} /> Ports</label>
            <label><input type="checkbox" checked={airportsVisible} onChange={(event) => setAirportsVisible(event.currentTarget.checked)} /> Airports</label>
          </div>}
        </div>
      </div>

      {!mapActive && <div className={styles.mapZoomHint} aria-hidden="true">Click map to zoom</div>}
      {mapActive && <div className={styles.mapZoomHint} aria-live="polite">Esc or click outside to release map</div>}

      {hovered && !dragging && (
        <div className={styles.countryMapTooltip} style={{ left: `${Math.min(safeWidth - 126, Math.max(92, tooltipPosition.x + 8))}px`, top: `${Math.max(54, tooltipPosition.y - 6)}px` }} role="status">
          {hovered.kind === 'country' ? <>
            <span className={styles.mapTooltipFlagEmoji} aria-hidden="true">{flagEmoji(hovered.feature.properties.alpha2) || '🌐'}</span>
            <span><strong>{activeContinent === 'WORLD' ? (CONTINENTS.find((item) => item === hovered.feature.properties.continent) ?? hovered.feature.properties.name) : hovered.feature.properties.name}</strong><small>{hovered.feature.properties.name}</small></span>
          </> : <><span className={styles.mapTooltipIcon}>{hovered.marker.kind === 'port' ? '⚓' : '✈'}</span><span><strong>{hovered.marker.name}</strong><small>{hovered.marker.kind === 'port' ? 'Port' : 'Airport'}{hovered.marker.code ? ` · ${hovered.marker.code}` : ''}</small></span></>}
        </div>
      )}

      {journeyStops.length > 1 && selectedCode && (
        <div className={styles.mapJourneyControls}>
          {!journeyPlaying ? <button type="button" onClick={() => void playJourney()} aria-label="Play shipment journey">▶ <span>Play journey</span></button> : <>
            <p aria-live="polite">{journeyCaption}</p><button type="button" onClick={() => void skipJourney()}><X aria-hidden="true" /><span>Skip</span></button>
          </>}
        </div>
      )}

      <div className={styles.mapZoomControls} role="group" aria-label="Map controls">
        <button type="button" onClick={() => zoomBy(1.32)} aria-label="Zoom in"><Plus aria-hidden="true" /></button>
        <button type="button" onClick={() => zoomBy(0.76)} aria-label="Zoom out"><Minus aria-hidden="true" /></button>
        <button type="button" onClick={resetView} aria-label="Reset map view"><RotateCcw aria-hidden="true" /><span>Reset</span></button>
        <button type="button" onClick={() => void toggleFullscreen()} aria-label={isFullscreen ? 'Exit fullscreen map' : 'Open fullscreen map'}>{isFullscreen ? <X aria-hidden="true" /> : <Maximize2 aria-hidden="true" />}<span>{isFullscreen ? 'Exit' : 'Fullscreen'}</span></button>
      </div>
    </div>
  );
}
