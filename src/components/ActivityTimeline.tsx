import { Clock, Activity } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { cn } from '../lib/utils';
import { useBoardStore } from '../store/boardStore';
import { USERS } from '../data/seed';
import type { ActivityItem } from '../types';

interface Props {
  cardId: string;
}

function getActionText(item: ActivityItem): string {
  switch (item.type) {
    case 'card_created':
      return 'created this card';
    case 'title_updated':
      return `renamed to "${item.data?.newTitle ?? ''}"`;
    case 'description_updated':
      return 'updated the description';
    case 'checklist_item_completed':
      return `completed "${item.data?.itemText ?? ''}"`;
    case 'due_date_changed':
      return `set due date to ${item.data?.date ?? ''}`;
    case 'label_added':
      return `added ${item.data?.labelName ?? ''} label`;
    case 'label_removed':
      return `removed ${item.data?.labelName ?? ''} label`;
    case 'assignee_added':
      return `added ${item.data?.userName ?? ''} to this card`;
    case 'assignee_removed':
      return `removed ${item.data?.userName ?? ''} from this card`;
    case 'card_moved':
      return `moved this card to ${item.data?.columnTitle ?? ''}`;
    default:
      return 'performed an action';
  }
}

export default function ActivityTimeline({ cardId }: Props) {
  const card = useBoardStore((s) => s.cards[cardId]);

  if (!card) return null;

  const sortedActivity = [...card.activity].sort(
    (a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
  );

  return (
    <div>
      <div className="flex items-center gap-2 mb-3">
        <Activity className="w-4 h-4 text-slate-400" />
        <h3 className="text-sm font-semibold text-slate-700">Activity</h3>
      </div>

      {sortedActivity.length === 0 ? (
        <p className="text-sm text-slate-400 px-2">No activity yet.</p>
      ) : (
        <div className="space-y-3">
          {sortedActivity.map((item) => {
            const user = USERS.find((u) => u.id === item.userId);
            const timeAgo = formatDistanceToNow(new Date(item.timestamp), { addSuffix: true });

            return (
              <div key={item.id} className="flex items-start gap-2.5">
                {/* Avatar */}
                {user ? (
                  <div
                    className={cn(
                      'w-7 h-7 rounded-full flex items-center justify-center text-white text-[10px] font-semibold flex-shrink-0 mt-0.5',
                      user.color
                    )}
                    title={user.name}
                  >
                    {user.initials}
                  </div>
                ) : (
                  <div className="w-7 h-7 rounded-full bg-slate-200 flex-shrink-0 mt-0.5" />
                )}

                {/* Content */}
                <div className="flex-1 min-w-0">
                  <p className="text-xs text-slate-700 leading-snug">
                    <span className="font-semibold">{user?.name ?? 'Unknown'}</span>{' '}
                    {getActionText(item)}
                  </p>
                  <div className="flex items-center gap-1 mt-0.5">
                    <Clock className="w-3 h-3 text-slate-400" />
                    <span className="text-xs text-slate-400">{timeAgo}</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
