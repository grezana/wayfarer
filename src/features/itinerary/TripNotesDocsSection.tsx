import React, { useEffect, useState } from 'react';
import {
  Check,
  Copy,
  FileText,
  Hotel,
  Plane,
  Plus,
  ShieldCheck,
  Ticket,
  Trash2,
  WalletCards,
} from 'lucide-react';
import type { DocumentType, Trip, TripDocument } from '../../db';
import {
  clearActiveEditingEntity,
  setActiveEditingEntity,
} from '../../firebase/syncStatusStore';
import {
  EL01Button,
  EL03Input,
  EL05Card,
  EL08IconButton,
  EL14IconTile,
  EL15GlassDialog,
  GlassSelect,
} from '../../components/glass';

interface TripNotesDocsSectionProps {
  trip: Trip;
  compact?: boolean;
  readOnly?: boolean;
  onUpdateTrip: (
    id: number,
    changes: Partial<Pick<Trip, 'notes' | 'documents'>>
  ) => Promise<void>;
  onOpenWallet?: () => void;
  onNotify: (msg: string) => void;
}

const DOC_TYPES: Array<{
  value: DocumentType;
  label: string;
  color: string;
  icon: React.ReactElement;
}> = [
  {
    value: 'flight',
    label: 'Flight',
    color: 'var(--cat-flights)',
    icon: <Plane size={18} strokeWidth={2} />,
  },
  {
    value: 'hotel',
    label: 'Hotel / Stay',
    color: 'var(--cat-lodging)',
    icon: <Hotel size={18} strokeWidth={2} />,
  },
  {
    value: 'ticket',
    label: 'Ticket / Pass',
    color: 'var(--cat-transit)',
    icon: <Ticket size={18} strokeWidth={2} />,
  },
  {
    value: 'id',
    label: 'ID / Insurance',
    color: 'var(--cat-food)',
    icon: <ShieldCheck size={18} strokeWidth={2} />,
  },
  {
    value: 'other',
    label: 'Document',
    color: 'var(--accent)',
    icon: <FileText size={18} strokeWidth={2} />,
  },
];

/**
 * SCR-02C Notes & Docs
 * Uses EL-01, EL-02 (.chip + .mono), EL-03, EL-05, EL-08, EL-14, EL-15.
 */
export const TripNotesDocsSection: React.FC<TripNotesDocsSectionProps> = ({
  trip,
  compact = false,
  readOnly = false,
  onUpdateTrip,
  onOpenWallet,
  onNotify,
}) => {
  const [notes, setNotes] = useState(trip.notes ?? '');
  const [notesDirty, setNotesDirty] = useState(false);

  const [docDialogOpen, setDocDialogOpen] = useState(false);
  const [docTitle, setDocTitle] = useState('');
  const [docType, setDocType] = useState<DocumentType>('flight');
  const [docRef, setDocRef] = useState('');
  const [docDetails, setDocDetails] = useState('');
  const [savingDoc, setSavingDoc] = useState(false);
  const [copiedDocId, setCopiedDocId] = useState<string | null>(null);

  const prevTripIdRef = React.useRef<number | undefined>(trip.id);

  useEffect(() => {
    const tripChanged = prevTripIdRef.current !== trip.id;
    prevTripIdRef.current = trip.id;
    if (tripChanged || !notesDirty) {
      setNotes(trip.notes ?? '');
      if (tripChanged) {
        setNotesDirty(false);
        setCopiedDocId(null);
      }
    }
  }, [trip.id, trip.notes, notesDirty]);

  useEffect(() => {
    if (!trip.cloudId) return;
    const entityKey = `trip:${trip.cloudId}`;
    if (!readOnly && notesDirty) {
      setActiveEditingEntity(entityKey, ['notes']);
      return () => clearActiveEditingEntity(entityKey);
    }
    clearActiveEditingEntity(entityKey);
    return undefined;
  }, [trip.cloudId, readOnly, notesDirty]);

  useEffect(() => {
    if (!copiedDocId) return;
    const timer = window.setTimeout(() => setCopiedDocId(null), 1800);
    return () => window.clearTimeout(timer);
  }, [copiedDocId]);

  const documents = trip.documents ?? [];

  const handleSaveNotes = async () => {
    if (readOnly || trip.id === undefined || !notesDirty) return;
    await onUpdateTrip(trip.id, { notes });
    setNotesDirty(false);
    onNotify('Trip notes saved');
  };

  const handleAddDocument = async (e: React.FormEvent) => {
    e.preventDefault();
    if (readOnly || !docTitle.trim() || trip.id === undefined || savingDoc) return;

    setSavingDoc(true);
    try {
      const newDoc: TripDocument = {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        title: docTitle.trim().slice(0, 120),
        type: docType,
        reference: docRef.trim().slice(0, 120) || undefined,
        details: docDetails.trim().slice(0, 500) || undefined,
      };

      await onUpdateTrip(trip.id, {
        documents: [newDoc, ...documents],
      });

      setDocTitle('');
      setDocType('flight');
      setDocRef('');
      setDocDetails('');
      setDocDialogOpen(false);
      onNotify('Document added');
    } finally {
      setSavingDoc(false);
    }
  };

  const handleDeleteDocument = async (docId: string) => {
    if (readOnly || trip.id === undefined) return;
    await onUpdateTrip(trip.id, {
      documents: documents.filter((d) => d.id !== docId),
    });
    onNotify('Document removed');
  };

  const handleCopyRef = async (docId: string, refText: string) => {
    try {
      await navigator.clipboard.writeText(refText);
      setCopiedDocId(docId);
      onNotify(`Copied "${refText}"`);
    } catch {
      onNotify('Unable to copy');
    }
  };

  return (
    <div className="grid grid-cols-1 gap-4 items-start">
      {/* Bookings & Documents Card (EL-05) */}
      <EL05Card>
        <div className="flex items-center justify-between gap-2 mb-3.5 flex-wrap">
          <h3 className="label text-[var(--ct)]">Bookings &amp; Documents</h3>
          <div className="flex items-center gap-1.5 shrink-0">
            {onOpenWallet && (
              <EL01Button
                size="sm"
                variant="glass"
                startIcon={<WalletCards size={15} strokeWidth={2} />}
                onClick={onOpenWallet}
              >
                Wallet
              </EL01Button>
            )}
            {!readOnly && (
              <EL01Button
                size="sm"
                variant="tinted"
                startIcon={<Plus size={16} strokeWidth={2} />}
                onClick={() => setDocDialogOpen(true)}
              >
                Add
              </EL01Button>
            )}
          </div>
        </div>

        {documents.length === 0 ? (
          <p className="text-[13px] text-[var(--ct2)] leading-relaxed">
            {readOnly
              ? 'No bookings or documents have been added to this trip yet.'
              : 'Save flight confirmation numbers, hotel check-in codes, eSIM details, or policy numbers for offline access.'}
          </p>
        ) : (
          <div className="flex flex-col gap-2.5">
            {documents.map((doc) => {
              const meta = DOC_TYPES.find((t) => t.value === doc.type) ?? DOC_TYPES[4];
              return (
                <div
                  key={doc.id}
                  className="rounded-[var(--r-field)] bg-[var(--field)] p-3.5 flex items-start gap-3"
                >
                  <EL14IconTile bgColor={meta.color} fgColor="#FFFFFF">
                    {meta.icon}
                  </EL14IconTile>

                  <div className="flex-1 min-w-0">
                    <div className="text-[15px] font-bold text-[var(--ct)] leading-snug break-words">
                      {doc.title}
                    </div>

                    {doc.reference && (
                      <button
                        type="button"
                        onClick={() => void handleCopyRef(doc.id, doc.reference!)}
                        aria-label={`Copy reference ${doc.reference}`}
                        className="chip gap-1.5 max-w-full bg-[var(--tint)] text-[var(--accent)] font-mono mt-2 cursor-pointer border-0 transition-transform active:scale-95"
                      >
                        <span className="truncate">Ref: {doc.reference}</span>
                        {copiedDocId === doc.id ? (
                          <Check size={12} strokeWidth={2.4} className="shrink-0" />
                        ) : (
                          <Copy size={12} strokeWidth={2} className="shrink-0" />
                        )}
                      </button>
                    )}

                    {doc.details && (
                      <p className="selectable mt-2 text-[13px] text-[var(--ct2)] whitespace-pre-line break-words">
                        {doc.details}
                      </p>
                    )}
                  </div>

                  {!readOnly && (
                    <EL08IconButton
                      variant="ghost"
                      aria-label="Delete document"
                      onClick={() => void handleDeleteDocument(doc.id)}
                    >
                      <Trash2 size={16} strokeWidth={2} className="text-[var(--ct2)]" />
                    </EL08IconButton>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </EL05Card>

      {/* Trip Notes Card (EL-05) */}
      <EL05Card>
        <div className="flex items-center justify-between gap-2 mb-3">
          <h3 className="label text-[var(--ct)]">Trip Notes</h3>
          {!readOnly && notesDirty && (
            <EL01Button
              size="sm"
              variant="primary"
              startIcon={<Check size={15} strokeWidth={2} />}
              onClick={() => void handleSaveNotes()}
            >
              Save
            </EL01Button>
          )}
        </div>

        <textarea
          rows={compact ? 5 : 6}
          maxLength={10000}
          readOnly={readOnly}
          placeholder={
            readOnly
              ? 'No trip notes added yet.'
              : 'Jot down local phrases, emergency contacts, transit tips, or restaurant recommendations...'
          }
          aria-label="Trip Notes"
          value={notes}
          onChange={(e) => {
            if (readOnly) return;
            setNotes(e.target.value);
            setNotesDirty(true);
          }}
          onBlur={() => {
            if (!readOnly) void handleSaveNotes();
          }}
          className="field !h-auto w-full !py-3.5 resize-y min-h-[132px] placeholder:text-[var(--ct2)]"
        />
      </EL05Card>

      {/* Add Document GlassDialog (EL-15) */}
      <EL15GlassDialog
        open={docDialogOpen}
        onClose={() => setDocDialogOpen(false)}
        title="Add Booking or Document"
        subtitle="Stored offline with your trip for quick access."
        footer={
          <>
            <EL01Button variant="glass" onClick={() => setDocDialogOpen(false)}>
              Cancel
            </EL01Button>
            <EL01Button
              type="submit"
              form="add-doc-form"
              variant="primary"
              disabled={!docTitle.trim()}
              loading={savingDoc}
            >
              Save
            </EL01Button>
          </>
        }
      >
        <form
          id="add-doc-form"
          onSubmit={handleAddDocument}
          className="flex flex-col gap-3.5 pt-1"
        >
          <GlassSelect
            variant="field"
            id="doc-type-select"
            label="Type"
            value={docType}
            onChange={(val) => setDocType(val as DocumentType)}
            options={DOC_TYPES.map((t) => ({
              value: t.value,
              label: t.label,
              icon: <span className="text-[var(--accent)]">{t.icon}</span>,
            }))}
            menuMaxWidth={220}
          />

          <EL03Input
            label="Title"
            placeholder="e.g., SQ638 Outbound Flight, Hotel Check-in"
            value={docTitle}
            onChange={(e) => setDocTitle(e.target.value)}
            maxLength={120}
            required
            autoFocus
          />

          <EL03Input
            label="Booking / Reference Code (Optional)"
            placeholder="e.g., ABC123"
            value={docRef}
            onChange={(e) => setDocRef(e.target.value)}
            maxLength={120}
          />

          <div className="flex flex-col gap-1.5">
            <label htmlFor="doc-details-textarea" className="caption font-bold px-1">
              Details (Optional)
            </label>
            <textarea
              id="doc-details-textarea"
              rows={3}
              maxLength={500}
              placeholder="Terminal, check-in window, address, seat numbers..."
              value={docDetails}
              onChange={(e) => setDocDetails(e.target.value)}
              className="field !h-auto w-full !py-3 resize-y placeholder:text-[var(--ct2)]"
            />
          </div>
        </form>
      </EL15GlassDialog>
    </div>
  );
};
