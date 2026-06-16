import { Calendar } from 'lucide-react';
import { format, isPast, isWithinInterval, addDays } from 'date-fns';
import { cn } from '../lib/utils';
import { useBoardStore } from '../store/boardStore';

interface Props {
  cardId: string;
}

export default function DueDatePicker({ cardId }: Props) {
  const card = useBoardStore((s) => s.cards[cardId]);
  const columns = useBoardStore((s) => s.columns);
  const updateCard = useBoardStore((s) => s.updateCard);
  const addActivity = useBoardStore((s) => s.addActivity);

  if (!card) return null;

  const isDone = Object.values(columns).some(
    (col) => col.cardIds.includes(cardId) && col.title === 'Done'
  );

  function handleDateChange(e: React.ChangeEvent<HTMLInputElement>) {
    const newDate = e.target.value;
    updateCard(cardId, { dueDate: newDate || undefined });
    if (newDate) {
      addActivity(cardId, 'due_date_changed', {
        date: format(new Date(newDate), 'MMMM d, yyyy'),
      });
    }
  }

  function getDueDateStatus() {
    if (!card?.dueDate) return null;
    const due = new Date(card.dueDate + 'T23:59:59');
    const now = new Date();
    if (isDone) return 'done';
    if (isPast(due)) return 'overdue';
    if (isWithinInterval(due, { start: now, end: addDays(now, 3) })) return 'soon';
    return 'upcoming';
  }

  const status = getDueDateStatus();

  return (
    <div className="mb-4">
      <div className="flex items-center gap-1.5 mb-2">
        <Calendar className="w-3.5 h-3.5 text-slate-400" />
        <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Due Date</h3>
      </div>

      <input
        type="date"
        value={card.dueDate ?? ''}
        onChange={handleDateChange}
        className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-400 bg-white text-slate-700"
      />

      {card.dueDate && status && (
        <div className="mt-2">
          <span
            className={cn(
              'inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold',
              status === 'overdue' && 'bg-red-100 text-red-700',
              status === 'soon' && 'bg-yellow-100 text-yellow-700',
              status === 'done' && 'bg-emerald-100 text-emerald-700',
              status === 'upcoming' && 'bg-slate-100 text-slate-600'
            )}
          >
            <Calendar className="w-3 h-3" />
            {status === 'overdue' && 'Overdue'}
            {status === 'soon' && 'Due soon'}
            {status === 'done' && 'Complete'}
            {status === 'upcoming' && format(new Date(card.dueDate), 'MMM d, yyyy')}
          </span>
        </div>
      )}
    </div>
  );
}
