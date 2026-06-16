import { useState } from 'react';
import { Search, LayoutDashboard, Plus } from 'lucide-react';
import { useBoardStore } from '../store/boardStore';
import { USERS } from '../data/seed';

export default function BoardHeader() {
  const searchQuery = useBoardStore((s) => s.searchQuery);
  const setSearchQuery = useBoardStore((s) => s.setSearchQuery);
  const addCard = useBoardStore((s) => s.addCard);
  const columns = useBoardStore((s) => s.columns);
  const board2 = useBoardStore((s) => s.board);

  const [showAddCard, setShowAddCard] = useState(false);
  const [newCardTitle, setNewCardTitle] = useState('');
  const [selectedColumn, setSelectedColumn] = useState('');

  function handleAddCard() {
    if (!newCardTitle.trim() || !selectedColumn) return;
    addCard(selectedColumn, newCardTitle.trim());
    setNewCardTitle('');
    setShowAddCard(false);
  }

  const alex = USERS.find((u) => u.id === 'alex')!;

  return (
    <header className="bg-white/80 backdrop-blur-md border-b border-slate-200 px-4 py-3 flex items-center gap-4 z-10 shadow-sm">
      {/* Logo */}
      <div className="flex items-center gap-2 flex-shrink-0">
        <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center shadow">
          <LayoutDashboard className="w-4 h-4 text-white" />
        </div>
        <span className="font-bold text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 to-purple-600 text-lg">
          KanbanPro
        </span>
      </div>

      <div className="flex-1" />

      {/* Right side */}
      <div className="flex items-center gap-3 flex-shrink-0">
        {/* Search */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            placeholder="Search cards..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9 pr-4 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-400 focus:bg-white transition-all w-48"
          />
        </div>

        {/* Add Card button */}
        <div className="relative">
          <button
            onClick={() => {
              setShowAddCard(!showAddCard);
              setSelectedColumn(board2.columnIds[0] || '');
            }}
            className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg px-4 py-2 text-sm font-medium transition-colors shadow-sm"
          >
            <Plus className="w-4 h-4" />
            Add Card
          </button>

          {showAddCard && (
            <div className="absolute right-0 top-full mt-2 bg-white rounded-xl shadow-2xl border border-slate-200 p-4 w-72 z-50">
              <h3 className="text-sm font-semibold text-slate-800 mb-3">Add Card</h3>
              <input
                type="text"
                placeholder="Card title..."
                value={newCardTitle}
                onChange={(e) => setNewCardTitle(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleAddCard()}
                autoFocus
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-400 mb-3"
              />
              <select
                value={selectedColumn}
                onChange={(e) => setSelectedColumn(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-400 mb-3 bg-white"
              >
                {board2.columnIds.map((colId) => (
                  <option key={colId} value={colId}>
                    {columns[colId]?.title}
                  </option>
                ))}
              </select>
              <div className="flex gap-2">
                <button
                  onClick={handleAddCard}
                  className="flex-1 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg py-2 text-sm font-medium transition-colors"
                >
                  Add Card
                </button>
                <button
                  onClick={() => setShowAddCard(false)}
                  className="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg py-2 text-sm font-medium transition-colors"
                >
                  Cancel
                </button>
              </div>
            </div>
          )}
        </div>

        {/* User avatar */}
        <div
          className={`w-9 h-9 rounded-full ${alex.color} flex items-center justify-center text-white text-xs font-semibold shadow-sm cursor-pointer ring-2 ring-white`}
          title={alex.name}
        >
          {alex.initials}
        </div>
      </div>
    </header>
  );
}
