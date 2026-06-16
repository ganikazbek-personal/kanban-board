import { create } from 'zustand';
import type { Card, LabelColor, ActivityType, BoardState } from '../types';
import { SEED_DATA } from '../data/seed';
import { generateId, nowISO } from '../lib/utils';

const STORAGE_KEY = 'kanban-board-state';

function loadState(): BoardState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      return JSON.parse(raw) as BoardState;
    }
  } catch {
    // ignore parse errors
  }
  return SEED_DATA;
}

function saveState(state: BoardState) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // ignore storage errors
  }
}

interface Store extends BoardState {
  activeCardId: string | null;
  searchQuery: string;

  // Board
  updateBoardTitle: (title: string) => void;

  // Columns
  addColumn: (title: string) => void;
  updateColumnTitle: (columnId: string, title: string) => void;
  deleteColumn: (columnId: string) => void;
  moveColumn: (fromIndex: number, toIndex: number) => void;

  // Cards
  addCard: (columnId: string, title: string) => void;
  updateCard: (cardId: string, updates: Partial<Card>) => void;
  deleteCard: (cardId: string, columnId: string) => void;
  moveCard: (cardId: string, fromColumnId: string, toColumnId: string, newIndex: number) => void;
  reorderCard: (columnId: string, fromIndex: number, toIndex: number) => void;

  // Checklist
  addChecklistItem: (cardId: string, text: string) => void;
  toggleChecklistItem: (cardId: string, itemId: string) => void;
  deleteChecklistItem: (cardId: string, itemId: string) => void;

  // Labels / Assignees
  toggleLabel: (cardId: string, labelId: LabelColor) => void;
  toggleAssignee: (cardId: string, userId: string) => void;

  // Activity
  addActivity: (cardId: string, type: ActivityType, data?: Record<string, string>) => void;

  // Modal
  openCard: (cardId: string) => void;
  closeCard: () => void;

  // Search
  setSearchQuery: (q: string) => void;
}

const initialState = loadState();

export const useBoardStore = create<Store>((set, _get) => ({
  ...initialState,
  activeCardId: null,
  searchQuery: '',

  updateBoardTitle: (title) => {
    set((s) => {
      const next = { ...s, board: { ...s.board, title } };
      saveState({ board: next.board, columns: next.columns, cards: next.cards });
      return next;
    });
  },

  addColumn: (title) => {
    set((s) => {
      const id = `col-${generateId()}`;
      const order = s.board.columnIds.length;
      const newColumn = { id, title, order, cardIds: [] };
      const next = {
        ...s,
        board: { ...s.board, columnIds: [...s.board.columnIds, id] },
        columns: { ...s.columns, [id]: newColumn },
      };
      saveState({ board: next.board, columns: next.columns, cards: next.cards });
      return next;
    });
  },

  updateColumnTitle: (columnId, title) => {
    set((s) => {
      const next = {
        ...s,
        columns: {
          ...s.columns,
          [columnId]: { ...s.columns[columnId], title },
        },
      };
      saveState({ board: next.board, columns: next.columns, cards: next.cards });
      return next;
    });
  },

  deleteColumn: (columnId) => {
    set((s) => {
      const column = s.columns[columnId];
      if (!column) return s;
      // Remove all cards in the column
      const newCards = { ...s.cards };
      column.cardIds.forEach((cid) => delete newCards[cid]);
      const newColumns = { ...s.columns };
      delete newColumns[columnId];
      const next = {
        ...s,
        board: {
          ...s.board,
          columnIds: s.board.columnIds.filter((id) => id !== columnId),
        },
        columns: newColumns,
        cards: newCards,
      };
      saveState({ board: next.board, columns: next.columns, cards: next.cards });
      return next;
    });
  },

  moveColumn: (fromIndex, toIndex) => {
    set((s) => {
      const ids = [...s.board.columnIds];
      const [moved] = ids.splice(fromIndex, 1);
      ids.splice(toIndex, 0, moved);
      const next = { ...s, board: { ...s.board, columnIds: ids } };
      saveState({ board: next.board, columns: next.columns, cards: next.cards });
      return next;
    });
  },

  addCard: (columnId, title) => {
    const cardId = `card-${generateId()}`;
    const now = nowISO();
    const newCard: Card = {
      id: cardId,
      title,
      description: '',
      labels: [],
      assignees: [],
      checklist: [],
      activity: [
        {
          id: `act-${generateId()}`,
          type: 'card_created',
          timestamp: now,
          userId: 'alex',
        },
      ],
      createdAt: now,
      updatedAt: now,
    };
    set((s) => {
      const column = s.columns[columnId];
      if (!column) return s;
      const next = {
        ...s,
        cards: { ...s.cards, [cardId]: newCard },
        columns: {
          ...s.columns,
          [columnId]: { ...column, cardIds: [...column.cardIds, cardId] },
        },
      };
      saveState({ board: next.board, columns: next.columns, cards: next.cards });
      return next;
    });
  },

  updateCard: (cardId, updates) => {
    set((s) => {
      const card = s.cards[cardId];
      if (!card) return s;
      const next = {
        ...s,
        cards: {
          ...s.cards,
          [cardId]: { ...card, ...updates, updatedAt: nowISO() },
        },
      };
      saveState({ board: next.board, columns: next.columns, cards: next.cards });
      return next;
    });
  },

  deleteCard: (cardId, columnId) => {
    set((s) => {
      const newCards = { ...s.cards };
      delete newCards[cardId];
      const column = s.columns[columnId];
      const next = {
        ...s,
        cards: newCards,
        columns: column
          ? {
              ...s.columns,
              [columnId]: {
                ...column,
                cardIds: column.cardIds.filter((id) => id !== cardId),
              },
            }
          : s.columns,
      };
      saveState({ board: next.board, columns: next.columns, cards: next.cards });
      return next;
    });
  },

  moveCard: (cardId, fromColumnId, toColumnId, newIndex) => {
    set((s) => {
      const fromCol = s.columns[fromColumnId];
      const toCol = s.columns[toColumnId];
      if (!fromCol || !toCol) return s;

      const fromCardIds = fromCol.cardIds.filter((id) => id !== cardId);
      let toCardIds: string[];
      if (fromColumnId === toColumnId) {
        toCardIds = [...fromCardIds];
      } else {
        toCardIds = [...toCol.cardIds];
      }
      toCardIds.splice(newIndex, 0, cardId);

      const next = {
        ...s,
        columns: {
          ...s.columns,
          [fromColumnId]: { ...fromCol, cardIds: fromCardIds },
          [toColumnId]: { ...toCol, cardIds: toCardIds },
        },
      };
      saveState({ board: next.board, columns: next.columns, cards: next.cards });
      return next;
    });
  },

  reorderCard: (columnId, fromIndex, toIndex) => {
    set((s) => {
      const column = s.columns[columnId];
      if (!column) return s;
      const ids = [...column.cardIds];
      const [moved] = ids.splice(fromIndex, 1);
      ids.splice(toIndex, 0, moved);
      const next = {
        ...s,
        columns: {
          ...s.columns,
          [columnId]: { ...column, cardIds: ids },
        },
      };
      saveState({ board: next.board, columns: next.columns, cards: next.cards });
      return next;
    });
  },

  addChecklistItem: (cardId, text) => {
    set((s) => {
      const card = s.cards[cardId];
      if (!card) return s;
      const item = { id: generateId(), text, completed: false };
      const next = {
        ...s,
        cards: {
          ...s.cards,
          [cardId]: {
            ...card,
            checklist: [...card.checklist, item],
            updatedAt: nowISO(),
          },
        },
      };
      saveState({ board: next.board, columns: next.columns, cards: next.cards });
      return next;
    });
  },

  toggleChecklistItem: (cardId, itemId) => {
    set((s) => {
      const card = s.cards[cardId];
      if (!card) return s;
      const item = card.checklist.find((i) => i.id === itemId);
      const next = {
        ...s,
        cards: {
          ...s.cards,
          [cardId]: {
            ...card,
            checklist: card.checklist.map((i) =>
              i.id === itemId ? { ...i, completed: !i.completed } : i
            ),
            activity: item && !item.completed
              ? [
                  ...card.activity,
                  {
                    id: generateId(),
                    type: 'checklist_item_completed' as const,
                    timestamp: nowISO(),
                    userId: 'alex',
                    data: { itemText: item.text },
                  },
                ]
              : card.activity,
            updatedAt: nowISO(),
          },
        },
      };
      saveState({ board: next.board, columns: next.columns, cards: next.cards });
      return next;
    });
  },

  deleteChecklistItem: (cardId, itemId) => {
    set((s) => {
      const card = s.cards[cardId];
      if (!card) return s;
      const next = {
        ...s,
        cards: {
          ...s.cards,
          [cardId]: {
            ...card,
            checklist: card.checklist.filter((i) => i.id !== itemId),
            updatedAt: nowISO(),
          },
        },
      };
      saveState({ board: next.board, columns: next.columns, cards: next.cards });
      return next;
    });
  },

  toggleLabel: (cardId, labelId) => {
    set((s) => {
      const card = s.cards[cardId];
      if (!card) return s;
      const hasLabel = card.labels.includes(labelId);
      const next = {
        ...s,
        cards: {
          ...s.cards,
          [cardId]: {
            ...card,
            labels: hasLabel
              ? card.labels.filter((l) => l !== labelId)
              : [...card.labels, labelId],
            updatedAt: nowISO(),
          },
        },
      };
      saveState({ board: next.board, columns: next.columns, cards: next.cards });
      return next;
    });
  },

  toggleAssignee: (cardId, userId) => {
    set((s) => {
      const card = s.cards[cardId];
      if (!card) return s;
      const hasUser = card.assignees.includes(userId);
      const next = {
        ...s,
        cards: {
          ...s.cards,
          [cardId]: {
            ...card,
            assignees: hasUser
              ? card.assignees.filter((u) => u !== userId)
              : [...card.assignees, userId],
            updatedAt: nowISO(),
          },
        },
      };
      saveState({ board: next.board, columns: next.columns, cards: next.cards });
      return next;
    });
  },

  addActivity: (cardId, type, data) => {
    set((s) => {
      const card = s.cards[cardId];
      if (!card) return s;
      const activityItem = {
        id: generateId(),
        type,
        timestamp: nowISO(),
        userId: 'alex',
        data,
      };
      const next = {
        ...s,
        cards: {
          ...s.cards,
          [cardId]: {
            ...card,
            activity: [...card.activity, activityItem],
            updatedAt: nowISO(),
          },
        },
      };
      saveState({ board: next.board, columns: next.columns, cards: next.cards });
      return next;
    });
  },

  openCard: (cardId) => {
    set({ activeCardId: cardId });
  },

  closeCard: () => {
    set({ activeCardId: null });
  },

  setSearchQuery: (q) => {
    set({ searchQuery: q });
  },
}));
