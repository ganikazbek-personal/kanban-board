import { Check, Tag } from 'lucide-react';
import { LABELS } from '../data/seed';
import { useBoardStore } from '../store/boardStore';
import type { LabelColor } from '../types';

interface Props {
  cardId: string;
}

export default function LabelPicker({ cardId }: Props) {
  const card = useBoardStore((s) => s.cards[cardId]);
  const toggleLabel = useBoardStore((s) => s.toggleLabel);
  const addActivity = useBoardStore((s) => s.addActivity);

  if (!card) return null;

  function handleToggle(labelId: LabelColor) {
    if (!card) return;
    const hasLabel = card.labels.includes(labelId);
    const label = LABELS.find((l) => l.id === labelId);
    toggleLabel(cardId, labelId);
    if (label) {
      addActivity(cardId, hasLabel ? 'label_removed' : 'label_added', {
        labelName: label.name,
      });
    }
  }

  return (
    <div className="mb-4">
      <div className="flex items-center gap-1.5 mb-2">
        <Tag className="w-3.5 h-3.5 text-slate-400" />
        <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Labels</h3>
      </div>
      <div className="space-y-1">
        {LABELS.map((label) => {
          const isActive = card.labels.includes(label.id);
          return (
            <button
              key={label.id}
              onClick={() => handleToggle(label.id)}
              className="w-full flex items-center gap-2 px-2 py-1.5 rounded-lg hover:bg-slate-50 transition-colors text-left"
            >
              <span
                className="w-8 h-5 rounded text-xs font-medium flex items-center justify-center flex-shrink-0"
                style={{ backgroundColor: label.color }}
              />
              <span className="text-xs text-slate-700 flex-1">{label.name}</span>
              {isActive && <Check className="w-3.5 h-3.5 text-indigo-600 flex-shrink-0" />}
            </button>
          );
        })}
      </div>

      {/* Active labels preview */}
      {card.labels.length > 0 && (
        <div className="flex flex-wrap gap-1 mt-2">
          {card.labels.map((labelId) => {
            const label = LABELS.find((l) => l.id === labelId);
            if (!label) return null;
            return (
              <span
                key={labelId}
                className="px-2 py-0.5 rounded-full text-xs font-medium"
                style={{ backgroundColor: label.color, color: label.textColor }}
              >
                {label.name}
              </span>
            );
          })}
        </div>
      )}
    </div>
  );
}
