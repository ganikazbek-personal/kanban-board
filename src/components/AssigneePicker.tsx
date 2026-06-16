import { Check, Users } from 'lucide-react';
import { USERS } from '../data/seed';
import { useBoardStore } from '../store/boardStore';
import { cn } from '../lib/utils';

interface Props {
  cardId: string;
}

export default function AssigneePicker({ cardId }: Props) {
  const card = useBoardStore((s) => s.cards[cardId]);
  const toggleAssignee = useBoardStore((s) => s.toggleAssignee);
  const addActivity = useBoardStore((s) => s.addActivity);

  if (!card) return null;

  function handleToggle(userId: string) {
    if (!card) return;
    const isAssigned = card.assignees.includes(userId);
    const user = USERS.find((u) => u.id === userId);
    toggleAssignee(cardId, userId);
    if (user) {
      addActivity(cardId, isAssigned ? 'assignee_removed' : 'assignee_added', {
        userName: user.name,
      });
    }
  }

  return (
    <div className="mb-4">
      <div className="flex items-center gap-1.5 mb-2">
        <Users className="w-3.5 h-3.5 text-slate-400" />
        <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Members</h3>
      </div>

      {/* Stacked avatars of assigned */}
      {card.assignees.length > 0 && (
        <div className="flex -space-x-2 mb-2">
          {card.assignees.map((userId) => {
            const user = USERS.find((u) => u.id === userId);
            if (!user) return null;
            return (
              <div
                key={userId}
                className={cn(
                  'w-8 h-8 rounded-full border-2 border-white flex items-center justify-center text-white text-xs font-semibold',
                  user.color
                )}
                title={user.name}
              >
                {user.initials}
              </div>
            );
          })}
        </div>
      )}

      <div className="space-y-1">
        {USERS.map((user) => {
          const isAssigned = card.assignees.includes(user.id);
          return (
            <button
              key={user.id}
              onClick={() => handleToggle(user.id)}
              className="w-full flex items-center gap-2 px-2 py-1.5 rounded-lg hover:bg-slate-50 transition-colors text-left"
            >
              <div
                className={cn(
                  'w-6 h-6 rounded-full flex items-center justify-center text-white text-xs font-semibold flex-shrink-0',
                  user.color
                )}
              >
                {user.initials}
              </div>
              <span className="text-xs text-slate-700 flex-1 truncate">{user.name}</span>
              {isAssigned && <Check className="w-3.5 h-3.5 text-indigo-600 flex-shrink-0" />}
            </button>
          );
        })}
      </div>
    </div>
  );
}
