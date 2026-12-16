import React, { useEffect, useState } from 'react';
import { ListChecks, Plus, Trash2 } from 'lucide-react';
import { useChecklist, type ChecklistItem } from '../../db';
import {
  clearActiveEditingEntity,
  setActiveEditingEntity,
} from '../../firebase/syncStatusStore';
import {
  EL01Button,
  EL02Chip,
  EL03Input,
  EL05Card,
  EL07ProgressBar,
  EL14IconTile,
  EL16Toast,
  GroupedList,
} from '../../components/glass';
import { SwipeableChecklistItem } from './SwipeableChecklistItem';

interface TripChecklistSectionProps {
  tripId: number;
  compact?: boolean;
  readOnly?: boolean;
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
 * Tap checkbox to check/uncheck, tap item to edit inline, swipe left to delete with undo toast.
 */
export const TripChecklistSection: React.FC<TripChecklistSectionProps> = ({
  tripId,
  readOnly = false,
}) => {
  const {
    items,
    addChecklistItem,
    updateChecklistItem,
    toggleChecklistItem,
    deleteChecklistItem,
    restoreChecklistItem,
  } = useChecklist(tripId);

  const [text, setText] = useState('');
  const [adding, setAdding] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editingText, setEditingText] = useState('');
  const [swipedItemId, setSwipedItemId] = useState<number | null>(null);
  const [deletedItemSnapshot, setDeletedItemSnapshot] = useState<ChecklistItem | null>(
    null
  );
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    setEditingId(null);
    setEditingText('');
    setSwipedItemId(null);
    setDeletedItemSnapshot(null);
    setToastMessage(null);
  }, [tripId]);

  useEffect(() => {
    if (readOnly || editingId === null) return;
    const editingItem = items.find((i) => i.id === editingId);
    if (!editingItem?.cloudId) return;
    const entityKey = `packing:${editingItem.cloudId}`;
    setActiveEditingEntity(entityKey, ['text']);
    return () => clearActiveEditingEntity(entityKey);
  }, [readOnly, editingId, items]);

  const completedCount = items.filter((i) => i.completed).length;
  const progress = items.length > 0 ? Math.round((completedCount / items.length) * 100) : 0;
  const allPacked = progress === 100 && items.length > 0;

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (readOnly) return;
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
      setSwipedItemId(null);
    } finally {
      setAdding(false);
    }
  };

  const handleAddStarterPack = async () => {
    if (readOnly) return;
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

  const startEditing = (item: ChecklistItem) => {
    if (readOnly || item.id === undefined) return;
    setSwipedItemId(null);
    setEditingId(item.id);
    setEditingText(item.text);
  };

  const cancelEditing = () => {
    setEditingId(null);
    setEditingText('');
  };

  const saveEditing = async () => {
    if (readOnly || editingId === null) return;
    const trimmed = editingText.trim();
    if (!trimmed) return;
    const targetId = editingId;
    setEditingId(null);
    setEditingText('');
    await updateChecklistItem(targetId, { text: trimmed });
  };

  const handleDeleteItem = async (item: ChecklistItem) => {
    if (readOnly || item.id === undefined) return;
    const snapshot: ChecklistItem = { ...item };
    if (editingId === item.id) {
      setEditingId(null);
      setEditingText('');
    }
    setSwipedItemId(null);
    setToastMessage(null);
    await deleteChecklistItem(item.id);
    setDeletedItemSnapshot(snapshot);
  };

  const handleUndoDelete = async () => {
    if (readOnly || !deletedItemSnapshot) return;
    const snapshot = deletedItemSnapshot;
    setDeletedItemSnapshot(null);
    await restoreChecklistItem(snapshot);
    setToastMessage('Packing item restored');
  };

  return (
    <div className="grid grid-cols-1 gap-3.5 items-start">
      {/* Progress & Add Item Card (EL-05) */}
      <EL05Card>
        <div className="flex items-center justify-between gap-2 mb-3">
          <h3 className="label text-[var(--ct)]">Packing</h3>
          <EL02Chip
            tone={allPacked ? 'accent' : 'neutral'}
            className={allPacked ? '!bg-[var(--tint)]' : '!bg-[var(--field)]'}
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

        {!readOnly && (
          <form onSubmit={handleAdd} className="mt-4 flex items-center gap-2">
            <div className="flex-1 min-w-0">
              <EL03Input
                compact
                placeholder="Add packing item..."
                aria-label="Add packing item"
                maxLength={240}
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
        )}
      </EL05Card>

      {/* Checklist Cards or Empty State */}
      {items.length === 0 ? (
        <EL05Card className="border-dashed border-2 border-[var(--divider)] text-center flex flex-col items-center gap-2.5">
          <EL14IconTile>
            <ListChecks size={20} strokeWidth={2} />
          </EL14IconTile>
          <div className="label text-[var(--ct)]">Empty packing list</div>
          <p className="text-[13px] text-[var(--ct2)] max-w-[260px]">
            {readOnly
              ? 'No packing items have been added to this trip yet.'
              : 'Add your own items or load a starter travel essentials list.'}
          </p>
          {!readOnly && (
            <EL01Button variant="tinted" size="sm" onClick={handleAddStarterPack}>
              Load Travel Essentials
            </EL01Button>
          )}
        </EL05Card>
      ) : (
        <div className="flex flex-col gap-2 min-w-0">
          <div className="flex items-center justify-between gap-2 px-1">
            <span className="caption font-bold uppercase tracking-wide shrink-0">
              Checklist ({items.length})
            </span>
            <span className="caption truncate">
              {readOnly ? 'View only' : 'Tap box to check · Tap item to edit · Swipe to delete'}
            </span>
          </div>

          <GroupedList className="divide-y divide-[var(--divider)]">
            {items.map((item, idx) => {
              const isEditing = !readOnly && item.id !== undefined && editingId === item.id;
              return (
                <SwipeableChecklistItem
                  key={item.id ?? idx}
                  item={item}
                  readOnly={readOnly}
                  isEditing={isEditing}
                  editingText={editingText}
                  onEditingTextChange={setEditingText}
                  onStartEdit={(target) => {
                    if (!readOnly) startEditing(target);
                  }}
                  onSaveEdit={() => {
                    if (!readOnly) void saveEditing();
                  }}
                  onCancelEdit={cancelEditing}
                  onToggle={(target) => {
                    if (!readOnly && target.id !== undefined) {
                      setSwipedItemId(null);
                      void toggleChecklistItem(target.id);
                    }
                  }}
                  onDelete={(target) => {
                    if (!readOnly) void handleDeleteItem(target);
                  }}
                  isSwipeOpen={!readOnly && item.id !== undefined && swipedItemId === item.id}
                  onSwipeOpenChange={(open) => {
                    if (readOnly || item.id === undefined) return;
                    setSwipedItemId(open ? item.id : null);
                  }}
                />
              );
            })}
          </GroupedList>
        </div>
      )}

      <EL16Toast
        open={Boolean(toastMessage)}
        autoHideDuration={2600}
        onClose={() => setToastMessage(null)}
        message={toastMessage ?? ''}
      />

      {/* Delete Checklist Item Undo Toast (EL-16) */}
      <EL16Toast
        open={Boolean(deletedItemSnapshot)}
        onClose={() => setDeletedItemSnapshot(null)}
        autoHideDuration={5000}
        icon={<Trash2 size={18} strokeWidth={2} />}
        message={
          deletedItemSnapshot ? `Removed "${deletedItemSnapshot.text}"` : ''
        }
        action={
          <EL01Button
            variant="tinted"
            size="sm"
            onClick={() => void handleUndoDelete()}
          >
            Undo
          </EL01Button>
        }
      />
    </div>
  );
};
