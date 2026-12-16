import type { ChecklistItem, Expense, Place, Trip } from '../../db';
import { formatDateRangePreference } from '../../db/settingsStorage';
import { formatCurrency, getTripDurationDays, resolveCoverThemeColor } from '../trips/tripCovers';
import { convertExpenseToDisplayCurrency } from '../expenses/expenseCategories';
import { calculateDistanceKm, hasValidCoordinates } from './mapMarkers';
import { getCategoryMeta } from './placeCategories';

export interface TripRecapSummary {
  tripName: string;
  destination: string;
  dateRangeLabel: string;
  totalDays: number;
  scheduledStopsCount: number;
  completedStopsCount: number;
  bookingsCount: number;
  packedCount: number;
  checklistTotal: number;
  routeDistanceKm: number;
  routeDistanceLabel: string;
  totalSpendLabel: string;
  hideBudget: boolean;
  topCategories: Array<{ label: string; count: number; color: string }>;
  highlightStops: Array<{ name: string; day: number; color: string }>;
  accentColor: string;
  timeZoneLabel?: string;
}

export function formatRecapDateRange(startDate: string, endDate: string): string {
  return formatDateRangePreference(startDate, endDate);
}

export function buildTripRecapSummary(params: {
  trip: Trip;
  places: Place[];
  expenses: Expense[];
  checklistItems: ChecklistItem[];
  displayCurrency: string;
  hideBudget?: boolean;
  timeZoneLabel?: string;
}): TripRecapSummary {
  const {
    trip,
    places,
    expenses,
    checklistItems,
    displayCurrency,
    hideBudget = false,
    timeZoneLabel,
  } = params;

  const totalDays = getTripDurationDays(trip.startDate, trip.endDate);
  const scheduled = places
    .filter((p) => p.day >= 1)
    .sort((a, b) => (a.day !== b.day ? a.day - b.day : a.order - b.order));
  const completedStopsCount = scheduled.filter((p) => p.status === 'completed').length;

  let routeDistanceKm = 0;
  for (let day = 1; day <= totalDays; day += 1) {
    const dayValid = scheduled.filter(
      (p) => p.day === day && hasValidCoordinates(p)
    );
    for (let i = 0; i < dayValid.length - 1; i += 1) {
      routeDistanceKm += calculateDistanceKm(dayValid[i], dayValid[i + 1]);
    }
  }

  const categoryCounts = new Map<string, { label: string; count: number; color: string }>();
  scheduled.forEach((p) => {
    const meta = getCategoryMeta(p.category);
    const existing = categoryCounts.get(p.category);
    if (existing) {
      existing.count += 1;
    } else {
      categoryCounts.set(p.category, {
        label: meta.label,
        count: 1,
        color: meta.color,
      });
    }
  });
  const topCategories = Array.from(categoryCounts.values())
    .sort((a, b) => b.count - a.count)
    .slice(0, 3);

  const totalSpent = hideBudget
    ? 0
    : expenses.reduce(
        (sum, exp) =>
          sum +
          convertExpenseToDisplayCurrency(
            exp.amount,
            exp.currency,
            trip,
            displayCurrency
          ),
        0
      );

  const highlightStops = scheduled
    .filter((p) => p.category !== 'flights' && p.category !== 'transit')
    .slice(0, 4)
    .map((p) => ({
      name: p.name,
      day: p.day,
      color: getCategoryMeta(p.category).color,
    }));

  const bookingsCount =
    (trip.documents?.length ?? 0) +
    places.filter(
      (p) =>
        p.category === 'flights' ||
        p.category === 'lodging' ||
        Boolean(p.flightDetails?.pnr || p.flightDetails?.bookingCode)
    ).length;

  const packedCount = checklistItems.filter((i) => i.completed).length;

  return {
    tripName: trip.name,
    destination: trip.destination.replace(/\s*\([^)]*\)/g, '').trim(),
    dateRangeLabel: formatRecapDateRange(trip.startDate, trip.endDate),
    totalDays,
    scheduledStopsCount: scheduled.length,
    completedStopsCount,
    bookingsCount,
    packedCount,
    checklistTotal: checklistItems.length,
    routeDistanceKm,
    routeDistanceLabel:
      routeDistanceKm >= 10
        ? `~${Math.round(routeDistanceKm)} km`
        : routeDistanceKm >= 1
          ? `~${routeDistanceKm.toFixed(1)} km`
          : routeDistanceKm > 0
            ? '< 1 km'
            : '0 km',
    totalSpendLabel: hideBudget
      ? 'Hidden'
      : formatCurrency(totalSpent, displayCurrency),
    hideBudget,
    topCategories,
    highlightStops,
    accentColor: resolveCoverThemeColor(trip.cover),
    timeZoneLabel,
  };
}

export function formatRecapShareText(summary: TripRecapSummary): string {
  const lines = [
    `${summary.tripName} — ${summary.destination}`,
    summary.dateRangeLabel ? `${summary.dateRangeLabel} (${summary.totalDays} days)` : `${summary.totalDays} days`,
    `• ${summary.scheduledStopsCount} stops planned · ${summary.routeDistanceLabel} mapped`,
  ];
  if (!summary.hideBudget) {
    lines.push(`• Total spend: ${summary.totalSpendLabel}`);
  }
  if (summary.highlightStops.length > 0) {
    lines.push(
      `• Highlights: ${summary.highlightStops.map((s) => s.name).join(', ')}`
    );
  }
  return lines.join('\n');
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

function wrapLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines: number
): string[] {
  const words = text.trim().split(/\s+/);
  const lines: string[] = [];
  let current = '';

  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (ctx.measureText(candidate).width <= maxWidth) {
      current = candidate;
    } else {
      if (current) lines.push(current);
      current = word;
      if (lines.length === maxLines - 1) break;
    }
  }
  if (current && lines.length < maxLines) {
    lines.push(current);
  }
  if (lines.length === maxLines && words.length > 0) {
    let last = lines[maxLines - 1];
    while (ctx.measureText(`${last}…`).width > maxWidth && last.length > 1) {
      last = last.slice(0, -1);
    }
    if (text.length > lines.join(' ').length) {
      lines[maxLines - 1] = `${last}…`;
    }
  }
  return lines;
}

export async function renderTripRecapPngBlob(
  summary: TripRecapSummary,
  mode: 'dark' | 'light'
): Promise<Blob | null> {
  const width = 1080;
  const height = 1350;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  const isDark = mode === 'dark';
  const bg = isDark ? '#000000' : '#F0F1F2';
  const cardBg = isDark ? '#1D1D1F' : '#FFFFFF';
  const tileBg = isDark ? '#2B2B2E' : '#F2F3F6';
  const textMain = isDark ? 'rgba(255,255,255,0.92)' : 'rgba(0,0,0,0.90)';
  const textSec = isDark ? 'rgba(255,255,255,0.58)' : 'rgba(0,0,0,0.56)';
  const divider = isDark ? 'rgba(255,255,255,0.16)' : 'rgba(0,0,0,0.10)';
  const accentHex = summary.accentColor.startsWith('#')
    ? summary.accentColor
    : isDark
      ? '#1A8CFF'
      : '#0080FF';
  const fontFamily = '"Plus Jakarta Sans", system-ui, -apple-system, sans-serif';

  // Canvas background
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, width, height);

  // Soft accent radial wash at top
  const wash = ctx.createRadialGradient(180, 140, 20, 280, 220, 780);
  wash.addColorStop(0, `${accentHex}${isDark ? '44' : '2E'}`);
  wash.addColorStop(1, 'transparent');
  ctx.fillStyle = wash;
  ctx.fillRect(0, 0, width, height);

  // Main Iris card container
  const pad = 64;
  const cardW = width - pad * 2;
  const cardH = height - pad * 2;
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.28)';
  ctx.shadowBlur = 42;
  ctx.shadowOffsetY = 16;
  drawRoundedRect(ctx, pad, pad, cardW, cardH, 44);
  ctx.fillStyle = cardBg;
  ctx.fill();
  ctx.restore();

  drawRoundedRect(ctx, pad, pad, cardW, cardH, 44);
  ctx.strokeStyle = divider;
  ctx.lineWidth = 2;
  ctx.stroke();

  // Inner top gradient accent bar
  ctx.save();
  drawRoundedRect(ctx, pad, pad, cardW, cardH, 44);
  ctx.clip();
  const topGrad = ctx.createLinearGradient(pad, pad, pad, pad + 320);
  topGrad.addColorStop(0, `${accentHex}${isDark ? '38' : '22'}`);
  topGrad.addColorStop(1, 'transparent');
  ctx.fillStyle = topGrad;
  ctx.fillRect(pad, pad, cardW, 320);
  ctx.restore();

  const innerX = pad + 56;
  const innerW = cardW - 112;
  let y = pad + 64;

  // Top badge pill: TRIP RECAP · N DAYS
  const badgeText = `TRIP RECAP · ${summary.totalDays} ${
    summary.totalDays === 1 ? 'DAY' : 'DAYS'
  }`;
  ctx.font = `700 22px ${fontFamily}`;
  const badgeMetrics = ctx.measureText(badgeText);
  const badgeW = badgeMetrics.width + 44;
  drawRoundedRect(ctx, innerX, y, badgeW, 50, 25);
  ctx.fillStyle = `${accentHex}${isDark ? '33' : '1F'}`;
  ctx.fill();
  ctx.fillStyle = accentHex;
  ctx.textBaseline = 'middle';
  ctx.fillText(badgeText, innerX + 22, y + 26);

  y += 84;

  // Trip Title
  ctx.fillStyle = textMain;
  ctx.font = `800 56px ${fontFamily}`;
  ctx.textBaseline = 'top';
  const titleLines = wrapLines(ctx, summary.tripName, innerW, 2);
  titleLines.forEach((line) => {
    ctx.fillText(line, innerX, y);
    y += 68;
  });

  y += 10;

  // Destination & Dates
  ctx.fillStyle = textSec;
  ctx.font = `600 28px ${fontFamily}`;
  const metaParts = [summary.destination, summary.dateRangeLabel].filter(Boolean);
  const metaLines = wrapLines(ctx, metaParts.join('  ·  '), innerW, 2);
  metaLines.forEach((line) => {
    ctx.fillText(line, innerX, y);
    y += 38;
  });

  if (summary.timeZoneLabel) {
    y += 4;
    ctx.font = `600 22px ${fontFamily}`;
    ctx.fillStyle = accentHex;
    ctx.fillText(summary.timeZoneLabel, innerX, y);
    y += 34;
  }

  y += 34;

  // 2x2 Stat Tiles
  const tileGap = 24;
  const tileW = (innerW - tileGap) / 2;
  const tileH = 176;
  const statTiles = [
    {
      label: 'ITINERARY',
      value: `${summary.scheduledStopsCount}`,
      sub:
        summary.completedStopsCount > 0
          ? `${summary.completedStopsCount} completed`
          : summary.scheduledStopsCount === 1
            ? 'Planned stop'
            : 'Planned stops',
    },
    {
      label: 'DISTANCE MAPPED',
      value: summary.routeDistanceLabel,
      sub: `${summary.totalDays} itinerary ${summary.totalDays === 1 ? 'day' : 'days'}`,
    },
    {
      label: summary.hideBudget ? 'BUDGET' : 'TOTAL SPEND',
      value: summary.totalSpendLabel,
      sub: summary.hideBudget ? 'Viewer restricted' : 'Trip expense total',
    },
    {
      label: 'WALLET & PACKING',
      value:
        summary.checklistTotal > 0
          ? `${summary.packedCount}/${summary.checklistTotal}`
          : `${summary.bookingsCount}`,
      sub:
        summary.checklistTotal > 0
          ? `Packed · ${summary.bookingsCount} bookings`
          : 'Saved bookings',
    },
  ];

  statTiles.forEach((tile, idx) => {
    const col = idx % 2;
    const row = Math.floor(idx / 2);
    const tx = innerX + col * (tileW + tileGap);
    const ty = y + row * (tileH + tileGap);

    drawRoundedRect(ctx, tx, ty, tileW, tileH, 28);
    ctx.fillStyle = tileBg;
    ctx.fill();

    ctx.fillStyle = textSec;
    ctx.font = `700 18px ${fontFamily}`;
    ctx.fillText(tile.label, tx + 28, ty + 26);

    ctx.fillStyle = textMain;
    ctx.font = `800 44px ${fontFamily}`;
    let displayVal = tile.value;
    while (ctx.measureText(displayVal).width > tileW - 56 && displayVal.length > 4) {
      displayVal = `${displayVal.slice(0, -2)}…`;
    }
    ctx.fillText(displayVal, tx + 28, ty + 62);

    ctx.fillStyle = textSec;
    ctx.font = `500 21px ${fontFamily}`;
    ctx.fillText(tile.sub, tx + 28, ty + 124);
  });

  y += tileH * 2 + tileGap + 36;

  // Highlights section
  if (summary.highlightStops.length > 0) {
    ctx.fillStyle = textSec;
    ctx.font = `700 19px ${fontFamily}`;
    ctx.fillText('TRIP HIGHLIGHTS', innerX, y);
    y += 38;

    const rowsH = summary.highlightStops.length * 64 + 16;
    drawRoundedRect(ctx, innerX, y, innerW, rowsH, 28);
    ctx.fillStyle = tileBg;
    ctx.fill();

    summary.highlightStops.forEach((stop, idx) => {
      const ry = y + 22 + idx * 64;
      ctx.beginPath();
      ctx.arc(innerX + 36, ry + 18, 9, 0, Math.PI * 2);
      ctx.fillStyle = stop.color;
      ctx.fill();

      ctx.fillStyle = textMain;
      ctx.font = `700 25px ${fontFamily}`;
      const stopName = wrapLines(ctx, stop.name, innerW - 180, 1)[0] ?? stop.name;
      ctx.fillText(stopName, innerX + 64, ry + 4);

      ctx.fillStyle = textSec;
      ctx.font = `700 20px ${fontFamily}`;
      const dayTag = `Day ${stop.day}`;
      const dayWidth = ctx.measureText(dayTag).width;
      ctx.fillText(dayTag, innerX + innerW - 28 - dayWidth, ry + 7);
    });
  }

  // Footer
  const footerY = pad + cardH - 62;
  ctx.fillStyle = divider;
  ctx.fillRect(innerX, footerY - 24, innerW, 1.5);
  ctx.fillStyle = textSec;
  ctx.font = `700 19px ${fontFamily}`;
  ctx.fillText('TRIPMATE · OFFLINE-FIRST TRAVEL PLANNER', innerX, footerY);

  return new Promise((resolve) => {
    canvas.toBlob((blob) => resolve(blob), 'image/png', 1.0);
  });
}
