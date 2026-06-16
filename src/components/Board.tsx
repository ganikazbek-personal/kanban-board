import { useState } from 'react';
import {
  DndContext,
  DragOverlay,
  PointerSensor,
  KeyboardSensor,
  useSensor,
  useSensors,
  type DragStartEvent,
  type DragOverEvent,
  type DragEndEvent,
} from '@dnd-kit/core';
import {
  SortableContext,
  sortableKeyboardCoordinates,
  horizontalListSortingStrategy,
} from '@dnd-kit/sortable';
import { useBoardStore } from '../store/boardStore';
import BoardHeader from './BoardHeader';
import Column from './Column';
import CardComponent from './Card';

export default function Board() {
  const board = useBoardStore((s) => s.board);
  const columns = useBoardStore((s) => s.columns);
  const cards = useBoardStore((s) => s.cards);
  const moveCard = useBoardStore((s) => s.moveCard);
  const moveColumn = useBoardStore((s) => s.moveColumn);

  const [activeId, setActiveId] = useState<string | null>(null);
  const [activeType, setActiveType] = useState<'card' | 'column' | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  function handleDragStart(event: DragStartEvent) {
    const type = event.active.data.current?.type as 'card' | 'column' | undefined;
    setActiveId(String(event.active.id));
    setActiveType(type ?? null);
  }

  function handleDragOver(event: DragOverEvent) {
    const { active, over } = event;
    if (!over || active.id === over.id) return;

    const activeData = active.data.current;
    const overData = over.data.current;

    if (activeData?.type !== 'card') return;

    const activeCardId = String(active.id);
    const fromColumnId = activeData.columnId as string;

    let toColumnId: string | undefined;
    let insertIndex: number;

    if (overData?.type === 'card') {
      toColumnId = overData.columnId as string;
      const toColumn = columns[toColumnId];
      if (!toColumn) return;
      insertIndex = toColumn.cardIds.indexOf(String(over.id));
      if (insertIndex < 0) insertIndex = toColumn.cardIds.length;
    } else if (overData?.type === 'column') {
      toColumnId = String(over.id);
      const toColumn = columns[toColumnId];
      if (!toColumn) return;
      insertIndex = toColumn.cardIds.length;
    } else {
      return;
    }

    if (!toColumnId) return;
    if (fromColumnId === toColumnId) return;

    moveCard(activeCardId, fromColumnId, toColumnId, insertIndex);
  }

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;

    if (over && active.id !== over.id) {
      const activeData = active.data.current;
      const overData = over.data.current;

      if (activeData?.type === 'column') {
        const oldIndex = board.columnIds.indexOf(String(active.id));
        const newIndex = board.columnIds.indexOf(String(over.id));
        if (oldIndex !== -1 && newIndex !== -1) {
          moveColumn(oldIndex, newIndex);
        }
      } else if (activeData?.type === 'card') {
        const activeCardId = String(active.id);
        // Find current column of card (may have changed during dragOver)
        const currentCol = Object.values(columns).find((col) =>
          col.cardIds.includes(activeCardId)
        );
        if (!currentCol) return;

        if (overData?.type === 'card') {
          const overCardId = String(over.id);
          const overCol = Object.values(columns).find((col) =>
            col.cardIds.includes(overCardId)
          );
          if (!overCol) return;

          // Same column reorder
          if (currentCol.id === overCol.id) {
            const fromIndex = currentCol.cardIds.indexOf(activeCardId);
            const toIndex = currentCol.cardIds.indexOf(overCardId);
            if (fromIndex !== -1 && toIndex !== -1 && fromIndex !== toIndex) {
              moveCard(activeCardId, currentCol.id, currentCol.id, toIndex);
            }
          }
          // Cross-column was already handled in dragOver
        }
      }
    }

    setActiveId(null);
    setActiveType(null);
  }

  const activeCard = activeId && activeType === 'card' ? cards[activeId] : null;
  const activeColumn = activeId && activeType === 'column' ? columns[activeId] : null;

  return (
    <div className="flex flex-col h-screen overflow-hidden">
      <BoardHeader />
      <div className="flex-1 overflow-x-auto overflow-y-hidden">
        <DndContext
          sensors={sensors}
          onDragStart={handleDragStart}
          onDragOver={handleDragOver}
          onDragEnd={handleDragEnd}
        >
          <SortableContext
            items={board.columnIds}
            strategy={horizontalListSortingStrategy}
          >
            <div className="flex gap-4 p-4 h-full items-start">
              {board.columnIds.map((colId) => {
                const col = columns[colId];
                if (!col) return null;
                return <Column key={colId} column={col} />;
              })}
            </div>
          </SortableContext>

          <DragOverlay>
            {activeCard && (
              <div className="rotate-2 shadow-2xl opacity-95">
                <CardComponent card={activeCard} columnId="" isOverlay />
              </div>
            )}
            {activeColumn && (
              <div className="opacity-90 shadow-2xl">
                <Column column={activeColumn} isOverlay />
              </div>
            )}
          </DragOverlay>
        </DndContext>
      </div>
    </div>
  );
}
