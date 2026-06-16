import { useState } from 'react';
import { CheckSquare, Plus, Trash2 } from 'lucide-react';
import { cn } from '../lib/utils';
import { useBoardStore } from '../store/boardStore';

interface Props {
  cardId: string;
}

export default function Checklist({ cardId }: Props) {
  const card = useBoardStore((s) => s.cards[cardId]);
  const addChecklistItem = useBoardStore((s) => s.addChecklistItem);
  const toggleChecklistItem = useBoardStore((s) => s.toggleChecklistItem);
  const deleteChecklistItem = useBoardStore((s) => s.deleteChecklistItem);

  const [newItem, setNewItem] = useState('');
  const [showAdd, setShowAdd] = useState(false);

  if (!card) return null;

  const completedCount = card.checklist.filter((i) => i.completed).length;
  const total = card.checklist.length;
  const percentage = total > 0 ? Math.round((completedCount / total) * 100) : 0;

  function handleAdd() {
    if (!newItem.trim()) return;
    addChecklistItem(cardId, newItem.trim());
    setNewItem('');
  }

  return (
    <div className="mb-6">
      <div className="flex items-center gap-2 mb-3">
        <CheckSquare className="w-4 h-4 text-slate-400" />
        <h3 className="text-sm font-semibold text-slate-700 flex-1">Checklist</h3>
        {total > 0 && (
          <span className="text-xs text-slate-500 font-medium">
            {percentage}%
          </span>
        )}
      </div>

      {/* Progress bar */}
      {total > 0 && (
        <div className="mb-3">
          <div className="flex items-center justify-between text-xs text-slate-500 mb-1">
            <span>{completedCount} of {total} items</span>
          </div>
          <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
            <div
              className={cn(
                'h-full rounded-full transition-all duration-300',
                percentage === 100 ? 'bg-emerald-500' : 'bg-indigo-500'
              )}
              style={{ width: `${percentage}%` }}
            />
          </div>
        </div>
      )}

      {/* Items */}
      <div className="space-y-1">
        {card.checklist.map((item) => (
          <div
            key={item.id}
            className="flex items-start gap-2 group rounded-lg px-2 py-1.5 hover:bg-slate-50 transition-colors"
          >
            <input
              type="checkbox"
              checked={item.completed}
              onChange={() => toggleChecklistItem(cardId, item.id)}
              className="mt-0.5 w-4 h-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 cursor-pointer flex-shrink-0"
            />
            <span
              className={cn(
                'text-sm flex-1 leading-snug',
                item.completed ? 'line-through text-slate-400' : 'text-slate-700'
              )}
            >
              {item.text}
            </span>
            <button
              onClick={() => deleteChecklistItem(cardId, item.id)}
              className="opacity-0 group-hover:opacity-100 p-0.5 rounded text-slate-400 hover:text-red-500 transition-all flex-shrink-0"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          </div>
        ))}
      </div>

      {/* Add item */}
      {showAdd ? (
        <div className="mt-2">
          <input
            type="text"
            value={newItem}
            onChange={(e) => setNewItem(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') handleAdd();
              if (e.key === 'Escape') { setShowAdd(false); setNewItem(''); }
            }}
            autoFocus
            placeholder="Add an item..."
            className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-400 mb-2"
          />
          <div className="flex gap-2">
            <button
              onClick={handleAdd}
              className="bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg px-4 py-1.5 text-sm font-medium transition-colors"
            >
              Add
            </button>
            <button
              onClick={() => { setShowAdd(false); setNewItem(''); }}
              className="bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg px-4 py-1.5 text-sm font-medium transition-colors"
            >
              Cancel
            </button>
          </div>
        </div>
      ) : (
        <button
          onClick={() => setShowAdd(true)}
          className="mt-2 flex items-center gap-1.5 text-sm text-slate-500 hover:text-slate-700 hover:bg-slate-50 rounded-lg px-2 py-1.5 transition-colors w-full"
        >
          <Plus className="w-4 h-4" />
          Add an item
        </button>
      )}
    </div>
  );
}
