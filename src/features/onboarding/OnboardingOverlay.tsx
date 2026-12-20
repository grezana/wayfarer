import React, { useCallback, useEffect, useState } from 'react';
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
import {
  EL01Button,
  EL14IconTile,
  GroupedList,
} from '../../components/glass';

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
    heroIcon: <Plane size={42} strokeWidth={2} />,
    chips: [
      {
        label: 'Day plans',
        icon: <Calendar size={14} strokeWidth={2} />,
        positionClass: 'top-4 left-4 min-[700px]:top-7 min-[700px]:left-7',
      },
      {
        label: 'Flights',
        icon: <Plane size={14} strokeWidth={2} />,
        positionClass: 'top-5 right-4 min-[700px]:top-9 min-[700px]:right-7',
      },
      {
        label: 'Stays',
        icon: <Hotel size={14} strokeWidth={2} />,
        positionClass: 'bottom-5 left-4 min-[700px]:bottom-9 min-[700px]:left-7',
      },
      {
        label: 'Packing',
        icon: <CheckSquare size={14} strokeWidth={2} />,
        positionClass: 'bottom-4 right-4 min-[700px]:bottom-7 min-[700px]:right-7',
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
        detail: 'Auto light, Material Dark, or AMOLED Pure Dark tuned for readability.',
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
    heroIcon: <MapPin size={42} strokeWidth={2} />,
    chips: [
      {
        label: 'Places',
        icon: <MapPin size={14} strokeWidth={2} />,
        positionClass: 'top-4 left-4 min-[700px]:top-7 min-[700px]:left-7',
      },
      {
        label: 'Routes',
        icon: <Navigation size={14} strokeWidth={2} />,
        positionClass: 'top-5 right-4 min-[700px]:top-9 min-[700px]:right-7',
      },
      {
        label: 'Dining',
        icon: <Utensils size={14} strokeWidth={2} />,
        positionClass: 'bottom-5 left-4 min-[700px]:bottom-9 min-[700px]:left-7',
      },
      {
        label: 'Transit',
        icon: <TrainFront size={14} strokeWidth={2} />,
        positionClass: 'bottom-4 right-4 min-[700px]:bottom-7 min-[700px]:right-7',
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
    heroIcon: <Wallet size={42} strokeWidth={2} />,
    chips: [
      {
        label: 'FX Rates',
        icon: <RefreshCw size={14} strokeWidth={2} />,
        positionClass: 'top-4 left-4 min-[700px]:top-7 min-[700px]:left-7',
      },
      {
        label: 'Multi-currency',
        icon: <Globe size={14} strokeWidth={2} />,
        positionClass: 'top-5 right-4 min-[700px]:top-9 min-[700px]:right-7',
      },
      {
        label: 'Daily spend',
        icon: <TrendingUp size={14} strokeWidth={2} />,
        positionClass: 'bottom-5 left-4 min-[700px]:bottom-9 min-[700px]:left-7',
      },
      {
        label: 'CSV export',
        icon: <Download size={14} strokeWidth={2} />,
        positionClass: 'bottom-4 right-4 min-[700px]:bottom-7 min-[700px]:right-7',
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
    heroIcon: <Cloud size={42} strokeWidth={2} />,
    chips: [
      {
        label: 'Offline ready',
        icon: <ShieldCheck size={14} strokeWidth={2} />,
        positionClass: 'top-4 left-4 min-[700px]:top-7 min-[700px]:left-7',
      },
      {
        label: 'Cloud sync',
        icon: <Cloud size={14} strokeWidth={2} />,
        positionClass: 'top-5 right-4 min-[700px]:top-9 min-[700px]:right-7',
      },
      {
        label: 'JSON backup',
        icon: <Download size={14} strokeWidth={2} />,
        positionClass: 'bottom-5 left-4 min-[700px]:bottom-9 min-[700px]:left-7',
      },
      {
        label: 'CSV sheets',
        icon: <FileText size={14} strokeWidth={2} />,
        positionClass: 'bottom-4 right-4 min-[700px]:bottom-7 min-[700px]:right-7',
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

  const step = ONBOARDING_STEPS[stepIndex] ?? ONBOARDING_STEPS[0];
  const isFirst = stepIndex === 0;
  const isLast = stepIndex === ONBOARDING_STEPS.length - 1;

  const handleContinue = useCallback(() => {
    if (isLast) {
      onComplete();
    } else {
      setStepIndex((prev) => Math.min(ONBOARDING_STEPS.length - 1, prev + 1));
    }
  }, [isLast, onComplete]);

  const handleBack = useCallback(() => {
    setStepIndex((prev) => Math.max(0, prev - 1));
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onComplete();
      } else if (e.key === 'ArrowRight') {
        handleContinue();
      } else if (e.key === 'ArrowLeft') {
        handleBack();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onComplete, handleContinue, handleBack]);

  if (!open) return null;

  const renderHeroCard = (compactPhone = false) => (
    <div
      style={{
        borderRadius: 'var(--r-popup)',
      }}
      className={[
        'relative flex items-center justify-center overflow-hidden glass g-dialog soft-shadow w-full p-6',
        compactPhone ? 'h-[236px]' : 'h-[400px] min-[1101px]:h-[456px]',
      ].join(' ')}
    >
      {/* Subtle radial accent ambiance behind glass */}
      <div
        aria-hidden="true"
        style={{
          background:
            'radial-gradient(circle at 50% 50%, color-mix(in srgb, var(--accent) 20%, transparent) 0%, transparent 66%)',
        }}
        className="pointer-events-none absolute inset-0"
      />

      {/* Accent circle icon (200px on large screens, 128px on phone) */}
      <span
        className={[
          'relative rounded-full flex items-center justify-center transition-transform duration-300',
          compactPhone ? 'w-32 h-32' : 'w-[200px] h-[200px]',
        ].join(' ')}
        style={{
          background:
            'linear-gradient(180deg, color-mix(in srgb, var(--accent) 84%, #fff), var(--accent))',
          color: 'var(--on-accent)',
          boxShadow:
            'inset 0 0 0 1px rgba(255,255,255,0.22), 0 16px 44px color-mix(in srgb, var(--accent) 42%, transparent)',
        }}
      >
        <span
          className={
            compactPhone
              ? 'inline-flex items-center justify-center'
              : 'inline-flex items-center justify-center scale-[1.55]'
          }
        >
          {step.heroIcon}
        </span>
      </span>

      {/* Four floating glass icon chips (EL-02) */}
      {step.chips.map((chip) => (
        <span
          key={chip.label}
          className={[
            'chip glass g-sec soft-shadow gap-1.5 absolute text-[var(--ct)] whitespace-nowrap',
            chip.positionClass,
          ].join(' ')}
        >
          <span className="text-[var(--accent)] inline-flex items-center">
            {chip.icon}
          </span>
          <span>{chip.label}</span>
        </span>
      ))}
    </div>
  );

  const renderDots = () => (
    <div
      className="flex items-center justify-center min-[700px]:justify-start gap-1.5"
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
            className="inline-flex items-center justify-center min-h-[44px] min-w-[26px] px-1 rounded-full cursor-pointer"
          >
            <span
              className={[
                'h-2 rounded-full transition-all duration-200',
                active
                  ? 'w-7 bg-[var(--accent)]'
                  : 'w-2 bg-[var(--ct3)] hover:bg-[var(--ct2)]',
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
        backgroundColor: 'var(--bg)',
        color: 'var(--ct)',
        paddingTop: 'max(16px, var(--sat, 0px))',
        paddingBottom: 'calc(max(24px, var(--sab, 0px)) + var(--kb, 0px))',
      }}
      className="fixed inset-0 z-[1350] flex flex-col overflow-y-auto pl-[max(20px,env(safe-area-inset-left))] pr-[max(20px,env(safe-area-inset-right))] min-[700px]:pl-[max(32px,env(safe-area-inset-left))] min-[700px]:pr-[max(32px,env(safe-area-inset-right))]"
    >
      {/* Top Row: Step counter on phone + Skip Pill Top Right */}
      <div className="w-full max-w-[1040px] mx-auto flex items-center justify-between min-[700px]:justify-end pt-1 pb-3 shrink-0">
        <span
          className="min-[700px]:hidden caption font-bold uppercase tracking-wide"
          style={{ color: 'var(--accent)' }}
        >
          Step {stepIndex + 1} of {ONBOARDING_STEPS.length}
        </span>
        <EL01Button variant="glass" size="sm" onClick={onComplete}>
          Skip
        </EL01Button>
      </div>

      {/* Phone Layout (< 700px) */}
      <div className="flex-1 flex flex-col justify-between gap-5 pb-2 min-[700px]:hidden">
        <div className="flex flex-col gap-5">
          {renderHeroCard(true)}

          <div className="flex flex-col gap-2.5 px-1">
            <h1 className="large-title text-[var(--ct)]">
              {step.title}
            </h1>
            <p className="text-[14.5px] font-medium text-[var(--ct2)] leading-relaxed">
              {step.description}
            </p>
          </div>
        </div>

        <div className="flex flex-col gap-3.5 pt-2">
          {renderDots()}
          <div className="flex items-center gap-2.5">
            {!isFirst && (
              <EL01Button variant="glass" onClick={handleBack} className="shrink-0">
                Back
              </EL01Button>
            )}
            <EL01Button
              variant="primary"
              fullWidth
              onClick={handleContinue}
              className="flex-1"
            >
              {step.ctaLabel}
            </EL01Button>
          </div>
        </div>
      </div>

      {/* Tablet & Desktop Split Layout (>= 700px) */}
      <div className="hidden min-[700px]:flex flex-1 items-center justify-center py-4">
        <div className="w-full max-w-[580px] min-[900px]:max-w-[1040px] grid grid-cols-1 min-[900px]:grid-cols-[minmax(0,1fr)_minmax(0,1.08fr)] gap-7 min-[900px]:gap-9 min-[1101px]:gap-14 items-center">
          {/* Left: Large Glass Hero Card with 200px accent circle & 4 floating glass chips */}
          <div className="min-w-0">{renderHeroCard(false)}</div>

          {/* Right: Step N of 4, 46px Title, Description, 3 Feature Rows, Dots, Back / Continue */}
          <div className="flex flex-col gap-5 min-w-0">
            <div className="flex flex-col gap-2.5">
              <span
                className="caption font-bold uppercase tracking-wide"
                style={{ color: 'var(--accent)' }}
              >
                Step {stepIndex + 1} of {ONBOARDING_STEPS.length}
              </span>
              <h1 className="text-[34px] leading-[40px] min-[900px]:text-[46px] min-[900px]:leading-[52px] font-extrabold tracking-[-0.025em] text-[var(--ct)]">
                {step.title}
              </h1>
              <p className="text-[15px] font-medium text-[var(--ct2)] leading-relaxed">
                {step.description}
              </p>
            </div>

            <GroupedList className="soft-shadow">
              {step.features.map((feat) => (
                <div
                  key={feat.title}
                  className="list-item !h-auto !min-h-[62px] !py-3 flex items-center gap-3.5"
                >
                  <EL14IconTile>{feat.icon}</EL14IconTile>
                  <div className="min-w-0 flex-1">
                    <div className="text-[14px] font-bold text-[var(--ct)] leading-snug">
                      {feat.title}
                    </div>
                    <div className="caption leading-snug mt-0.5">
                      {feat.detail}
                    </div>
                  </div>
                </div>
              ))}
            </GroupedList>

            <div className="pt-1 flex flex-col gap-3.5">
              {renderDots()}
              <div className="flex items-center gap-3">
                {!isFirst && (
                  <EL01Button variant="glass" onClick={handleBack}>
                    Back
                  </EL01Button>
                )}
                <EL01Button
                  variant="primary"
                  onClick={handleContinue}
                  className="flex-1"
                >
                  {step.ctaLabel}
                </EL01Button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
