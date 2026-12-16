import React from 'react';
import {
  Cloud,
  CloudFog,
  CloudLightning,
  CloudOff,
  CloudRain,
  CloudSun,
  RefreshCw,
  Snowflake,
  Sun,
} from 'lucide-react';
import { EL02Chip } from '../../components/glass';
import { getLocalISODate } from '../../utils/localDate';
import type { DayWeatherSummary, WeatherIconKind } from './destinationMeta';

export function renderWeatherIcon(
  kind: WeatherIconKind,
  size = 12
): React.ReactElement {
  switch (kind) {
    case 'sun':
      return <Sun size={size} strokeWidth={2.2} />;
    case 'cloud-sun':
      return <CloudSun size={size} strokeWidth={2.2} />;
    case 'rain':
      return <CloudRain size={size} strokeWidth={2.2} />;
    case 'storm':
      return <CloudLightning size={size} strokeWidth={2.2} />;
    case 'snow':
      return <Snowflake size={size} strokeWidth={2.2} />;
    case 'fog':
      return <CloudFog size={size} strokeWidth={2.2} />;
    case 'cloud':
    default:
      return <Cloud size={size} strokeWidth={2.2} />;
  }
}

export function isDateWithinForecastWindow(dateISO: string): boolean {
  if (!dateISO) return false;
  const minIso = getLocalISODate(-2);
  const maxIso = getLocalISODate(15);
  return dateISO >= minIso && dateISO <= maxIso;
}

interface WeatherChipProps {
  weather?: DayWeatherSummary;
  dateISO?: string;
  isOffline?: boolean;
  isRefreshing?: boolean;
  compact?: boolean;
  onRefresh?: () => void;
}

export const WeatherChip: React.FC<WeatherChipProps> = ({
  weather,
  dateISO,
  isOffline = false,
  isRefreshing = false,
  compact = false,
  onRefresh,
}) => {
  if (weather) {
    const precipText =
      !compact && weather.precipProb !== undefined && weather.precipProb >= 30
        ? ` · ${weather.precipProb}%`
        : '';

    const labelText = compact ? (
      <span className="tabular-nums">
        {weather.tempMaxC}°/{weather.tempMinC}°
      </span>
    ) : (
      <span className="tabular-nums">
        {weather.tempMaxC}° / {weather.tempMinC}° · {weather.label}
        {precipText}
      </span>
    );

    const tone = weather.icon === 'rain' || weather.icon === 'storm' ? 'neutral' : 'accent';
    const className =
      tone === 'accent' ? '!bg-[var(--tint)]' : '!bg-[var(--field)]';

    return (
      <EL02Chip
        tone={tone}
        className={className}
        icon={
          isRefreshing ? (
            <RefreshCw size={11} strokeWidth={2.2} className="animate-spin" />
          ) : (
            renderWeatherIcon(weather.icon, 12)
          )
        }
        label={labelText}
        onClick={onRefresh && !isOffline ? onRefresh : undefined}
        ariaLabel={
          isOffline
            ? `Cached forecast for ${weather.dateISO} (offline)`
            : `Tap to refresh forecast for ${weather.dateISO}`
        }
      />
    );
  }

  if (compact) return null;

  if (isRefreshing) {
    return (
      <EL02Chip
        tone="neutral"
        className="!bg-[var(--field)]"
        icon={<RefreshCw size={11} strokeWidth={2.2} className="animate-spin" />}
        label="Checking weather…"
      />
    );
  }

  const inWindow = dateISO ? isDateWithinForecastWindow(dateISO) : false;

  if (isOffline) {
    return (
      <EL02Chip
        tone="neutral"
        className="!bg-[var(--field)] opacity-80"
        icon={<CloudOff size={11} strokeWidth={2} />}
        label="Weather offline"
        ariaLabel="Connect to load optional daily forecast"
      />
    );
  }

  if (!inWindow) {
    return (
      <EL02Chip
        tone="neutral"
        className="!bg-[var(--field)] opacity-80"
        icon={<Cloud size={11} strokeWidth={2} />}
        label="16d forecast n/a"
        ariaLabel="Live forecast is available within 16 days of travel"
      />
    );
  }

  return (
    <EL02Chip
      tone="neutral"
      className="!bg-[var(--field)]"
      icon={<CloudSun size={12} strokeWidth={2} />}
      label="Check weather"
      onClick={onRefresh}
      ariaLabel="Fetch optional daily forecast"
    />
  );
};
