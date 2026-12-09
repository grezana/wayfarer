import React, { useState } from 'react';
import { Check, ListChecks, Pencil, Plus, Trash2, X } from 'lucide-react';
import { useChecklist } from '../../db';
import {
  EL01Button,
  EL02Chip,
  EL03Input,
  EL05Card,
  EL07ProgressBar,
  EL08IconButton,
  EL11Checkbox,
  EL13ListRow,
  EL14IconTile,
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

/**
 * SCR-02B Packing
 * Uses EL-01, EL-02, EL-03, EL-05, EL-07, EL-08, EL-11, EL-13, EL-14.
 */
export const TripChecklistSection: React.FC<TripChecklistSectionProps> = ({
  tripId,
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
    <div className="grid grid-cols-1 gap-4 items-start">
      {/* Progress & Add Item Card (EL-05) */}
      <EL05Card>
        <div className="flex items-center justify-between gap-2 mb-3">
          <h3 className="section text-[var(--t)]">Packing</h3>
          <EL02Chip
            tone={allPacked ? 'success' : 'accent'}
            label={
              <span className="tabular-nums">
                {completedCount} / {items.length} packed
              </span>
            }
          />
        </div>

        <EL07ProgressBar
          value={progress}
          tone="accent"
          label="Progress"
          valueText={`${progress}%`}
        />

        <form onSubmit={handleAdd} className="mt-4 flex items-center gap-2">
          <div className="flex-1 min-w-0">
            <EL03Input
              placeholder="Add packing item..."
              aria-label="Add packing item"
              value={text}
              onChange={(e) => setText(e.target.value)}
            />
          </div>
          <EL01Button
            type="submit"
            variant="primary"
            size="sm"
            startIcon={<Plus size={16} strokeWidth={2} />}
            disabled={!text.trim() || adding}
            loading={adding}
          >
            Add
          </EL01Button>
        </form>
      </EL05Card>

      {/* Checklist Rows (EL-13 + EL-11) or Empty State */}
      {items.length === 0 ? (
        <EL05Card
          style={{ borderColor: 'var(--glass-b)' }}
          className="border-dashed border-2 text-center flex flex-col items-center gap-2.5"
        >
          <EL14IconTile>
            <ListChecks size={20} strokeWidth={2} />
          </EL14IconTile>
          <div className="text-[15px] font-bold text-[var(--t)]">Empty packing list</div>
          <p className="text-[13px] text-[var(--t2)] max-w-[260px]">
            Add your own items or load a starter travel essentials list.
          </p>
          <EL01Button variant="tinted" size="sm" onClick={handleAddStarterPack}>
            Load Travel Essentials
          </EL01Button>
        </EL05Card>
      ) : (
        <EL05Card padding="none" className="overflow-hidden">
          <div className="divide-y divide-[var(--glass-b)]">
            {items.map((item) => {
              const isEditing = item.id !== undefined && editingId === item.id;

              return (
                <EL13ListRow
                  key={item.id}
                  onClick={() => {
                    if (!isEditing && item.id !== undefined) {
                      void toggleChecklistItem(item.id);
                    }
                  }}
                  className={[
                    'min-h-[54px] transition-colors',
                    isEditing ? 'cursor-default' : 'cursor-pointer hover:bg-[var(--tint)]',
                  ].join(' ')}
                >
                  <div onClick={(e) => e.stopPropagation()} className="shrink-0">
                    <EL11Checkbox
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
                        <EL03Input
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
                      <EL08IconButton
                        variant="tinted"
                        aria-label="Save item"
                        disabled={!editingText.trim()}
                        onClick={() => void saveEditing()}
                      >
                        <Check size={16} strokeWidth={2} />
                      </EL08IconButton>
                      <EL08IconButton
                        variant="ghost"
                        aria-label="Cancel edit"
                        onClick={cancelEditing}
                      >
                        <X size={16} strokeWidth={2} />
                      </EL08IconButton>
                    </div>
                  ) : (
                    <>
                      <span
                        className={[
                          'flex-1 min-w-0 text-[15px] font-medium break-words',
                          item.completed
                            ? 'line-through text-[var(--t2)]'
                            : 'text-[var(--t)]',
                        ].join(' ')}
                      >
                        {item.text}
                      </span>

                      <div className="flex items-center shrink-0">
                        <EL08IconButton
                          variant="ghost"
                          aria-label="Edit item"
                          onClick={(e) => {
                            e.stopPropagation();
                            if (item.id !== undefined) {
                              startEditing(item.id, item.text);
                            }
                          }}
                        >
                          <Pencil size={15} strokeWidth={2} className="text-[var(--t2)]" />
                        </EL08IconButton>

                        <EL08IconButton
                          variant="ghost"
                          aria-label="Delete item"
                          onClick={(e) => {
                            e.stopPropagation();
                            if (item.id !== undefined) {
                              void deleteChecklistItem(item.id);
                            }
                          }}
                        >
                          <Trash2 size={15} strokeWidth={2} className="text-[var(--t2)]" />
                        </EL08IconButton>
                      </div>
                    </>
                  )}
                </EL13ListRow>
              );
            })}
          </div>
        </EL05Card>
      )}
    </div>
  );
};
