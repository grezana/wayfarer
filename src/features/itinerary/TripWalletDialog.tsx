import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  Check,
  Copy,
  FileText,
  Fingerprint,
  Hotel,
  KeyRound,
  Lock,
  Maximize2,
  Plane,
  ShieldCheck,
  Ticket,
  TrainFront,
  Unlock,
  WalletCards,
} from 'lucide-react';
import type { Place, Trip, TripDocument } from '../../db';
import {
  EL01Button,
  EL02Chip,
  EL03Input,
  EL10Switch,
  EL14IconTile,
  EL15GlassDialog,
} from '../../components/glass';
import { formatTime12h, getDateForTripDay } from './placeCategories';
import {
  enrollBiometricPasskey,
  hashWalletPin,
  isPlatformBiometricAvailable,
  useWalletLockConfig,
  verifyBiometricPasskey,
  writeWalletLockConfig,
} from './walletSecurity';

interface WalletPassItem {
  id: string;
  kind: 'flight' | 'hotel' | 'ticket' | 'transit' | 'id' | 'other';
  categoryLabel: string;
  title: string;
  subtitle?: string;
  code?: string;
  codeLabel?: string;
  secondaryCode?: string;
  metaRows: Array<{ label: string; value: string }>;
  notes?: string;
  color: string;
}

function getPassIcon(kind: WalletPassItem['kind'], size = 18): React.ReactElement {
  switch (kind) {
    case 'flight':
      return <Plane size={size} strokeWidth={2} />;
    case 'hotel':
      return <Hotel size={size} strokeWidth={2} />;
    case 'ticket':
      return <Ticket size={size} strokeWidth={2} />;
    case 'transit':
      return <TrainFront size={size} strokeWidth={2} />;
    case 'id':
      return <ShieldCheck size={size} strokeWidth={2} />;
    default:
      return <FileText size={size} strokeWidth={2} />;
  }
}

function getDocMeta(doc: TripDocument): {
  kind: WalletPassItem['kind'];
  label: string;
  color: string;
} {
  switch (doc.type) {
    case 'flight':
      return { kind: 'flight', label: 'Flight Booking', color: 'var(--cat-flights)' };
    case 'hotel':
      return { kind: 'hotel', label: 'Hotel / Stay', color: 'var(--cat-lodging)' };
    case 'ticket':
      return { kind: 'ticket', label: 'Ticket / Pass', color: 'var(--cat-transit)' };
    case 'id':
      return { kind: 'id', label: 'ID / Insurance', color: 'var(--cat-food)' };
    default:
      return { kind: 'other', label: 'Document', color: 'var(--accent)' };
  }
}

export function buildWalletPassItems(trip: Trip, places: Place[]): WalletPassItem[] {
  const items: WalletPassItem[] = [];
  const sortedPlaces = [...places].sort((a, b) =>
    a.day !== b.day ? a.day - b.day : a.order - b.order
  );

  sortedPlaces.forEach((place) => {
    const dayTag =
      place.day === 0
        ? 'Saved Idea'
        : `Day ${place.day} · ${getDateForTripDay(trip.startDate, place.day)}`;

    if (place.category === 'flights') {
      const fd = place.flightDetails;
      const route =
        fd?.from && fd?.to ? `${fd.from} → ${fd.to}` : place.name;
      const dep = formatTime12h(fd?.departureTime || place.time);
      const arr = formatTime12h(fd?.arrivalTime);
      const metaRows: Array<{ label: string; value: string }> = [
        { label: 'DATE', value: dayTag },
      ];
      if (dep || arr) {
        metaRows.push({
          label: 'TIME',
          value: [dep || '--:--', arr ? `→ ${arr}` : ''].filter(Boolean).join(' '),
        });
      }
      if (fd?.terminal) metaRows.push({ label: 'TERMINAL', value: fd.terminal });
      if (fd?.gate) metaRows.push({ label: 'GATE', value: fd.gate });

      items.push({
        id: `place-${place.id ?? place.name}`,
        kind: 'flight',
        categoryLabel: fd?.flightNumber ? `Flight ${fd.flightNumber}` : 'Flight',
        title: fd?.airline || place.name,
        subtitle: route,
        code: fd?.pnr || fd?.bookingCode,
        codeLabel: fd?.pnr ? 'PNR' : fd?.bookingCode ? 'BOOKING REF' : undefined,
        secondaryCode:
          fd?.pnr && fd?.bookingCode && fd.pnr !== fd.bookingCode
            ? `Booking: ${fd.bookingCode}`
            : undefined,
        metaRows,
        notes: place.notes,
        color: 'var(--cat-flights)',
      });
      return;
    }

    if (place.category === 'lodging') {
      const ld = place.lodgingDetails;
      const metaRows: Array<{ label: string; value: string }> = [
        { label: 'SCHEDULE', value: dayTag },
      ];
      if (ld?.checkInDate) {
        metaRows.push({
          label: 'CHECK-IN',
          value: [ld.checkInDate, ld.checkInTime].filter(Boolean).join(' · '),
        });
      }
      if (ld?.checkOutDate) {
        metaRows.push({
          label: 'CHECK-OUT',
          value: [ld.checkOutDate, ld.checkOutTime].filter(Boolean).join(' · '),
        });
      }
      items.push({
        id: `place-${place.id ?? place.name}`,
        kind: 'hotel',
        categoryLabel: 'Lodging',
        title: ld?.hotelName || place.name,
        subtitle: dayTag,
        metaRows,
        notes: place.notes,
        color: 'var(--cat-lodging)',
      });
      return;
    }

    if (place.category === 'transit') {
      const td = place.transitDetails;
      const route = td?.from && td?.to ? `${td.from} → ${td.to}` : undefined;
      items.push({
        id: `place-${place.id ?? place.name}`,
        kind: 'transit',
        categoryLabel: td?.mode || 'Transit',
        title: place.name,
        subtitle: route || dayTag,
        metaRows: [
          { label: 'SCHEDULE', value: dayTag },
          ...(place.time ? [{ label: 'TIME', value: formatTime12h(place.time) }] : []),
        ],
        notes: place.notes,
        color: 'var(--cat-transit)',
      });
    }
  });

  (trip.documents ?? []).forEach((doc) => {
    const docMeta = getDocMeta(doc);
    items.push({
      id: `doc-${doc.id}`,
      kind: docMeta.kind,
      categoryLabel: docMeta.label,
      title: doc.title,
      code: doc.reference,
      codeLabel: doc.type === 'flight' ? 'PNR / REF' : 'REFERENCE',
      metaRows: [],
      notes: doc.details,
      color: docMeta.color,
    });
  });

  return items;
}

interface TripWalletDialogProps {
  open: boolean;
  trip: Trip;
  places: Place[];
  canEdit: boolean;
  onClose: () => void;
  onOpenNotesDocs: () => void;
  onNotify: (msg: string) => void;
}

export const TripWalletDialog: React.FC<TripWalletDialogProps> = ({
  open,
  trip,
  places,
  canEdit,
  onClose,
  onOpenNotesDocs,
  onNotify,
}) => {
  const lockConfig = useWalletLockConfig();
  const passes = useMemo(() => buildWalletPassItems(trip, places), [trip, places]);

  const [unlocked, setUnlocked] = useState(false);
  const [pinAttempt, setPinAttempt] = useState('');
  const [pinError, setPinError] = useState<string | null>(null);
  const [bioChecking, setBioChecking] = useState(false);
  const [bioSupported, setBioSupported] = useState(false);

  const [setupOpen, setSetupOpen] = useState(false);
  const [setupPin, setSetupPin] = useState('');
  const [setupPinConfirm, setSetupPinConfirm] = useState('');
  const [setupBio, setSetupBio] = useState(true);
  const [setupError, setSetupError] = useState<string | null>(null);
  const [savingSetup, setSavingSetup] = useState(false);

  const [focusedPass, setFocusedPass] = useState<WalletPassItem | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    void isPlatformBiometricAvailable().then((avail) => {
      if (active) {
        setBioSupported(avail);
        setSetupBio(avail);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  // Re-lock whenever the Wallet closes so PNRs stay protected
  useEffect(() => {
    if (!open) {
      setUnlocked(false);
      setPinAttempt('');
      setPinError(null);
      setSetupOpen(false);
      setSetupPin('');
      setSetupPinConfirm('');
      setSetupError(null);
      setFocusedPass(null);
    }
  }, [open]);

  useEffect(() => {
    if (!copiedId) return;
    const timer = window.setTimeout(() => setCopiedId(null), 1800);
    return () => window.clearTimeout(timer);
  }, [copiedId]);

  const isLocked = lockConfig.enabled && !unlocked;

  const handleBiometricUnlock = async () => {
    if (!lockConfig.credentialId || bioChecking) return;
    setBioChecking(true);
    setPinError(null);
    try {
      const ok = await verifyBiometricPasskey(lockConfig.credentialId);
      if (ok) {
        setUnlocked(true);
        setPinAttempt('');
      } else {
        setPinError('Biometric check cancelled or unavailable. Use your 4-digit PIN.');
      }
    } finally {
      setBioChecking(false);
    }
  };

  const handlePinUnlock = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!lockConfig.pinHash) return;
    const cleaned = pinAttempt.trim();
    if (cleaned.length < 4) {
      setPinError('Enter your 4-digit PIN.');
      return;
    }
    const candidate = await hashWalletPin(cleaned);
    if (candidate === lockConfig.pinHash) {
      setUnlocked(true);
      setPinAttempt('');
      setPinError(null);
    } else {
      setPinError('Incorrect PIN. Please try again.');
    }
  };

  const handleEnableLock = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = setupPin.trim();
    if (!/^\d{4}$/.test(cleaned)) {
      setSetupError('Enter a 4-digit numeric PIN.');
      return;
    }
    if (cleaned !== setupPinConfirm.trim()) {
      setSetupError('PIN entries do not match.');
      return;
    }

    setSavingSetup(true);
    setSetupError(null);
    try {
      let credentialId: string | undefined;
      let useBiometric = false;
      if (setupBio && bioSupported) {
        const enrolled = await enrollBiometricPasskey();
        if (enrolled) {
          credentialId = enrolled;
          useBiometric = true;
        }
      }
      const pinHash = await hashWalletPin(cleaned);
      await writeWalletLockConfig({
        enabled: true,
        useBiometric,
        pinHash,
        credentialId,
        updatedAt: Date.now(),
      });
      setUnlocked(true);
      setSetupOpen(false);
      setSetupPin('');
      setSetupPinConfirm('');
      onNotify(
        useBiometric
          ? 'Wallet biometric & PIN lock enabled'
          : 'Wallet 4-digit PIN lock enabled'
      );
    } finally {
      setSavingSetup(false);
    }
  };

  const handleDisableLock = async () => {
    await writeWalletLockConfig({
      enabled: false,
      useBiometric: false,
      updatedAt: Date.now(),
    });
    setUnlocked(false);
    setSetupOpen(false);
    onNotify('Wallet lock disabled');
  };

  const handleCopyCode = async (id: string, value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedId(id);
      onNotify(`Copied "${value}"`);
    } catch {
      onNotify('Unable to copy');
    }
  };

  return (
    <EL15GlassDialog
      open={open}
      onClose={onClose}
      phoneCentered
      maxWidth={540}
      headerIcon={
        <EL14IconTile>
          <WalletCards size={18} strokeWidth={2} />
        </EL14IconTile>
      }
      title="Trip Wallet"
      subtitle={`Offline passes & PNRs · ${passes.length} ${
        passes.length === 1 ? 'item' : 'items'
      }`}
      footer={
        focusedPass ? (
          <EL01Button
            variant="glass"
            fullWidth
            startIcon={<ArrowLeft size={16} strokeWidth={2} />}
            onClick={() => setFocusedPass(null)}
          >
            Back to Wallet
          </EL01Button>
        ) : (
          <EL01Button variant="primary" fullWidth onClick={onClose}>
            Done
          </EL01Button>
        )
      }
    >
      {isLocked ? (
        <div className="flex flex-col items-center text-center gap-4 py-3">
          <EL14IconTile className="!w-[52px] !h-[52px]">
            <Lock size={24} strokeWidth={2} />
          </EL14IconTile>
          <div className="max-w-[300px]">
            <h3 className="label text-[var(--ct)]">Wallet is locked</h3>
            <p className="caption mt-1 leading-relaxed">
              Verify with {lockConfig.useBiometric ? 'biometrics or ' : ''}your 4-digit PIN to
              view booking codes and PNRs offline.
            </p>
          </div>

          {lockConfig.useBiometric && lockConfig.credentialId && (
            <EL01Button
              variant="primary"
              fullWidth
              loading={bioChecking}
              startIcon={<Fingerprint size={18} strokeWidth={2} />}
              onClick={() => void handleBiometricUnlock()}
            >
              Unlock with Biometrics
            </EL01Button>
          )}

          <form
            onSubmit={handlePinUnlock}
            className="w-full flex flex-col gap-2.5 text-left"
          >
            <EL03Input
              type="password"
              inputMode="numeric"
              pattern="[0-9]*"
              maxLength={4}
              label="4-digit PIN"
              placeholder="••••"
              value={pinAttempt}
              onChange={(e) => {
                setPinAttempt(e.target.value.replace(/\D/g, '').slice(0, 4));
                setPinError(null);
              }}
              leadingIcon={<KeyRound size={16} strokeWidth={2} />}
              error={Boolean(pinError)}
              helperText={pinError ?? undefined}
            />
            <EL01Button
              type="submit"
              variant={lockConfig.useBiometric ? 'glass' : 'primary'}
              fullWidth
              startIcon={<Unlock size={16} strokeWidth={2} />}
              disabled={pinAttempt.length < 4}
            >
              Unlock Wallet
            </EL01Button>
          </form>
        </div>
      ) : focusedPass ? (
        <div className="flex flex-col gap-3.5 py-1">
          <div className="rounded-[var(--r-card)] bg-[var(--field)] p-4 sm:p-5 flex flex-col gap-4">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5 min-w-0">
                <EL14IconTile bgColor={focusedPass.color} fgColor="#FFFFFF">
                  {getPassIcon(focusedPass.kind)}
                </EL14IconTile>
                <div className="min-w-0">
                  <div className="caption font-bold uppercase tracking-wide">
                    {focusedPass.categoryLabel}
                  </div>
                  <div className="text-[16px] font-extrabold text-[var(--ct)] truncate">
                    {focusedPass.title}
                  </div>
                </div>
              </div>
            </div>

            {focusedPass.subtitle && (
              <div className="text-[18px] font-extrabold text-[var(--ct)] tracking-[-0.01em] leading-snug">
                {focusedPass.subtitle}
              </div>
            )}

            {focusedPass.code && (
              <div className="rounded-[var(--r-field)] bg-[var(--elevated)] px-4 py-4 text-center flex flex-col items-center gap-2">
                <span className="caption font-bold uppercase tracking-widest">
                  {focusedPass.codeLabel || 'BOOKING CODE'}
                </span>
                <div className="selectable text-[32px] min-[700px]:text-[38px] leading-tight font-extrabold font-mono tracking-[0.14em] text-[var(--ct)] select-all break-all tabular-nums">
                  {focusedPass.code}
                </div>
                {focusedPass.secondaryCode && (
                  <span className="selectable caption font-mono">{focusedPass.secondaryCode}</span>
                )}
                <EL01Button
                  variant="tinted"
                  size="sm"
                  startIcon={
                    copiedId === focusedPass.id ? (
                      <Check size={14} strokeWidth={2.5} />
                    ) : (
                      <Copy size={14} strokeWidth={2} />
                    )
                  }
                  onClick={() => void handleCopyCode(focusedPass.id, focusedPass.code!)}
                >
                  {copiedId === focusedPass.id ? 'Copied' : 'Copy Code'}
                </EL01Button>
              </div>
            )}

            {focusedPass.metaRows.length > 0 && (
              <div className="grid grid-cols-2 gap-2">
                {focusedPass.metaRows.map((row) => (
                  <div
                    key={row.label}
                    className="rounded-[var(--r-small)] bg-[var(--elevated)] px-3 py-2 min-w-0"
                  >
                    <div className="caption font-bold uppercase tracking-wide">
                      {row.label}
                    </div>
                    <div className="text-[14px] font-bold text-[var(--ct)] truncate tabular-nums">
                      {row.value}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {focusedPass.notes && (
              <div className="rounded-[var(--r-small)] bg-[var(--elevated)] px-3.5 py-2.5">
                <div className="caption font-bold uppercase tracking-wide mb-0.5">
                  DETAILS
                </div>
                <p className="selectable text-[13px] text-[var(--ct)] whitespace-pre-line break-words">
                  {focusedPass.notes}
                </p>
              </div>
            )}
          </div>
        </div>
      ) : (
        <div className="flex flex-col gap-3.5 py-1">
          {/* Lock control bar */}
          <div className="rounded-[var(--r-field)] bg-[var(--field)] px-3.5 py-2.5 flex items-center justify-between gap-2 flex-wrap">
            <div className="flex items-center gap-2 min-w-0">
              <span className="text-[var(--accent)] shrink-0">
                {lockConfig.enabled ? (
                  <ShieldCheck size={16} strokeWidth={2.1} />
                ) : (
                  <Lock size={16} strokeWidth={2} />
                )}
              </span>
              <span className="text-[13px] font-semibold text-[var(--ct)] truncate">
                {lockConfig.enabled
                  ? lockConfig.useBiometric
                    ? 'Biometric & PIN lock active'
                    : 'PIN lock active'
                  : 'Wallet lock off'}
              </span>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              {lockConfig.enabled ? (
                <>
                  <EL02Chip
                    tone="neutral"
                    className="!bg-[var(--elevated)]"
                    icon={<Lock size={11} strokeWidth={2} />}
                    label="Lock now"
                    onClick={() => setUnlocked(false)}
                  />
                  <EL02Chip
                    tone="danger"
                    label="Disable"
                    onClick={() => void handleDisableLock()}
                  />
                </>
              ) : (
                <EL02Chip
                  tone="accent"
                  className="!bg-[var(--tint)]"
                  icon={<Fingerprint size={12} strokeWidth={2} />}
                  label={setupOpen ? 'Cancel' : 'Enable lock'}
                  onClick={() => setSetupOpen((prev) => !prev)}
                />
              )}
            </div>
          </div>

          {/* Setup form for Biometric + PIN Lock */}
          {setupOpen && !lockConfig.enabled && (
            <form
              onSubmit={handleEnableLock}
              className="rounded-[var(--r-card)] bg-[var(--field)] p-3.5 flex flex-col gap-3"
            >
              <div className="grid grid-cols-2 gap-2.5">
                <EL03Input
                  type="password"
                  inputMode="numeric"
                  pattern="[0-9]*"
                  maxLength={4}
                  label="Set 4-digit PIN"
                  placeholder="••••"
                  value={setupPin}
                  onChange={(e) => {
                    setSetupPin(e.target.value.replace(/\D/g, '').slice(0, 4));
                    setSetupError(null);
                  }}
                />
                <EL03Input
                  type="password"
                  inputMode="numeric"
                  pattern="[0-9]*"
                  maxLength={4}
                  label="Confirm PIN"
                  placeholder="••••"
                  value={setupPinConfirm}
                  onChange={(e) => {
                    setSetupPinConfirm(e.target.value.replace(/\D/g, '').slice(0, 4));
                    setSetupError(null);
                  }}
                />
              </div>

              {bioSupported && (
                <div className="flex items-center justify-between gap-3 px-1">
                  <div className="min-w-0">
                    <div className="text-[13px] font-bold text-[var(--ct)]">
                      Use device biometrics
                    </div>
                    <div className="caption">
                      Unlock with Face ID, Touch ID, or fingerprint (PIN kept as backup)
                    </div>
                  </div>
                  <EL10Switch
                    checked={setupBio}
                    onChange={setSetupBio}
                    aria-label="Use device biometrics for Wallet Lock"
                  />
                </div>
              )}

              {setupError && (
                <p className="text-[12px] font-semibold text-[var(--danger)] px-1">
                  {setupError}
                </p>
              )}

              <EL01Button
                type="submit"
                variant="primary"
                size="sm"
                loading={savingSetup}
                fullWidth
              >
                Save Wallet Lock
              </EL01Button>
            </form>
          )}

          {/* Wallet Passes List */}
          {passes.length === 0 ? (
            <div className="rounded-[var(--r-card)] bg-[var(--field)] p-5 text-center flex flex-col items-center gap-2.5">
              <EL14IconTile>
                <Ticket size={20} strokeWidth={2} />
              </EL14IconTile>
              <h3 className="text-[15px] font-bold text-[var(--ct)]">
                No PNRs or bookings yet
              </h3>
              <p className="caption max-w-[280px] leading-relaxed">
                Add flights, hotels, or booking references in Notes &amp; Docs to keep them
                ready offline in large text.
              </p>
              {canEdit && (
                <EL01Button
                  variant="tinted"
                  size="sm"
                  onClick={() => {
                    onClose();
                    onOpenNotesDocs();
                  }}
                >
                  Open Notes &amp; Docs
                </EL01Button>
              )}
            </div>
          ) : (
            <div className="flex flex-col gap-2.5">
              {passes.map((pass) => (
                <div
                  key={pass.id}
                  className="rounded-[var(--r-card)] bg-[var(--field)] p-3.5 flex flex-col gap-2.5"
                >
                  <div className="flex items-start justify-between gap-2.5">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <EL14IconTile bgColor={pass.color} fgColor="#FFFFFF">
                        {getPassIcon(pass.kind)}
                      </EL14IconTile>
                      <div className="min-w-0">
                        <div className="caption font-bold uppercase tracking-wide">
                          {pass.categoryLabel}
                        </div>
                        <div className="text-[15px] font-extrabold text-[var(--ct)] truncate">
                          {pass.title}
                        </div>
                        {pass.subtitle && (
                          <div className="text-[13px] font-semibold text-[var(--ct2)] truncate">
                            {pass.subtitle}
                          </div>
                        )}
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => setFocusedPass(pass)}
                      aria-label={`Enlarge ${pass.title}`}
                      className="chip gap-1 bg-[var(--elevated)] text-[var(--ct)] border-0 cursor-pointer shrink-0 transition-transform active:scale-95"
                    >
                      <Maximize2 size={12} strokeWidth={2.2} />
                      <span>Large</span>
                    </button>
                  </div>

                  {pass.code && (
                    <div className="rounded-[var(--r-field)] bg-[var(--elevated)] px-3.5 py-2.5 flex items-center justify-between gap-3">
                      <div className="min-w-0">
                        <div className="caption font-bold uppercase tracking-wide">
                          {pass.codeLabel || 'REF'}
                        </div>
                        <div className="selectable text-[24px] sm:text-[26px] font-extrabold font-mono tracking-[0.1em] text-[var(--ct)] leading-tight truncate select-all tabular-nums">
                          {pass.code}
                        </div>
                      </div>
                      <EL01Button
                        variant="tinted"
                        size="sm"
                        startIcon={
                          copiedId === pass.id ? (
                            <Check size={14} strokeWidth={2.5} />
                          ) : (
                            <Copy size={14} strokeWidth={2} />
                          )
                        }
                        onClick={() => void handleCopyCode(pass.id, pass.code!)}
                      >
                        {copiedId === pass.id ? 'Copied' : 'Copy'}
                      </EL01Button>
                    </div>
                  )}

                  {pass.metaRows.length > 0 && (
                    <div className="flex items-center flex-wrap gap-x-3 gap-y-1 text-[12px] text-[var(--ct2)] font-medium">
                      {pass.metaRows.map((row) => (
                        <span key={row.label} className="tabular-nums">
                          <strong className="text-[var(--ct)]">{row.label}:</strong>{' '}
                          {row.value}
                        </span>
                      ))}
                    </div>
                  )}

                  {pass.notes && !pass.code && (
                    <p className="selectable text-[12.5px] text-[var(--ct2)] line-clamp-2 break-words">
                      {pass.notes}
                    </p>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </EL15GlassDialog>
  );
};
