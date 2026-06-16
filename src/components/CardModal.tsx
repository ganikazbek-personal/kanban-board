import { useState, useEffect, useRef } from 'react';
import { X, Layout, AlignLeft, Trash2 } from 'lucide-react';
import { useBoardStore } from '../store/boardStore';
import Checklist from './Checklist';
import LabelPicker from './LabelPicker';
import AssigneePicker from './AssigneePicker';
import DueDatePicker from './DueDatePicker';
import ActivityTimeline from './ActivityTimeline';

export default function CardModal() {
  const activeCardId = useBoardStore((s) => s.activeCardId);
  const cards = useBoardStore((s) => s.cards);
  const columns = useBoardStore((s) => s.columns);
  const board = useBoardStore((s) => s.board);
  const closeCard = useBoardStore((s) => s.closeCard);
  const updateCard = useBoardStore((s) => s.updateCard);
  const deleteCard = useBoardStore((s) => s.deleteCard);
  const addActivity = useBoardStore((s) => s.addActivity);

  const card = activeCardId ? cards[activeCardId] : null;
  const columnId = card
    ? Object.values(columns).find((col) => col.cardIds.includes(card.id))?.id
    : undefined;
  const column = columnId ? columns[columnId] : undefined;

  const [editingTitle, setEditingTitle] = useState(false);
  const [titleDraft, setTitleDraft] = useState('');
  const [editingDesc, setEditingDesc] = useState(false);
  const [descDraft, setDescDraft] = useState('');
  const [confirmDelete, setConfirmDelete] = useState(false);

  const titleRef = useRef<HTMLInputElement>(null);
  const descRef = useRef<HTMLTextAreaElement>(null);
  const overlayRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (card) {
      setTitleDraft(card.title);
      setDescDraft(card.description);
    }
  }, [card?.id]);

  useEffect(() => {
    if (editingTitle && titleRef.current) {
      titleRef.current.focus();
      titleRef.current.select();
    }
  }, [editingTitle]);

  useEffect(() => {
    if (editingDesc && descRef.current) {
      descRef.current.focus();
    }
  }, [editingDesc]);

  useEffect(() => {
    function handleKey(e: KeyboardEvent) {
      if (e.key === 'Escape') closeCard();
    }
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [closeCard]);

  if (!card || !activeCardId) return null;

  function commitTitle() {
    if (!card || !activeCardId) return;
    const newTitle = titleDraft.trim();
    if (newTitle && newTitle !== card.title) {
      updateCard(activeCardId, { title: newTitle });
      addActivity(activeCardId, 'title_updated', { newTitle });
    } else {
      setTitleDraft(card.title);
    }
    setEditingTitle(false);
  }

  function commitDesc() {
    if (!card || !activeCardId) return;
    if (descDraft !== card.description) {
      updateCard(activeCardId, { description: descDraft });
      addActivity(activeCardId, 'description_updated');
    }
    setEditingDesc(false);
  }

  function handleDelete() {
    if (!activeCardId || !columnId) return;
    deleteCard(activeCardId, columnId);
    closeCard();
  }

  function handleOverlayClick(e: React.MouseEvent) {
    if (e.target === overlayRef.current) {
      closeCard();
    }
  }

  // Find column in board order
  const columnIndex = board.columnIds.indexOf(columnId || '');

  return (
    <div
      ref={overlayRef}
      onClick={handleOverlayClick}
      className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-start justify-center p-6 overflow-y-auto"
    >
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl mt-8 mb-8">
        {/* Header */}
        <div className="flex items-start gap-3 p-6 pb-4">
          <Layout className="w-5 h-5 text-slate-400 mt-0.5 flex-shrink-0" />
          <div className="flex-1">
            {editingTitle ? (
              <input
                ref={titleRef}
                value={titleDraft}
                onChange={(e) => setTitleDraft(e.target.value)}
                onBlur={commitTitle}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') commitTitle();
                  if (e.key === 'Escape') {
                    setTitleDraft(card.title);
                    setEditingTitle(false);
                  }
                }}
                className="w-full text-xl font-semibold text-slate-800 bg-slate-50 border border-indigo-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-400"
              />
            ) : (
              <h2
                onClick={() => setEditingTitle(true)}
                className="text-xl font-semibold text-slate-800 hover:bg-slate-50 rounded-lg px-2 py-1 -ml-2 cursor-text"
              >
                {card.title}
              </h2>
            )}
            {column && (
              <p className="text-xs text-slate-500 mt-1 px-2">
                In <span className="font-medium text-slate-700">{column.title}</span>
                {columnIndex >= 0 && (
                  <span className="ml-1 text-slate-400">
                    (column {columnIndex + 1} of {board.columnIds.length})
                  </span>
                )}
              </p>
            )}
          </div>
          <button
            onClick={closeCard}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors flex-shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex gap-6 px-6 pb-6">
          {/* Main content */}
          <div className="flex-1 min-w-0">
            {/* Description */}
            <div className="mb-6">
              <div className="flex items-center gap-2 mb-2">
                <AlignLeft className="w-4 h-4 text-slate-400" />
                <h3 className="text-sm font-semibold text-slate-700">Description</h3>
              </div>
              {editingDesc ? (
                <div>
                  <textarea
                    ref={descRef}
                    value={descDraft}
                    onChange={(e) => setDescDraft(e.target.value)}
                    rows={4}
                    className="w-full px-3 py-2 text-sm text-slate-700 bg-slate-50 border border-indigo-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-400 resize-none"
                    placeholder="Add a more detailed description..."
                  />
                  <div className="flex gap-2 mt-2">
                    <button
                      onClick={commitDesc}
                      className="bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg px-4 py-1.5 text-sm font-medium transition-colors"
                    >
                      Save
                    </button>
                    <button
                      onClick={() => {
                        setDescDraft(card.description);
                        setEditingDesc(false);
                      }}
                      className="bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg px-4 py-1.5 text-sm font-medium transition-colors"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              ) : (
                <div
                  onClick={() => setEditingDesc(true)}
                  className={`px-3 py-2 text-sm rounded-lg cursor-text min-h-[72px] hover:bg-slate-50 border border-transparent hover:border-slate-200 transition-all ${
                    card.description ? 'text-slate-700' : 'text-slate-400'
                  }`}
                >
                  {card.description || 'Add a more detailed description...'}
                </div>
              )}
            </div>

            {/* Checklist */}
            <Checklist cardId={activeCardId} />

            {/* Activity */}
            <ActivityTimeline cardId={activeCardId} />
          </div>

          {/* Sidebar */}
          <div className="w-44 flex-shrink-0">
            <LabelPicker cardId={activeCardId} />
            <AssigneePicker cardId={activeCardId} />
            <DueDatePicker cardId={activeCardId} />

            <div className="mt-6">
              <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-2">
                Actions
              </h3>
              {confirmDelete ? (
                <div className="bg-red-50 border border-red-200 rounded-lg p-3">
                  <p className="text-xs text-red-700 mb-2">Delete this card?</p>
                  <div className="flex gap-1">
                    <button
                      onClick={handleDelete}
                      className="flex-1 bg-red-500 hover:bg-red-600 text-white text-xs rounded-md py-1.5 font-medium transition-colors"
                    >
                      Delete
                    </button>
                    <button
                      onClick={() => setConfirmDelete(false)}
                      className="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs rounded-md py-1.5 font-medium transition-colors"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              ) : (
                <button
                  onClick={() => setConfirmDelete(true)}
                  className="w-full flex items-center gap-2 px-3 py-2 text-sm text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                  Delete Card
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
