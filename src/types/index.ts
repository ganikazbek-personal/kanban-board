export interface User {
  id: string;
  name: string;
  initials: string;
  color: string; // tailwind bg color class like 'bg-blue-500'
}

export type LabelColor = 'green' | 'blue' | 'purple' | 'yellow' | 'orange' | 'red';

export interface Label {
  id: LabelColor;
  name: string;
  color: string;   // hex bg
  textColor: string; // hex text
}

export interface ChecklistItem {
  id: string;
  text: string;
  completed: boolean;
}

export type ActivityType =
  | 'card_created'
  | 'title_updated'
  | 'description_updated'
  | 'checklist_item_completed'
  | 'due_date_changed'
  | 'label_added'
  | 'label_removed'
  | 'assignee_added'
  | 'assignee_removed'
  | 'card_moved';

export interface ActivityItem {
  id: string;
  type: ActivityType;
  timestamp: string; // ISO
  userId: string;
  data?: Record<string, string>;
}

export interface Card {
  id: string;
  title: string;
  description: string;
  labels: LabelColor[];
  dueDate?: string; // ISO date string
  assignees: string[]; // User IDs
  checklist: ChecklistItem[];
  activity: ActivityItem[];
  createdAt: string;
  updatedAt: string;
}

export interface Column {
  id: string;
  title: string;
  order: number;
  cardIds: string[];
}

export interface Board {
  id: string;
  title: string;
  columnIds: string[];
}

export interface BoardState {
  board: Board;
  columns: Record<string, Column>;
  cards: Record<string, Card>;
}
