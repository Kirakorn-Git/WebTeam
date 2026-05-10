import { Conversation } from '@/lib/chat';
import { formatDistanceToNow } from 'date-fns';
import { cn } from '@/lib/utils';
import { Briefcase } from 'lucide-react';

interface ConversationListProps {
  conversations: Conversation[];
  activeId: string | null;
  onSelect: (id: string) => void;
  currentUserUid: string;
}

export function ConversationList({ conversations, activeId, onSelect, currentUserUid }: ConversationListProps) {
  if (conversations.length === 0) {
    return (
      <div className="flex-1 flex items-center justify-center p-6 text-center text-zinc-500 border-r border-zinc-200 bg-white">
        <p className="text-sm">No conversations yet.</p>
      </div>
    );
  }

  const getInitial = (name?: string) => name ? name.charAt(0).toUpperCase() : '?';

  return (
    <div className="flex-1 overflow-y-auto bg-white border-r border-zinc-200">
      {conversations.map(conv => {
        const isActive = conv.conversation_id === activeId;
        const lastMsg = conv.last_message;
        const isUnread = lastMsg && !lastMsg.is_read && lastMsg.sender_uid !== currentUserUid;
        
        return (
          <button
            key={conv.conversation_id}
            onClick={() => onSelect(conv.conversation_id)}
            className={cn(
              "w-full flex items-start gap-4 p-4 border-b border-zinc-100 transition-colors text-left relative",
              isActive ? "bg-primary/5 border-l-4 border-l-primary" : "hover:bg-zinc-50 border-l-4 border-l-transparent"
            )}
          >
            <div className="h-12 w-12 shrink-0 rounded-full bg-zinc-100 flex items-center justify-center font-black text-zinc-400 text-lg relative">
              {getInitial(conv.other_user?.name)}
              {isUnread && (
                <div className="absolute top-0 right-0 h-3.5 w-3.5 bg-blue-500 border-2 border-white rounded-full"></div>
              )}
            </div>
            
            <div className="flex-1 min-w-0">
              <div className="flex justify-between items-baseline mb-0.5">
                <div className={cn("truncate pr-2", isUnread ? "font-black text-zinc-900" : "font-bold text-zinc-900")}>
                  {conv.other_user?.name}
                </div>
                {lastMsg && (
                  <div className={cn("text-[10px] shrink-0", isUnread ? "font-bold text-blue-500" : "font-medium text-zinc-400")}>
                    {formatDistanceToNow(new Date(lastMsg.created_at), { addSuffix: false })}
                  </div>
                )}
              </div>
              
              {conv.service?.title && (
                <div className="flex items-center gap-1.5 text-xs font-bold text-zinc-500 mb-1 truncate">
                  <Briefcase className="h-3 w-3 shrink-0 text-zinc-400" />
                  <span className="truncate">{conv.service.title}</span>
                </div>
              )}
              
              <div className={cn("text-sm truncate", isUnread ? "font-bold text-zinc-900" : "text-zinc-500")}>
                {lastMsg ? lastMsg.content : <span className="italic text-zinc-400">No messages yet</span>}
              </div>
            </div>
          </button>
        );
      })}
    </div>
  );
}
