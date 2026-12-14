import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRightLeft, Check, Globe, RefreshCw } from 'lucide-react';
import { useCurrencyPreference } from '../../theme/CurrencyPreferenceContext';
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
  EL05Card,
  EL14IconTile,
  EL16Toast,
} from '../../components/glass';
import { SettingsSplitLayout } from './SettingsMasterColumn';

const POPULAR_CURRENCIES = ['USD', 'SGD', 'EUR', 'GBP', 'JPY', 'MYR', 'AUD', 'THB'];

export const SettingsGeneralContent: React.FC = () => {
  const navigate = useNavigate();
  const { defaultCurrency, setDefaultCurrency } = useCurrencyPreference();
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
            <h2 className="label text-[var(--ct)] leading-tight">Default Currency</h2>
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
                  className="rounded-[var(--r-field)] bg-[var(--surface)] px-3 py-2.5 min-h-[var(--h-row)] flex flex-col justify-between text-left transition-transform duration-150 cursor-pointer active:scale-[0.98]"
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

        <div className="rounded-[var(--r-field)] bg-[var(--surface)] p-3.5 flex flex-col gap-2.5">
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
