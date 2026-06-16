import { useState, useRef, useEffect } from 'react';
import { useSortable, SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { GripVertical, MoreHorizontal, Pencil, Trash2, X, Check } from 'lucide-react';
import { cn } from '../lib/utils';
import type { Column as ColumnType } from '../types';
import { useBoardStore } from '../store/boardStore';
import CardComponent from './Card';
import AddCardButton from './AddCardButton';

interface Props {
  column: ColumnType;
  isOverlay?: boolean;
}

export default function Column({ column, isOverlay = false }: Props) {
  const cards = useBoardStore((s) => s.cards);
  const searchQuery = useBoardStore((s) => s.searchQuery);
  const updateColumnTitle = useBoardStore((s) => s.updateColumnTitle);
  const deleteColumn = useBoardStore((s) => s.deleteColumn);

  const [editingTitle, setEditingTitle] = useState(false);
  const [titleDraft, setTitleDraft] = useState(column.title);
  const [showMenu, setShowMenu] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: column.id,
    data: { type: 'column' },
    disabled: isOverlay,
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  useEffect(() => {
    if (editingTitle && inputRef.current) {
      inputRef.current.focus();
      inputRef.current.select();
    }
  }, [editingTitle]);

  function commitTitle() {
    if (titleDraft.trim()) {
      updateColumnTitle(column.id, titleDraft.trim());
    } else {
      setTitleDraft(column.title);
    }
    setEditingTitle(false);
  }

  function handleDelete() {
    if (column.cardIds.length > 0 && !confirmDelete) {
      setConfirmDelete(true);
      return;
    }
    deleteColumn(column.id);
  }

  const columnCards = column.cardIds.map((id) => cards[id]).filter(Boolean);

  // Filter by search
  const query = searchQuery.toLowerCase();
  const filteredCardIds = query
    ? column.cardIds.filter((id) => {
        const card = cards[id];
        return card && card.title.toLowerCase().includes(query);
      })
    : column.cardIds;

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={cn(
        'bg-slate-100 rounded-2xl w-[280px] flex-shrink-0 flex flex-col max-h-full',
        isDragging && 'opacity-40 ring-2 ring-indigo-400',
        isOverlay && 'rotate-1'
      )}
    >
      {/* Column Header */}
      <div className="flex items-center gap-2 p-3 pb-2">
        {/* Drag handle */}
        <button
          {...listeners}
          {...attributes}
          className="flex-shrink-0 text-slate-400 hover:text-slate-600 cursor-grab active:cursor-grabbing p-0.5 rounded"
          title="Drag to reorder"
        >
          <GripVertical className="w-4 h-4" />
        </button>

        {/* Title */}
        {editingTitle ? (
          <input
            ref={inputRef}
            value={titleDraft}
            onChange={(e) => setTitleDraft(e.target.value)}
            onBlur={commitTitle}
            onKeyDown={(e) => {
              if (e.key === 'Enter') commitTitle();
              if (e.key === 'Escape') {
                setTitleDraft(column.title);
                setEditingTitle(false);
              }
            }}
            className="flex-1 text-sm font-semibold text-slate-800 bg-white border border-indigo-300 rounded-md px-2 py-1 focus:outline-none focus:ring-2 focus:ring-indigo-400"
          />
        ) : (
          <span className="flex-1 text-sm font-semibold text-slate-800 truncate">
            {column.title}
          </span>
        )}

        {/* Card count */}
        <span className="text-xs font-semibold text-slate-500 bg-slate-200 rounded-full px-2 py-0.5 flex-shrink-0">
          {columnCards.length}
        </span>

        {/* Menu */}
        <div className="relative flex-shrink-0">
          <button
            onClick={() => setShowMenu(!showMenu)}
            className="p-1 rounded text-slate-400 hover:text-slate-600 hover:bg-slate-200 transition-colors"
          >
            <MoreHorizontal className="w-4 h-4" />
          </button>

          {showMenu && (
            <div className="absolute right-0 top-full mt-1 bg-white rounded-xl shadow-xl border border-slate-200 py-1 w-40 z-30">
              <button
                onClick={() => {
                  setEditingTitle(true);
                  setShowMenu(false);
                }}
                className="w-full flex items-center gap-2 px-3 py-2 text-sm text-slate-700 hover:bg-slate-50 transition-colors"
              >
                <Pencil className="w-3.5 h-3.5" /> Rename
              </button>
              {confirmDelete ? (
                <div className="px-3 py-2">
                  <p className="text-xs text-slate-600 mb-2">Delete all {column.cardIds.length} cards?</p>
                  <div className="flex gap-1">
                    <button
                      onClick={() => { handleDelete(); setShowMenu(false); }}
                      className="flex-1 flex items-center justify-center gap-1 bg-red-500 hover:bg-red-600 text-white text-xs rounded-md py-1 transition-colors"
                    >
                      <Check className="w-3 h-3" /> Yes
                    </button>
                    <button
                      onClick={() => setConfirmDelete(false)}
                      className="flex-1 flex items-center justify-center gap-1 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs rounded-md py-1 transition-colors"
                    >
                      <X className="w-3 h-3" /> No
                    </button>
                  </div>
                </div>
              ) : (
                <button
                  onClick={handleDelete}
                  className="w-full flex items-center gap-2 px-3 py-2 text-sm text-red-600 hover:bg-red-50 transition-colors"
                >
                  <Trash2 className="w-3.5 h-3.5" /> Delete
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Cards */}
      <div className="flex-1 overflow-y-auto px-2 pb-2 min-h-[20px]">
        <SortableContext
          items={column.cardIds}
          strategy={verticalListSortingStrategy}
        >
          <div className="flex flex-col gap-2 min-h-[4px]">
            {column.cardIds.map((cardId) => {
              const card = cards[cardId];
              if (!card) return null;
              const hidden = query && !filteredCardIds.includes(cardId);
              return (
                <div key={cardId} className={cn(hidden && 'opacity-30 pointer-events-none')}>
                  <CardComponent card={card} columnId={column.id} />
                </div>
              );
            })}
          </div>
        </SortableContext>
      </div>

      {/* Add Card Button */}
      <div className="px-2 pb-2">
        <AddCardButton columnId={column.id} />
      </div>

      {/* Click outside handler */}
      {showMenu && (
        <div
          className="fixed inset-0 z-20"
          onClick={() => { setShowMenu(false); setConfirmDelete(false); }}
        />
      )}
    </div>
  );
}
