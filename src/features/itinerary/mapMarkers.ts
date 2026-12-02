import type { Place } from '../../db';

export function hasValidCoordinates(place: Place): boolean {
  return (
    Number.isFinite(place.lat) &&
    Number.isFinite(place.lng) &&
    (place.lat !== 0 || place.lng !== 0)
  );
}
