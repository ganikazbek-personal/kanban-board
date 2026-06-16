import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { GripVertical, Calendar, CheckSquare } from 'lucide-react';
import { format, isPast, isWithinInterval, addDays } from 'date-fns';
import { cn } from '../lib/utils';
import type { Card } from '../types';
import { LABELS, USERS } from '../data/seed';
import { useBoardStore } from '../store/boardStore';

interface Props {
  card: Card;
  columnId: string;
  isOverlay?: boolean;
}

export default function CardComponent({ card, columnId, isOverlay }: Props) {
  const openCard = useBoardStore((s) => s.openCard);
  const columns = useBoardStore((s) => s.columns);

  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: card.id,
    data: { type: 'card', columnId },
    disabled: isOverlay,
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  const completedItems = card.checklist.filter((i) => i.completed).length;
  const totalItems = card.checklist.length;
  const checklistProgress = totalItems > 0 ? (completedItems / totalItems) * 100 : 0;

  // Determine if card is in "Done" column
  const isDone = Object.values(columns).some(
    (col) => col.id === columnId && col.title === 'Done'
  );

  function getDueDateStatus() {
    if (!card.dueDate) return null;
    const due = new Date(card.dueDate + 'T23:59:59');
    const now = new Date();

    if (isDone) return 'done';
    if (isPast(due)) return 'overdue';
    if (isWithinInterval(now, { start: now, end: addDays(now, 3) }) && isWithinInterval(due, { start: now, end: addDays(now, 3) })) return 'soon';
    return 'upcoming';
  }

  const dueDateStatus = getDueDateStatus();

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={cn(
        'bg-white rounded-xl border border-slate-200 shadow-sm hover:shadow-md transition-all cursor-pointer group relative',
        isDragging && 'opacity-40 rotate-1 shadow-lg',
        isOverlay && 'rotate-2 shadow-2xl'
      )}
      onClick={(e) => {
        // Don't open if clicking drag handle
        if ((e.target as HTMLElement).closest('[data-drag-handle]')) return;
        openCard(card.id);
      }}
    >
      {/* Drag handle */}
      <button
        data-drag-handle
        {...listeners}
        {...attributes}
        className="absolute top-2 right-2 p-0.5 rounded text-slate-300 hover:text-slate-500 opacity-0 group-hover:opacity-100 transition-opacity cursor-grab active:cursor-grabbing z-10"
        onClick={(e) => e.stopPropagation()}
      >
        <GripVertical className="w-3.5 h-3.5" />
      </button>

      <div className="p-3">
        {/* Labels */}
        {card.labels.length > 0 && (
          <div className="flex flex-wrap gap-1 mb-2">
            {card.labels.map((labelId) => {
              const label = LABELS.find((l) => l.id === labelId);
              if (!label) return null;
              return (
                <span
                  key={labelId}
                  className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium"
                  style={{ backgroundColor: label.color + '20', color: label.color }}
                >
                  <span
                    className="w-1.5 h-1.5 rounded-full flex-shrink-0"
                    style={{ backgroundColor: label.color }}
                  />
                  {label.name}
                </span>
              );
            })}
          </div>
        )}

        {/* Title */}
        <h3 className="text-sm font-medium text-slate-800 leading-snug mb-2 pr-5">
          {card.title}
        </h3>

        {/* Checklist progress */}
        {totalItems > 0 && (
          <div className="mb-2">
            <div className="flex items-center gap-2 mb-1">
              <CheckSquare className="w-3.5 h-3.5 text-slate-400" />
              <span className="text-xs text-slate-500">
                {completedItems}/{totalItems}
              </span>
            </div>
            <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
              <div
                className={cn(
                  'h-full rounded-full transition-all',
                  checklistProgress === 100 ? 'bg-emerald-500' : 'bg-indigo-500'
                )}
                style={{ width: `${checklistProgress}%` }}
              />
            </div>
          </div>
        )}

        {/* Footer */}
        <div className="flex items-center justify-between mt-2">
          {/* Due date */}
          {card.dueDate && (
            <span
              className={cn(
                'inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded-full font-medium',
                dueDateStatus === 'overdue' && 'bg-red-100 text-red-600',
                dueDateStatus === 'soon' && 'bg-yellow-100 text-yellow-700',
                dueDateStatus === 'done' && 'bg-emerald-100 text-emerald-700 line-through',
                dueDateStatus === 'upcoming' && 'bg-slate-100 text-slate-600'
              )}
            >
              <Calendar className="w-3 h-3" />
              {format(new Date(card.dueDate), 'MMM d')}
            </span>
          )}

          {/* Assignees */}
          {card.assignees.length > 0 && (
            <div className="flex -space-x-1.5 ml-auto">
              {card.assignees.slice(0, 3).map((userId) => {
                const user = USERS.find((u) => u.id === userId);
                if (!user) return null;
                return (
                  <div
                    key={userId}
                    className={cn(
                      'w-6 h-6 rounded-full border-2 border-white flex items-center justify-center text-white text-[9px] font-semibold flex-shrink-0',
                      user.color
                    )}
                    title={user.name}
                  >
                    {user.initials}
                  </div>
                );
              })}
              {card.assignees.length > 3 && (
                <div className="w-6 h-6 rounded-full border-2 border-white bg-slate-200 flex items-center justify-center text-slate-600 text-[9px] font-semibold">
                  +{card.assignees.length - 3}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
