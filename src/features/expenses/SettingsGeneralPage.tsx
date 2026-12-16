import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowRightLeft,
  Calendar,
  Check,
  Globe,
  RefreshCw,
  Users,
} from 'lucide-react';
import { useCurrencyPreference } from '../../theme/CurrencyPreferenceContext';
import {
  formatDatePreference,
  formatTimePreference,
  useDisplayPreferences,
  useInviteDefaults,
  type DateFormatPreference,
  type TimeFormatPreference,
} from '../../db/settingsStorage';
import { CURRENCIES } from '../trips/tripCovers';
import {
  formatRateInputValue,
  getQuickStarterCurrencyCodes,
  getReferenceRate,
  normalizeCurrencyCode,
} from './expenseCategories';
import { GlassCurrencyField } from '../../components/GlassCurrencyField';
import {
  EL01Button,
  EL04Segmented,
  EL05Card,
  EL10Switch,
  EL14IconTile,
  EL16Toast,
} from '../../components/glass';
import { SettingsSplitLayout } from './SettingsMasterColumn';

const DATE_FORMAT_OPTIONS: Array<{
  value: DateFormatPreference;
  label: string;
  example: string;
}> = [
  { value: 'mdy', label: 'Oct 14, 2026', example: 'Month · Day · Year' },
  { value: 'dmy', label: '14 Oct 2026', example: 'Day · Month · Year' },
  { value: 'iso', label: '2026-10-14', example: 'ISO (YYYY-MM-DD)' },
];

const TIME_FORMAT_OPTIONS: Array<{ value: TimeFormatPreference; label: string }> = [
  { value: '12h', label: '12-hour · 3:00 PM' },
  { value: '24h', label: '24-hour · 15:00' },
];

const INVITE_ROLE_OPTIONS: Array<{ value: 'editor' | 'viewer'; label: string }> = [
  { value: 'editor', label: 'Editor' },
  { value: 'viewer', label: 'Viewer' },
];

const POPULAR_CURRENCIES = ['USD', 'SGD', 'EUR', 'GBP', 'JPY', 'MYR', 'AUD', 'THB'];

export const SettingsGeneralContent: React.FC = () => {
  const navigate = useNavigate();
  const { defaultCurrency, setDefaultCurrency } = useCurrencyPreference();
  const { prefs: displayPrefs, updateDisplayPreferences } = useDisplayPreferences();
  const { prefs: invitePrefs, updateInviteDefaults } = useInviteDefaults();
  const [customDraft, setCustomDraft] = useState(defaultCurrency);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Keep draft synchronized when defaultCurrency hydrates or changes externally
  React.useEffect(() => {
    setCustomDraft(defaultCurrency);
  }, [defaultCurrency]);

  const activeCurrencyMeta = useMemo(
    () => CURRENCIES.find((c) => c.code === defaultCurrency),
    [defaultCurrency]
  );

  const previewTargetCodes = useMemo(() => {
    const base = getQuickStarterCurrencyCodes(defaultCurrency);
    const extra = ['USD', 'SGD', 'EUR', 'JPY', 'GBP', 'MYR'].filter(
      (c) => c !== defaultCurrency && !base.includes(c)
    );
    return [...base, ...extra].slice(0, 4);
  }, [defaultCurrency]);

  const handleSelectCurrency = async (nextCode: string) => {
    const normalized = normalizeCurrencyCode(nextCode, '');
    if (!normalized) return;
    setCustomDraft(normalized);
    if (normalized === defaultCurrency) return;
    await setDefaultCurrency(normalized);
    setToastMessage(`Default currency set to ${normalized}`);
  };

  const normalizedDraft = normalizeCurrencyCode(customDraft, '');
  const canApplyCustom =
    normalizedDraft.length >= 2 && normalizedDraft !== defaultCurrency;

  return (
    <div className="grid grid-cols-1 min-[900px]:grid-cols-2 gap-5 min-[1101px]:gap-[28px] items-start min-w-0">
      {/* Card 1: Default Currency (EL-05) */}
      <EL05Card padding="lg" className="flex flex-col gap-5 min-w-0">
        <div className="flex items-center gap-3">
          <EL14IconTile>
            <Globe size={18} strokeWidth={2} />
          </EL14IconTile>
          <div className="min-w-0">
            <h2 className="label text-[var(--ct)] leading-tight">Home Currency</h2>
            <p className="caption mt-0.5 truncate">
              {activeCurrencyMeta
                ? activeCurrencyMeta.label
                : `${defaultCurrency} — Custom currency`}
            </p>
          </div>
        </div>

        <p className="text-[13px] text-[var(--ct2)] leading-relaxed">
          Choose the primary currency used across trips, spending totals, budgets, and FX
          rate calculations.
        </p>

        {/* Searchable / Editable Currency Input */}
        <div className="flex items-end gap-2.5">
          <GlassCurrencyField
            label="Currency Code"
            placeholder={defaultCurrency}
            value={customDraft}
            onChange={(val) => {
              setCustomDraft(val);
              const matchedKnown = CURRENCIES.some((c) => c.code === val);
              if (matchedKnown && val !== defaultCurrency) {
                void handleSelectCurrency(val);
              }
            }}
            className="flex-1 min-w-0"
          />
          {canApplyCustom && (
            <EL01Button
              variant="primary"
              className="!h-[var(--h-field)] shrink-0"
              onClick={() => void handleSelectCurrency(normalizedDraft)}
            >
              Apply
            </EL01Button>
          )}
        </div>

        {/* Popular Currency Quick Picks */}
        <div className="flex flex-col gap-2.5">
          <span className="caption font-bold uppercase tracking-wide">Quick Select</span>
          <div className="grid grid-cols-2 min-[420px]:grid-cols-4 gap-2">
            {POPULAR_CURRENCIES.map((code) => {
              const selected = defaultCurrency === code;
              const info = CURRENCIES.find((c) => c.code === code);
              const nameOnly = info?.label.split('—')[1]?.trim() ?? code;

              return (
                <button
                  key={code}
                  type="button"
                  onClick={() => void handleSelectCurrency(code)}
                  aria-pressed={selected}
                  style={
                    selected
                      ? { boxShadow: 'inset 0 0 0 1.5px var(--accent)' }
                      : undefined
                  }
                  className="rounded-[var(--r-field)] bg-[var(--field)] px-3 py-2.5 min-h-[var(--h-row)] flex flex-col justify-between text-left transition-transform duration-150 cursor-pointer active:scale-[0.98]"
                >
                  <div className="flex items-center justify-between gap-1 w-full">
                    <span
                      className={[
                        'text-[13px] font-extrabold tracking-wide tabular-nums',
                        selected ? 'text-[var(--accent)]' : 'text-[var(--ct)]',
                      ].join(' ')}
                    >
                      {code}
                    </span>
                    {selected && (
                      <Check
                        size={13}
                        strokeWidth={2.75}
                        style={{ color: 'var(--accent)' }}
                      />
                    )}
                  </div>
                  <span className="text-[11px] font-medium text-[var(--ct2)] truncate w-full mt-0.5">
                    {nameOnly}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </EL05Card>

      {/* Card 2: App-Wide Currency & FX Preview (EL-05) */}
      <EL05Card padding="lg" className="flex flex-col gap-5 min-w-0">
        <div className="flex items-center gap-3">
          <EL14IconTile>
            <ArrowRightLeft size={18} strokeWidth={2} />
          </EL14IconTile>
          <div className="min-w-0">
            <h2 className="label text-[var(--ct)] leading-tight">
              FX Base &amp; Calculations
            </h2>
            <p className="caption mt-0.5 tabular-nums">
              Base anchor: 1 {defaultCurrency}
            </p>
          </div>
        </div>

        <div className="rounded-[var(--r-field)] bg-[var(--field)] p-3.5 flex flex-col gap-2.5">
          <span className="caption font-bold uppercase tracking-wide">
            Reference FX Equivalents
          </span>
          <div className="grid grid-cols-2 gap-2">
            {previewTargetCodes.map((code) => {
              const rate = getReferenceRate(defaultCurrency, code);
              return (
                <div
                  key={code}
                  className="rounded-[var(--r-small)] bg-[var(--elevated)] px-3 py-2 flex flex-col gap-0.5 min-w-0"
                >
                  <span className="text-[11px] font-bold text-[var(--ct2)] tabular-nums">
                    1 {defaultCurrency} =
                  </span>
                  <span className="text-[14px] font-extrabold text-[var(--ct)] tabular-nums truncate">
                    {rate !== null ? `${formatRateInputValue(rate)} ${code}` : `Set in FX (${code})`}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        <ul className="flex flex-col gap-2 text-[13px] text-[var(--ct2)] leading-snug">
          <li className="flex items-start gap-2">
            <span
              className="mt-1.5 w-1.5 h-1.5 rounded-full shrink-0"
              style={{ backgroundColor: 'var(--accent)' }}
            />
            <span>
              All portfolio stats, trip budgets, charts, and alerts calculate and display in{' '}
              <strong className="text-[var(--ct)]">{defaultCurrency}</strong>.
            </span>
          </li>
          <li className="flex items-start gap-2">
            <span
              className="mt-1.5 w-1.5 h-1.5 rounded-full shrink-0"
              style={{ backgroundColor: 'var(--accent)' }}
            />
            <span>
              The FX Rates dialog redefines every rate as{' '}
              <strong className="text-[var(--ct)]">1 {defaultCurrency} = other currency</strong>.
            </span>
          </li>
        </ul>

        <EL01Button
          variant="tinted"
          fullWidth
          startIcon={<RefreshCw size={15} strokeWidth={2} />}
          onClick={() => navigate('/budget')}
        >
          Open Budget &amp; FX Rates
        </EL01Button>
      </EL05Card>

      {/* Card 3: Date & Time Format (EL-05) */}
      <EL05Card padding="lg" className="flex flex-col gap-5 min-w-0">
        <div className="flex items-center gap-3">
          <EL14IconTile
            style={{
              backgroundColor: 'color-mix(in srgb, var(--cat-transit, #14A39A) 18%, transparent)',
              color: 'var(--cat-transit, #14A39A)',
            }}
          >
            <Calendar size={18} strokeWidth={2} />
          </EL14IconTile>
          <div className="min-w-0">
            <h2 className="label text-[var(--ct)] leading-tight">Date &amp; Time Format</h2>
            <p className="caption mt-0.5 truncate tabular-nums">
              {formatDatePreference(new Date())} · {formatTimePreference('15:00')}
            </p>
          </div>
        </div>

        <div className="flex flex-col gap-2.5">
          <span className="caption font-bold uppercase tracking-wide">Date Format</span>
          <div className="grid grid-cols-1 min-[480px]:grid-cols-3 gap-2">
            {DATE_FORMAT_OPTIONS.map((opt) => {
              const selected = displayPrefs.dateFormat === opt.value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => {
                    void updateDisplayPreferences({ dateFormat: opt.value });
                    setToastMessage(`Date format set to ${opt.label}`);
                  }}
                  aria-pressed={selected}
                  style={
                    selected
                      ? { boxShadow: 'inset 0 0 0 1.5px var(--accent)' }
                      : undefined
                  }
                  className="rounded-[var(--r-field)] bg-[var(--field)] px-3 py-2.5 min-h-[56px] flex flex-col justify-between text-left transition-transform duration-150 cursor-pointer active:scale-[0.98]"
                >
                  <div className="flex items-center justify-between gap-1 w-full">
                    <span
                      className={[
                        'text-[13px] font-extrabold tabular-nums truncate',
                        selected ? 'text-[var(--accent)]' : 'text-[var(--ct)]',
                      ].join(' ')}
                    >
                      {opt.label}
                    </span>
                    {selected && (
                      <Check
                        size={13}
                        strokeWidth={2.75}
                        style={{ color: 'var(--accent)' }}
                        className="shrink-0"
                      />
                    )}
                  </div>
                  <span className="text-[11px] font-medium text-[var(--ct2)] truncate w-full mt-0.5">
                    {opt.example}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex flex-col gap-2">
          <span className="caption font-bold uppercase tracking-wide">Time Format</span>
          <EL04Segmented
            options={TIME_FORMAT_OPTIONS}
            value={displayPrefs.timeFormat}
            onChange={(val) => {
              void updateDisplayPreferences({ timeFormat: val });
              setToastMessage(
                val === '24h' ? '24-hour clock enabled' : '12-hour clock enabled'
              );
            }}
            fullWidth
            ariaLabel="Time format"
          />
        </div>
      </EL05Card>

      {/* Card 4: Default Collaboration Invites (EL-05) */}
      <EL05Card padding="lg" className="flex flex-col gap-5 min-w-0">
        <div className="flex items-center gap-3">
          <EL14IconTile
            style={{
              backgroundColor: 'color-mix(in srgb, var(--cat-flights, #2E86C1) 18%, transparent)',
              color: 'var(--cat-flights, #2E86C1)',
            }}
          >
            <Users size={18} strokeWidth={2} />
          </EL14IconTile>
          <div className="min-w-0">
            <h2 className="label text-[var(--ct)] leading-tight">Default Invites</h2>
            <p className="caption mt-0.5 truncate">
              {invitePrefs.defaultRole === 'editor' ? 'Editor' : 'Viewer'} ·{' '}
              {invitePrefs.expiresIn7Days ? '7-day expiry' : 'No expiry'}
            </p>
          </div>
        </div>

        <div className="flex flex-col gap-2">
          <span className="caption font-bold uppercase tracking-wide">
            Default Invite Role
          </span>
          <EL04Segmented
            options={INVITE_ROLE_OPTIONS}
            value={invitePrefs.defaultRole}
            onChange={(val) => {
              void updateInviteDefaults({ defaultRole: val });
              setToastMessage(
                `Default invite role set to ${val === 'editor' ? 'Editor' : 'Viewer'}`
              );
            }}
            fullWidth
            ariaLabel="Default invite role"
          />
          <p className="caption px-0.5 leading-relaxed">
            {invitePrefs.defaultRole === 'editor'
              ? 'Editors can add and edit itinerary stops, expenses, and checklists.'
              : 'Viewers can browse the trip plan without modifying items.'}
          </p>
        </div>

        <div className="divider" />

        <EL10Switch
          checked={invitePrefs.expiresIn7Days}
          onChange={(checked) => {
            void updateInviteDefaults({ expiresIn7Days: checked });
            setToastMessage(
              checked
                ? 'New invite links will expire in 7 days by default'
                : 'New invite links will stay open unless revoked'
            );
          }}
          label="Expire invite links after 7 days"
          description="Applied automatically when opening Share Trip; editable per link"
        />
      </EL05Card>

      <EL16Toast
        open={Boolean(toastMessage)}
        autoHideDuration={2600}
        onClose={() => setToastMessage(null)}
        message={toastMessage ?? ''}
      />
    </div>
  );
};

export const SettingsGeneralPage: React.FC = () => (
  <SettingsSplitLayout activeSection="general">
    <SettingsGeneralContent />
  </SettingsSplitLayout>
);
