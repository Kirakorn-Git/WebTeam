import { format } from 'date-fns';
import { Message } from '@/lib/chat';

interface MessageBubbleProps {
  message: Message;
  isOwn: boolean;
}

export function MessageBubble({ message, isOwn }: MessageBubbleProps) {
  return (
    <div className={`flex flex-col mb-4 ${isOwn ? 'items-end' : 'items-start'}`}>
      <div 
        className={`max-w-[80%] px-4 py-2 rounded-2xl ${
          isOwn 
            ? 'bg-primary text-primary-foreground rounded-tr-sm' 
            : 'bg-white text-zinc-900 border border-zinc-200 rounded-tl-sm shadow-sm'
        }`}
      >
        <div className="whitespace-pre-wrap break-words text-sm">{message.content}</div>
      </div>
      <div className={`text-[10px] font-medium text-zinc-400 mt-1 ${isOwn ? 'mr-1' : 'ml-1'}`}>
        {format(new Date(message.created_at), 'h:mm a')}
      </div>
    </div>
  );
}
