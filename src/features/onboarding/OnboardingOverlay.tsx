import React, { useEffect, useState } from 'react';
import {
  Calendar,
  CheckSquare,
  Cloud,
  Compass,
  Download,
  FileText,
  Globe,
  Hotel,
  MapPin,
  Navigation,
  Plane,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  TrainFront,
  TrendingUp,
  Utensils,
  Wallet,
} from 'lucide-react';
import { GlassButton, GlassCard } from '../../components/glass';

interface OnboardingStep {
  id: string;
  title: string;
  description: string;
  ctaLabel: string;
  heroIcon: React.ReactNode;
  chips: Array<{
    label: string;
    icon: React.ReactNode;
    positionClass: string;
  }>;
  features: Array<{
    title: string;
    detail: string;
    icon: React.ReactNode;
  }>;
}

const ONBOARDING_STEPS: OnboardingStep[] = [
  {
    id: 'welcome',
    title: 'Welcome to Tripmate',
    description:
      'Plan trips, map your stops and track every expense in one calm place.',
    ctaLabel: 'Continue',
    heroIcon: <Plane size={38} strokeWidth={2} />,
    chips: [
      {
        label: 'Day plans',
        icon: <Calendar size={14} strokeWidth={2} />,
        positionClass: 'top-5 left-5',
      },
      {
        label: 'Flights',
        icon: <Plane size={14} strokeWidth={2} />,
        positionClass: 'top-6 right-5',
      },
      {
        label: 'Stays',
        icon: <Hotel size={14} strokeWidth={2} />,
        positionClass: 'bottom-6 left-5',
      },
      {
        label: 'Packing',
        icon: <CheckSquare size={14} strokeWidth={2} />,
        positionClass: 'bottom-5 right-5',
      },
    ],
    features: [
      {
        title: 'Day-by-day timelines',
        detail: 'Keep flights, hotels, transit, and saved ideas neatly ordered.',
        icon: <Calendar size={17} strokeWidth={2} />,
      },
      {
        title: 'Packing & travel docs',
        detail: 'Check off bags and store booking references ready to copy.',
        icon: <FileText size={17} strokeWidth={2} />,
      },
      {
        title: 'Calm liquid glass UI',
        detail: 'Auto light, dusk, or AMOLED dark mode tuned for readability.',
        icon: <Sparkles size={17} strokeWidth={2} />,
      },
    ],
  },
  {
    id: 'itinerary',
    title: 'Build your itinerary',
    description:
      'Add places from Google Maps, organize each day effortlessly, and preview your route.',
    ctaLabel: 'Continue',
    heroIcon: <MapPin size={38} strokeWidth={2} />,
    chips: [
      {
        label: 'Places',
        icon: <MapPin size={14} strokeWidth={2} />,
        positionClass: 'top-5 left-5',
      },
      {
        label: 'Routes',
        icon: <Navigation size={14} strokeWidth={2} />,
        positionClass: 'top-6 right-5',
      },
      {
        label: 'Dining',
        icon: <Utensils size={14} strokeWidth={2} />,
        positionClass: 'bottom-6 left-5',
      },
      {
        label: 'Transit',
        icon: <TrainFront size={14} strokeWidth={2} />,
        positionClass: 'bottom-5 right-5',
      },
    ],
    features: [
      {
        title: 'Google Maps place search',
        detail: 'Resolve addresses and coordinates automatically as you add stops.',
        icon: <Compass size={17} strokeWidth={2} />,
      },
      {
        title: 'Numbered route markers',
        detail: 'Filter pins by single day, all trip days, or unscheduled ideas.',
        icon: <Navigation size={17} strokeWidth={2} />,
      },
      {
        title: 'Flexible day switching',
        detail: 'Move activities between days or reorder stops in one tap.',
        icon: <TrainFront size={17} strokeWidth={2} />,
      },
    ],
  },
  {
    id: 'budget',
    title: 'Track spending in any currency',
    description:
      'Log purchases abroad with custom exchange rates, category breakdowns, and live totals.',
    ctaLabel: 'Continue',
    heroIcon: <Wallet size={38} strokeWidth={2} />,
    chips: [
      {
        label: 'FX Rates',
        icon: <RefreshCw size={14} strokeWidth={2} />,
        positionClass: 'top-5 left-5',
      },
      {
        label: 'Multi-currency',
        icon: <Globe size={14} strokeWidth={2} />,
        positionClass: 'top-6 right-5',
      },
      {
        label: 'Daily spend',
        icon: <TrendingUp size={14} strokeWidth={2} />,
        positionClass: 'bottom-6 left-5',
      },
      {
        label: 'CSV export',
        icon: <Download size={14} strokeWidth={2} />,
        positionClass: 'bottom-5 right-5',
      },
    ],
    features: [
      {
        title: 'Instant FX conversion',
        detail: 'Enter JPY, EUR, MYR, or any code and see home-currency totals.',
        icon: <RefreshCw size={17} strokeWidth={2} />,
      },
      {
        title: 'Category & daily charts',
        detail: 'Spot spending patterns at a glance across categories and dates.',
        icon: <TrendingUp size={17} strokeWidth={2} />,
      },
      {
        title: 'Linked itinerary costs',
        detail: 'Add ticket or hotel costs right inside stops and stay synced.',
        icon: <Wallet size={17} strokeWidth={2} />,
      },
    ],
  },
  {
    id: 'offline',
    title: 'Yours, offline-first',
    description:
      'Your trips live safely on your device in IndexedDB, with optional Google cloud sync and JSON backups.',
    ctaLabel: 'Get started',
    heroIcon: <Cloud size={38} strokeWidth={2} />,
    chips: [
      {
        label: 'Offline ready',
        icon: <ShieldCheck size={14} strokeWidth={2} />,
        positionClass: 'top-5 left-5',
      },
      {
        label: 'Cloud sync',
        icon: <Cloud size={14} strokeWidth={2} />,
        positionClass: 'top-6 right-5',
      },
      {
        label: 'JSON backup',
        icon: <Download size={14} strokeWidth={2} />,
        positionClass: 'bottom-6 left-5',
      },
      {
        label: 'CSV sheets',
        icon: <FileText size={14} strokeWidth={2} />,
        positionClass: 'bottom-5 right-5',
      },
    ],
    features: [
      {
        title: 'Works without signal',
        detail: 'Browse itineraries, checklists, and expenses anywhere you roam.',
        icon: <ShieldCheck size={17} strokeWidth={2} />,
      },
      {
        title: 'Optional Google sign-in',
        detail: 'Keep every trip backed up and synced across phone and desktop.',
        icon: <Cloud size={17} strokeWidth={2} />,
      },
      {
        title: 'Full JSON & CSV portability',
        detail: 'Export your entire workspace or spreadsheet expenses anytime.',
        icon: <Download size={17} strokeWidth={2} />,
      },
    ],
  },
];

interface OnboardingOverlayProps {
  open: boolean;
  onComplete: () => void;
}

export const OnboardingOverlay: React.FC<OnboardingOverlayProps> = ({
  open,
  onComplete,
}) => {
  const [stepIndex, setStepIndex] = useState(0);

  useEffect(() => {
    if (open) {
      setStepIndex(0);
    }
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [open]);

  if (!open) return null;

  const step = ONBOARDING_STEPS[stepIndex] ?? ONBOARDING_STEPS[0];
  const isFirst = stepIndex === 0;
  const isLast = stepIndex === ONBOARDING_STEPS.length - 1;

  const handleContinue = () => {
    if (isLast) {
      onComplete();
    } else {
      setStepIndex((prev) => Math.min(ONBOARDING_STEPS.length - 1, prev + 1));
    }
  };

  const handleBack = () => {
    setStepIndex((prev) => Math.max(0, prev - 1));
  };

  const renderHeroCard = (compactPhone = false) => (
    <GlassCard
      padding="lg"
      className={[
        'relative flex items-center justify-center overflow-hidden',
        compactPhone ? 'h-[260px] w-full' : 'h-[400px] w-full',
      ].join(' ')}
    >
      {/* Accent circle icon */}
      <span
        className="w-24 h-24 rounded-full flex items-center justify-center shadow-lg transition-transform duration-300"
        style={{
          backgroundColor: 'var(--tm-accent)',
          color: 'var(--tm-on-accent)',
          boxShadow: '0 16px 40px var(--tm-accent-tint)',
        }}
      >
        {step.heroIcon}
      </span>

      {/* Four floating glass icon chips */}
      {step.chips.map((chip) => (
        <span
          key={chip.label}
          className={[
            'tm-glass-surface absolute inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-[12px] font-bold text-[var(--tm-text)] whitespace-nowrap',
            chip.positionClass,
          ].join(' ')}
        >
          <span className="text-[var(--tm-accent)] inline-flex items-center">
            {chip.icon}
          </span>
          <span>{chip.label}</span>
        </span>
      ))}
    </GlassCard>
  );

  const renderDots = () => (
    <div
      className="flex items-center justify-center min-[700px]:justify-start gap-2"
      role="tablist"
      aria-label="Onboarding steps"
    >
      {ONBOARDING_STEPS.map((s, idx) => {
        const active = idx === stepIndex;
        return (
          <button
            key={s.id}
            type="button"
            role="tab"
            aria-selected={active}
            aria-label={`Step ${idx + 1} of ${ONBOARDING_STEPS.length}`}
            onClick={() => setStepIndex(idx)}
            className="inline-flex items-center justify-center min-h-[44px] min-w-[28px] px-1 rounded-full cursor-pointer"
          >
            <span
              className={[
                'h-2 rounded-full transition-all duration-200',
                active
                  ? 'w-7 bg-[var(--tm-accent)]'
                  : 'w-2 bg-[var(--tm-text-secondary)]/35 hover:bg-[var(--tm-text-secondary)]/55',
              ].join(' ')}
            />
          </button>
        );
      })}
    </div>
  );

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={step.title}
      style={{
        paddingTop: 'max(16px, env(safe-area-inset-top))',
        paddingBottom: 'max(24px, env(safe-area-inset-bottom))',
      }}
      className="fixed inset-0 z-[1350] bg-[var(--tm-bg)] text-[var(--tm-text)] flex flex-col overflow-y-auto px-5 min-[700px]:px-8"
    >
      {/* Top Row: Skip Pill Top Right */}
      <div className="w-full max-w-[980px] mx-auto flex items-center justify-end pt-1 pb-3 shrink-0">
        <GlassButton variant="glass" size="sm" onClick={onComplete}>
          Skip
        </GlassButton>
      </div>

      {/* Phone Layout (< 700px) */}
      <div className="flex-1 flex flex-col justify-between gap-6 pb-2 min-[700px]:hidden">
        <div className="flex flex-col gap-6">
          {renderHeroCard(true)}

          <div className="flex flex-col gap-3 px-1">
            <h1
              className="text-[32px] font-extrabold leading-[1.12] tracking-[-0.03em] text-[var(--tm-text)]"
              style={{ fontFamily: 'var(--tm-font-heading)' }}
            >
              {step.title}
            </h1>
            <p className="text-[15px] font-medium text-[var(--tm-text-secondary)] leading-relaxed">
              {step.description}
            </p>
          </div>
        </div>

        <div className="flex flex-col gap-5 pt-2">
          {renderDots()}
          <GlassButton variant="primary" fullWidth onClick={handleContinue}>
            {step.ctaLabel}
          </GlassButton>
        </div>
      </div>

      {/* Tablet & Desktop Split Layout (>= 700px) */}
      <div className="hidden min-[700px]:flex flex-1 items-center justify-center py-4">
        <div className="w-full max-w-[980px] grid grid-cols-[minmax(0,1fr)_minmax(0,1.08fr)] gap-8 min-[1101px]:gap-12 items-center">
          {/* Left: Glass Hero Card */}
          <div className="min-w-0">{renderHeroCard(false)}</div>

          {/* Right: Step N of 4, Title, Description, 3 Feature Rows, Dots, Back / Continue */}
          <div className="flex flex-col gap-5 min-w-0">
            <div className="flex flex-col gap-2">
              <span className="tm-label text-[var(--tm-accent)]">
                Step {stepIndex + 1} of {ONBOARDING_STEPS.length}
              </span>
              <h1
                className="text-[32px] font-extrabold leading-[1.12] tracking-[-0.03em] text-[var(--tm-text)]"
                style={{ fontFamily: 'var(--tm-font-heading)' }}
              >
                {step.title}
              </h1>
              <p className="text-[15px] font-medium text-[var(--tm-text-secondary)] leading-relaxed">
                {step.description}
              </p>
            </div>

            <div className="flex flex-col gap-2.5">
              {step.features.map((feat) => (
                <div
                  key={feat.title}
                  className="tm-glass-surface rounded-[20px] px-4 py-3 flex items-center gap-3.5"
                >
                  <span
                    className="w-10 h-10 rounded-[14px] flex items-center justify-center shrink-0 border"
                    style={{
                      backgroundColor: 'var(--tm-accent-tint)',
                      borderColor: 'var(--tm-accent-tint-border)',
                      color: 'var(--tm-accent)',
                    }}
                  >
                    {feat.icon}
                  </span>
                  <div className="min-w-0">
                    <div className="text-[14px] font-bold text-[var(--tm-text)] leading-snug">
                      {feat.title}
                    </div>
                    <div className="text-[12px] font-medium text-[var(--tm-text-secondary)] leading-snug mt-0.5">
                      {feat.detail}
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="pt-1 flex flex-col gap-4">
              {renderDots()}
              <div className="flex items-center gap-3">
                {!isFirst && (
                  <GlassButton variant="glass" onClick={handleBack}>
                    Back
                  </GlassButton>
                )}
                <GlassButton
                  variant="primary"
                  onClick={handleContinue}
                  className="flex-1"
                >
                  {step.ctaLabel}
                </GlassButton>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
