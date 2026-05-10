import { createFileRoute, useNavigate } from '@tanstack/react-router';
import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { Message, fetchMessages, sendMessage, markMessagesAsRead } from '@/lib/chat';
import { MessageThread } from '@/components/chat/MessageThread';
import { MessageInput } from '@/components/chat/MessageInput';
import { ChevronLeft } from 'lucide-react';

export const Route = createFileRoute('/chat/$conversationId')({
  component: ConversationView,
});

function ConversationView() {
  const { conversationId } = Route.useParams();
  const { currentUserUid, refreshConversations } = Route.useRouteContext() as any;
  const navigate = useNavigate();
  
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadMessages();
    markAsRead();

    const channel = supabase.channel(`conversation:${conversationId}`)
      .on('postgres_changes', {
        event: 'INSERT',
        schema: 'public',
        table: 'messages',
        filter: `conversation_id=eq.${conversationId}`
      }, (payload) => {
        setMessages(prev => {
          // avoid duplicates if we optimistically appended
          if (prev.some(m => m.message_id === payload.new.message_id)) return prev;
          return [...prev, payload.new as Message];
        });
        markAsRead();
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [conversationId]);

  const loadMessages = async () => {
    try {
      setIsLoading(true);
      const msgs = await fetchMessages(conversationId);
      setMessages(msgs);
    } catch (error) {
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  };

  const markAsRead = async () => {
    try {
      await markMessagesAsRead(conversationId, currentUserUid);
      if (refreshConversations) refreshConversations();
    } catch (error) {
      console.error("Failed to mark read");
    }
  };

  const handleSend = async (content: string) => {
    try {
      const newMsg = await sendMessage(conversationId, currentUserUid, content);
      setMessages(prev => [...prev, newMsg]); // Optimistic ui
    } catch (error) {
      console.error(error);
    }
  };

  return (
    <div className="flex-1 flex flex-col h-full overflow-hidden bg-white">
      <div className="h-16 border-b border-zinc-200 flex items-center px-4 shrink-0 bg-white">
        <button 
          onClick={() => navigate({ to: '/chat' })}
          className="md:hidden mr-3 h-10 w-10 flex items-center justify-center rounded-full hover:bg-zinc-100 text-zinc-500"
        >
          <ChevronLeft className="h-6 w-6" />
        </button>
        <div className="font-bold text-zinc-900">Conversation</div>
      </div>
      
      <MessageThread 
        messages={messages} 
        currentUserUid={currentUserUid} 
        isLoading={isLoading} 
      />
      
      <MessageInput onSend={handleSend} />
    </div>
  );
}
