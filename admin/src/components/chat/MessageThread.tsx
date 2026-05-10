import { useEffect, useRef } from 'react';
import { Message } from '@/lib/chat';
import { MessageBubble } from './MessageBubble';
import { Loader2 } from 'lucide-react';
import { format, isSameDay } from 'date-fns';

interface MessageThreadProps {
  messages: Message[];
  currentUserUid: string;
  isLoading: boolean;
}

export function MessageThread({ messages, currentUserUid, isLoading }: MessageThreadProps) {
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  if (isLoading) {
    return (
      <div className="flex-1 flex items-center justify-center bg-zinc-50/50">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (messages.length === 0) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center bg-zinc-50/50 p-8 text-center">
        <div className="h-16 w-16 bg-white border border-zinc-200 rounded-full flex items-center justify-center mb-4 shadow-sm">
          <span className="text-2xl">👋</span>
        </div>
        <h3 className="font-bold text-zinc-900">Say hello!</h3>
        <p className="text-sm text-zinc-500 mt-1 max-w-[250px]">
          Start the conversation by sending a message below.
        </p>
      </div>
    );
  }

  return (
    <div className="flex-1 overflow-y-auto p-4 sm:p-6 bg-zinc-50/50 flex flex-col">
      <div className="mt-auto">
        {messages.map((msg, idx) => {
          const prevMsg = messages[idx - 1];
          const showDate = !prevMsg || !isSameDay(new Date(msg.created_at), new Date(prevMsg.created_at));

          return (
            <div key={msg.message_id}>
              {showDate && (
                <div className="flex justify-center my-6">
                  <div className="bg-zinc-100 text-zinc-500 text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wider">
                    {format(new Date(msg.created_at), 'MMMM d, yyyy')}
                  </div>
                </div>
              )}
              <MessageBubble message={msg} isOwn={msg.sender_uid === currentUserUid} />
            </div>
          );
        })}
        <div ref={bottomRef} />
      </div>
    </div>
  );
}
