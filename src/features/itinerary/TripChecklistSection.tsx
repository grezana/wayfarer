import React, { useState } from 'react';
import {
  Check,
  ListChecks,
  Pencil,
  Plus,
  Trash2,
  X,
} from 'lucide-react';
import { useChecklist } from '../../db';
import {
  GlassButton,
  GlassCard,
  GlassCheckbox,
  GlassChip,
  GlassIconButton,
  GlassInput,
  GlassProgressBar,
} from '../../components/glass';

interface TripChecklistSectionProps {
  tripId: number;
  compact?: boolean;
}

const STARTER_PACKING_ITEMS: string[] = [
  'Passport & travel insurance PDF',
  'Universal travel adapter & charger',
  'Power bank & charging cables',
  'Local currency / travel card',
  'Daily medications & basic first-aid',
  'Comfortable walking shoes',
];

export const TripChecklistSection: React.FC<TripChecklistSectionProps> = ({
  tripId,
  compact = false,
}) => {
  const {
    items,
    addChecklistItem,
    updateChecklistItem,
    toggleChecklistItem,
    deleteChecklistItem,
  } = useChecklist(tripId);

  const [text, setText] = useState('');
  const [adding, setAdding] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editingText, setEditingText] = useState('');

  const completedCount = items.filter((i) => i.completed).length;
  const progress = items.length > 0 ? Math.round((completedCount / items.length) * 100) : 0;
  const allPacked = progress === 100 && items.length > 0;

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = text.trim();
    if (!trimmed || adding) return;

    setAdding(true);
    try {
      await addChecklistItem({
        tripId,
        text: trimmed,
        completed: false,
        order: items.length,
      });
      setText('');
    } finally {
      setAdding(false);
    }
  };

  const handleAddStarterPack = async () => {
    const existingTexts = new Set(items.map((i) => i.text.toLowerCase()));
    let nextOrder = items.length;
    for (const starterText of STARTER_PACKING_ITEMS) {
      if (!existingTexts.has(starterText.toLowerCase())) {
        await addChecklistItem({
          tripId,
          text: starterText,
          completed: false,
          order: nextOrder++,
        });
      }
    }
  };

  const startEditing = (id: number, currentText: string) => {
    setEditingId(id);
    setEditingText(currentText);
  };

  const cancelEditing = () => {
    setEditingId(null);
    setEditingText('');
  };

  const saveEditing = async () => {
    if (editingId === null) return;
    const trimmed = editingText.trim();
    if (!trimmed) return;
    await updateChecklistItem(editingId, { text: trimmed });
    setEditingId(null);
    setEditingText('');
  };

  return (
    <div
      className={[
        'grid gap-4 items-start',
        compact ? 'grid-cols-1' : 'grid-cols-1 min-[700px]:grid-cols-1',
      ].join(' ')}
    >
      {/* Progress & Add Item Card */}
      <GlassCard padding={compact ? 'sm' : 'md'}>
        <div className="flex items-center justify-between gap-2 mb-3">
          <h3
            className="text-[17px] font-bold text-[var(--tm-text)]"
            style={{ fontFamily: 'var(--tm-font-heading)' }}
          >
            Packing
          </h3>
          <GlassChip
            tone={allPacked ? 'success' : 'accent'}
            label={
              <span className="tabular-nums">
                {completedCount} / {items.length} packed
              </span>
            }
          />
        </div>

        <GlassProgressBar
          value={progress}
          tone={allPacked ? 'success' : 'accent'}
          height="sm"
          label="Progress"
          valueText={`${progress}%`}
        />

        <form onSubmit={handleAdd} className="mt-4 flex items-center gap-2">
          <div className="flex-1 min-w-0">
            <GlassInput
              placeholder="Add packing item..."
              aria-label="Add packing item"
              value={text}
              onChange={(e) => setText(e.target.value)}
            />
          </div>
          <GlassButton
            type="submit"
            variant="primary"
            size="sm"
            startIcon={<Plus size={16} strokeWidth={2} />}
            disabled={!text.trim() || adding}
            loading={adding}
          >
            Add
          </GlassButton>
        </form>
      </GlassCard>

      {/* Checklist Rows or Empty State */}
      {items.length === 0 ? (
        <GlassCard
          padding={compact ? 'sm' : 'md'}
          className="border-dashed border-2 border-[var(--tm-accent-tint-border)] text-center flex flex-col items-center gap-2.5"
        >
          <span
            className="w-11 h-11 rounded-[14px] inline-flex items-center justify-center"
            style={{
              backgroundColor: 'var(--tm-accent-tint)',
              color: 'var(--tm-accent)',
            }}
          >
            <ListChecks size={22} strokeWidth={2} />
          </span>
          <div className="text-[15px] font-bold text-[var(--tm-text)]">
            Empty packing list
          </div>
          <p className="text-[13px] font-medium text-[var(--tm-text-secondary)] max-w-[260px]">
            Add your own items or load a starter travel essentials list.
          </p>
          <GlassButton variant="tinted" size="sm" onClick={handleAddStarterPack}>
            Load Travel Essentials
          </GlassButton>
        </GlassCard>
      ) : (
        <GlassCard padding="none" className="overflow-hidden">
          <div className="divide-y divide-[var(--tm-glass-border)]/70">
            {items.map((item) => {
              const isEditing = item.id !== undefined && editingId === item.id;

              return (
                <div
                  key={item.id}
                  onClick={() => {
                    if (!isEditing && item.id !== undefined) {
                      void toggleChecklistItem(item.id);
                    }
                  }}
                  className={[
                    'flex items-center gap-2 px-3.5 py-1.5 min-h-[52px] transition-colors',
                    isEditing
                      ? 'cursor-default'
                      : 'cursor-pointer hover:bg-[var(--tm-glass-fill-hover)]',
                  ].join(' ')}
                >
                  <div
                    onClick={(e) => e.stopPropagation()}
                    className="shrink-0"
                  >
                    <GlassCheckbox
                      checked={item.completed}
                      disabled={isEditing}
                      ariaLabel={`Mark "${item.text}" as ${item.completed ? 'unpacked' : 'packed'}`}
                      onChange={() => {
                        if (item.id !== undefined) {
                          void toggleChecklistItem(item.id);
                        }
                      }}
                    />
                  </div>

                  {isEditing ? (
                    <div
                      className="flex items-center gap-1.5 flex-1 min-w-0"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <div className="flex-1 min-w-0">
                        <GlassInput
                          autoFocus
                          value={editingText}
                          onChange={(e) => setEditingText(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                              e.preventDefault();
                              void saveEditing();
                            } else if (e.key === 'Escape') {
                              cancelEditing();
                            }
                          }}
                          aria-label="Edit checklist item"
                        />
                      </div>
                      <GlassIconButton
                        variant="tinted"
                        aria-label="Save item"
                        disabled={!editingText.trim()}
                        onClick={() => void saveEditing()}
                      >
                        <Check size={16} strokeWidth={2} />
                      </GlassIconButton>
                      <GlassIconButton
                        variant="ghost"
                        aria-label="Cancel edit"
                        onClick={cancelEditing}
                      >
                        <X size={16} strokeWidth={2} />
                      </GlassIconButton>
                    </div>
                  ) : (
                    <>
                      <span
                        className={[
                          'flex-1 min-w-0 text-[14px] font-medium break-words py-2',
                          item.completed
                            ? 'line-through text-[var(--tm-text-secondary)]'
                            : 'text-[var(--tm-text)]',
                        ].join(' ')}
                      >
                        {item.text}
                      </span>

                      <div className="flex items-center shrink-0">
                        <GlassIconButton
                          variant="ghost"
                          aria-label="Edit item"
                          onClick={(e) => {
                            e.stopPropagation();
                            if (item.id !== undefined) {
                              startEditing(item.id, item.text);
                            }
                          }}
                        >
                          <Pencil
                            size={15}
                            strokeWidth={2}
                            className="text-[var(--tm-text-secondary)]"
                          />
                        </GlassIconButton>

                        <GlassIconButton
                          variant="ghost"
                          aria-label="Delete item"
                          onClick={(e) => {
                            e.stopPropagation();
                            if (item.id !== undefined) {
                              void deleteChecklistItem(item.id);
                            }
                          }}
                        >
                          <Trash2
                            size={15}
                            strokeWidth={2}
                            className="text-[var(--tm-text-secondary)]"
                          />
                        </GlassIconButton>
                      </div>
                    </>
                  )}
                </div>
              );
            })}
          </div>
        </GlassCard>
      )}
    </div>
  );
};
