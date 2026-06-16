import { useState } from 'react';
import { Plus, X } from 'lucide-react';
import { useBoardStore } from '../store/boardStore';

interface Props {
  columnId: string;
}

export default function AddCardButton({ columnId }: Props) {
  const addCard = useBoardStore((s) => s.addCard);
  const [isOpen, setIsOpen] = useState(false);
  const [title, setTitle] = useState('');

  function handleSubmit() {
    if (!title.trim()) return;
    addCard(columnId, title.trim());
    setTitle('');
    setIsOpen(false);
  }

  if (isOpen) {
    return (
      <div className="mt-1">
        <textarea
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
              e.preventDefault();
              handleSubmit();
            }
            if (e.key === 'Escape') {
              setIsOpen(false);
              setTitle('');
            }
          }}
          autoFocus
          placeholder="Enter a title for this card..."
          rows={2}
          className="w-full px-3 py-2 text-sm border border-indigo-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-400 resize-none bg-white shadow-sm"
        />
        <div className="flex items-center gap-2 mt-2">
          <button
            onClick={handleSubmit}
            className="bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg px-4 py-1.5 text-sm font-medium transition-colors"
          >
            Add card
          </button>
          <button
            onClick={() => { setIsOpen(false); setTitle(''); }}
            className="p-1.5 rounded-lg text-slate-500 hover:text-slate-700 hover:bg-slate-200 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>
    );
  }

  return (
    <button
      onClick={() => setIsOpen(true)}
      className="w-full flex items-center gap-2 px-2 py-2 text-sm text-slate-500 hover:text-slate-700 hover:bg-slate-200 rounded-lg transition-colors mt-1"
    >
      <Plus className="w-4 h-4" />
      Add a card
    </button>
  );
}
