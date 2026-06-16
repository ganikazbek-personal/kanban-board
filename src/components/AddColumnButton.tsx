import { useState } from 'react';
import { Plus, X } from 'lucide-react';
import { useBoardStore } from '../store/boardStore';

export default function AddColumnButton() {
  const addColumn = useBoardStore((s) => s.addColumn);
  const [isOpen, setIsOpen] = useState(false);
  const [title, setTitle] = useState('');

  function handleSubmit() {
    if (!title.trim()) return;
    addColumn(title.trim());
    setTitle('');
    setIsOpen(false);
  }

  if (isOpen) {
    return (
      <div className="w-[280px] flex-shrink-0 bg-slate-100/80 rounded-2xl p-3">
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') handleSubmit();
            if (e.key === 'Escape') { setIsOpen(false); setTitle(''); }
          }}
          autoFocus
          placeholder="Enter list title..."
          className="w-full px-3 py-2 text-sm border border-indigo-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-400 bg-white"
        />
        <div className="flex items-center gap-2 mt-2">
          <button
            onClick={handleSubmit}
            className="bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg px-4 py-1.5 text-sm font-medium transition-colors"
          >
            Add list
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
      className="w-[280px] flex-shrink-0 flex items-center gap-2 px-4 py-3 bg-white/50 hover:bg-white/70 text-slate-600 hover:text-slate-800 rounded-2xl transition-all border-2 border-dashed border-slate-300 hover:border-slate-400 text-sm font-medium"
    >
      <Plus className="w-4 h-4" />
      Add another list
    </button>
  );
}
