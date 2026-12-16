import type { Place } from '../../db';

export function hasValidCoordinates(place: Place): boolean {
  return (
    Number.isFinite(place.lat) &&
    Number.isFinite(place.lng) &&
    (place.lat !== 0 || place.lng !== 0)
  );
}

export type TravelLegMode = 'walk' | 'transit' | 'flight';

export interface TravelLegEstimate {
  distanceKm: number;
  distanceLabel: string;
  durationLabel: string;
  mode: TravelLegMode;
}

export function calculateDistanceKm(
  from: { lat: number; lng: number },
  to: { lat: number; lng: number }
): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const earthRadiusKm = 6371;
  const dLat = toRad(to.lat - from.lat);
  const dLng = toRad(to.lng - from.lng);
  const lat1 = toRad(from.lat);
  const lat2 = toRad(to.lat);

  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) * Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  const dist = earthRadiusKm * c;
  return Number.isFinite(dist) ? dist : 0;
}

function formatDurationMinutes(totalMinutes: number): string {
  const rounded = Math.max(1, Math.round(totalMinutes));
  if (rounded < 60) {
    return `${rounded} min`;
  }
  const hours = Math.floor(rounded / 60);
  const mins = rounded % 60;
  return mins === 0 ? `${hours}h` : `${hours}h ${mins}m`;
}

export function estimateTravelLeg(from: Place, to: Place): TravelLegEstimate {
  const straightKm = calculateDistanceKm(from, to);

  if (from.category === 'flights' || to.category === 'flights' || straightKm > 180) {
    const distanceLabel =
      straightKm < 1 ? '< 1 km' : `~${Math.round(straightKm)} km`;
    const mins = (straightKm / 750) * 60 + 20;
    return {
      distanceKm: straightKm,
      distanceLabel,
      durationLabel: `${formatDurationMinutes(mins)} flight`,
      mode: 'flight',
    };
  }

  // Apply realistic street-grid winding factor for local movement
  const routeKm = straightKm * 1.25;

  if (routeKm < 0.05) {
    return {
      distanceKm: routeKm,
      distanceLabel: '< 50 m',
      durationLabel: '1 min walk',
      mode: 'walk',
    };
  }

  if (routeKm <= 1.2) {
    const meters = Math.round((routeKm * 1000) / 10) * 10;
    const distanceLabel =
      meters >= 1000 ? `${routeKm.toFixed(1)} km` : `${meters} m`;
    const mins = (routeKm / 4.5) * 60;
    return {
      distanceKm: routeKm,
      distanceLabel,
      durationLabel: `${formatDurationMinutes(mins)} walk`,
      mode: 'walk',
    };
  }

  const distanceLabel =
    routeKm >= 10 ? `~${Math.round(routeKm)} km` : `~${routeKm.toFixed(1)} km`;
  const speedKmh = routeKm > 25 ? 55 : 24;
  const mins = (routeKm / speedKmh) * 60 + 3;
  return {
    distanceKm: routeKm,
    distanceLabel,
    durationLabel: `~${formatDurationMinutes(mins)}`,
    mode: 'transit',
  };
}

