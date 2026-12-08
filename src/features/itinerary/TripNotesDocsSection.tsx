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
} from 'lucide-react';
import type { DocumentType, Trip, TripDocument } from '../../db';
import {
  GlassButton,
  GlassCard,
  GlassDialog,
  GlassIconButton,
  GlassInput,
} from '../../components/glass';

interface TripNotesDocsSectionProps {
  trip: Trip;
  compact?: boolean;
  onUpdateTrip: (
    id: number,
    changes: Partial<Pick<Trip, 'notes' | 'documents'>>
  ) => Promise<void>;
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
    color: '#006493',
    icon: <Plane size={18} strokeWidth={2} />,
  },
  {
    value: 'hotel',
    label: 'Hotel / Stay',
    color: '#5B4B8A',
    icon: <Hotel size={18} strokeWidth={2} />,
  },
  {
    value: 'ticket',
    label: 'Ticket / Pass',
    color: '#2E6B3E',
    icon: <Ticket size={18} strokeWidth={2} />,
  },
  {
    value: 'id',
    label: 'ID / Insurance',
    color: '#006A6A',
    icon: <ShieldCheck size={18} strokeWidth={2} />,
  },
  {
    value: 'other',
    label: 'Document',
    color: '#4A6363',
    icon: <FileText size={18} strokeWidth={2} />,
  },
];

export const TripNotesDocsSection: React.FC<TripNotesDocsSectionProps> = ({
  trip,
  compact = false,
  onUpdateTrip,
  onNotify,
}) => {
  const [notes, setNotes] = useState(trip.notes ?? '');
  const [notesDirty, setNotesDirty] = useState(false);

  const [docDialogOpen, setDocDialogOpen] = useState(false);
  const [docTitle, setDocTitle] = useState('');
  const [docType, setDocType] = useState<DocumentType>('flight');
  const [docRef, setDocRef] = useState('');
  const [docDetails, setDocDetails] = useState('');

  useEffect(() => {
    setNotes(trip.notes ?? '');
    setNotesDirty(false);
  }, [trip.id, trip.notes]);

  const documents = trip.documents ?? [];

  const handleSaveNotes = async () => {
    if (trip.id === undefined || !notesDirty) return;
    await onUpdateTrip(trip.id, { notes });
    setNotesDirty(false);
    onNotify('Trip notes saved');
  };

  const handleAddDocument = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!docTitle.trim() || trip.id === undefined) return;

    const newDoc: TripDocument = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      title: docTitle.trim(),
      type: docType,
      reference: docRef.trim() || undefined,
      details: docDetails.trim() || undefined,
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
  };

  const handleDeleteDocument = async (docId: string) => {
    if (trip.id === undefined) return;
    await onUpdateTrip(trip.id, {
      documents: documents.filter((d) => d.id !== docId),
    });
    onNotify('Document removed');
  };

  const handleCopyRef = async (refText: string) => {
    try {
      await navigator.clipboard.writeText(refText);
      onNotify(`Copied "${refText}"`);
    } catch {
      onNotify('Unable to copy');
    }
  };

  return (
    <div
      className={[
        'grid gap-4 items-start',
        compact ? 'grid-cols-1' : 'grid-cols-1 min-[700px]:grid-cols-1',
      ].join(' ')}
    >
      {/* Bookings & Documents Card */}
      <GlassCard padding={compact ? 'sm' : 'md'}>
        <div className="flex items-center justify-between gap-2 mb-3.5">
          <h3
            className="text-[17px] font-bold text-[var(--tm-text)]"
            style={{ fontFamily: 'var(--tm-font-heading)' }}
          >
            Bookings &amp; Documents
          </h3>
          <GlassButton
            size="sm"
            variant="tinted"
            startIcon={<Plus size={16} strokeWidth={2} />}
            onClick={() => setDocDialogOpen(true)}
          >
            Add
          </GlassButton>
        </div>

        {documents.length === 0 ? (
          <p className="text-[13px] font-medium text-[var(--tm-text-secondary)] leading-relaxed">
            Save flight confirmation numbers, hotel check-in codes, eSIM details, or policy numbers for offline access.
          </p>
        ) : (
          <div className="flex flex-col gap-2.5">
            {documents.map((doc) => {
              const meta = DOC_TYPES.find((t) => t.value === doc.type) ?? DOC_TYPES[4];
              return (
                <div
                  key={doc.id}
                  className="tm-glass-surface rounded-[20px] p-3.5 flex items-start gap-3"
                >
                  <span
                    className="inline-flex items-center justify-center w-10 h-10 rounded-[12px] shrink-0 mt-0.5"
                    style={{
                      backgroundColor: 'var(--tm-accent-tint)',
                      color: 'var(--tm-accent)',
                      border: '1px solid var(--tm-accent-tint-border)',
                    }}
                  >
                    {meta.icon}
                  </span>

                  <div className="flex-1 min-w-0">
                    <div className="text-[14px] font-bold text-[var(--tm-text)] leading-snug break-words">
                      {doc.title}
                    </div>

                    {doc.reference && (
                      <button
                        type="button"
                        onClick={() => void handleCopyRef(doc.reference!)}
                        aria-label={`Copy reference ${doc.reference}`}
                        className="mt-1.5 inline-flex items-center gap-1.5 rounded-full px-3 py-1 min-h-[28px] bg-[var(--tm-accent-tint)] border border-[var(--tm-accent-tint-border)] text-[var(--tm-accent)] font-mono text-[12px] font-semibold cursor-pointer transition-transform active:scale-95"
                      >
                        <span>Ref: {doc.reference}</span>
                        <Copy size={12} strokeWidth={2} />
                      </button>
                    )}

                    {doc.details && (
                      <p className="mt-2 text-[13px] font-medium text-[var(--tm-text-secondary)] whitespace-pre-line break-words">
                        {doc.details}
                      </p>
                    )}
                  </div>

                  <GlassIconButton
                    variant="ghost"
                    aria-label="Delete document"
                    onClick={() => void handleDeleteDocument(doc.id)}
                  >
                    <Trash2
                      size={16}
                      strokeWidth={2}
                      className="text-[var(--tm-text-secondary)]"
                    />
                  </GlassIconButton>
                </div>
              );
            })}
          </div>
        )}
      </GlassCard>

      {/* Trip Notes Card */}
      <GlassCard padding={compact ? 'sm' : 'md'}>
        <div className="flex items-center justify-between gap-2 mb-3">
          <h3
            className="text-[17px] font-bold text-[var(--tm-text)]"
            style={{ fontFamily: 'var(--tm-font-heading)' }}
          >
            Trip Notes
          </h3>
          {notesDirty && (
            <GlassButton
              size="sm"
              variant="primary"
              startIcon={<Check size={15} strokeWidth={2} />}
              onClick={() => void handleSaveNotes()}
            >
              Save
            </GlassButton>
          )}
        </div>

        <textarea
          rows={compact ? 5 : 6}
          placeholder="Jot down local phrases, emergency contacts, transit tips, or restaurant recommendations..."
          aria-label="Trip Notes"
          value={notes}
          onChange={(e) => {
            setNotes(e.target.value);
            setNotesDirty(true);
          }}
          onBlur={() => void handleSaveNotes()}
          style={{
            background: 'var(--tm-glass-fill)',
            backdropFilter: 'var(--tm-glass-blur)',
            WebkitBackdropFilter: 'var(--tm-glass-blur)',
          }}
          className="w-full rounded-[18px] p-3.5 text-[14px] font-medium text-[var(--tm-text)] placeholder:text-[var(--tm-text-secondary)] placeholder:opacity-75 border border-[var(--tm-glass-border)] focus:outline-none focus:ring-2 focus:ring-[var(--tm-accent)] resize-y min-h-[132px]"
        />
      </GlassCard>

      {/* Add Document GlassDialog */}
      <GlassDialog
        open={docDialogOpen}
        onClose={() => setDocDialogOpen(false)}
        title="Add Booking or Document"
        subtitle="Stored offline with your trip for quick access."
        footer={
          <>
            <GlassButton variant="glass" onClick={() => setDocDialogOpen(false)}>
              Cancel
            </GlassButton>
            <GlassButton
              type="submit"
              form="add-doc-form"
              variant="primary"
              disabled={!docTitle.trim()}
            >
              Save
            </GlassButton>
          </>
        }
      >
        <form
          id="add-doc-form"
          onSubmit={handleAddDocument}
          className="flex flex-col gap-3.5 pt-1"
        >
          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="doc-type-select"
              className="tm-label px-1 text-[var(--tm-text-secondary)]"
            >
              Type
            </label>
            <select
              id="doc-type-select"
              value={docType}
              onChange={(e) => setDocType(e.target.value as DocumentType)}
              style={{
                background: 'var(--tm-glass-fill)',
                backdropFilter: 'var(--tm-glass-blur)',
                WebkitBackdropFilter: 'var(--tm-glass-blur)',
              }}
              className="w-full min-h-[44px] rounded-[18px] px-3.5 text-[14px] font-semibold text-[var(--tm-text)] border border-[var(--tm-glass-border)] focus:outline-none focus:ring-2 focus:ring-[var(--tm-accent)]"
            >
              {DOC_TYPES.map((t) => (
                <option key={t.value} value={t.value}>
                  {t.label}
                </option>
              ))}
            </select>
          </div>

          <GlassInput
            label="Title"
            placeholder="e.g., SQ638 Outbound Flight, Hotel Check-in"
            value={docTitle}
            onChange={(e) => setDocTitle(e.target.value)}
            required
            autoFocus
          />

          <GlassInput
            label="Booking / Reference Code (Optional)"
            placeholder="e.g., ABC123"
            value={docRef}
            onChange={(e) => setDocRef(e.target.value)}
          />

          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="doc-details-textarea"
              className="tm-label px-1 text-[var(--tm-text-secondary)]"
            >
              Details (Optional)
            </label>
            <textarea
              id="doc-details-textarea"
              rows={3}
              placeholder="Terminal, check-in window, address, seat numbers..."
              value={docDetails}
              onChange={(e) => setDocDetails(e.target.value)}
              style={{
                background: 'var(--tm-glass-fill)',
                backdropFilter: 'var(--tm-glass-blur)',
                WebkitBackdropFilter: 'var(--tm-glass-blur)',
              }}
              className="w-full rounded-[18px] p-3.5 text-[14px] font-medium text-[var(--tm-text)] placeholder:text-[var(--tm-text-secondary)] placeholder:opacity-75 border border-[var(--tm-glass-border)] focus:outline-none focus:ring-2 focus:ring-[var(--tm-accent)] resize-y"
            />
          </div>
        </form>
      </GlassDialog>
    </div>
  );
};
