import { createFileRoute, useNavigate } from '@tanstack/react-router';
import { useEffect, useState } from 'react';
import { adminSupabase } from '@/lib/adminAuth';
import { Message, fetchMessages, sendMessage } from '@/lib/chat';
import { MessageThread } from '@/components/chat/MessageThread';
import { MessageInput } from '@/components/chat/MessageInput';
import { ChevronLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';

export const Route = createFileRoute('/admin/chat/$conversationId')({
  component: AdminChatDetails,
});

function AdminChatDetails() {
  const { conversationId } = Route.useParams();
  const { currentUserUid, role, refreshConversations } = Route.useRouteContext() as any;
  const navigate = useNavigate();
  
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadMessages();

    const channel = adminSupabase.channel(`conversation:${conversationId}`)
      .on('postgres_changes', {
        event: 'INSERT',
        schema: 'public',
        table: 'messages',
        filter: `conversation_id=eq.${conversationId}`
      }, (payload) => {
        setMessages(prev => {
          if (prev.some(m => m.message_id === payload.new.message_id)) return prev;
          return [...prev, payload.new as Message];
        });
      })
      .subscribe();

    return () => {
      adminSupabase.removeChannel(channel);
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

  const handleSend = async (content: string) => {
    try {
      await sendMessage(conversationId, currentUserUid, content);
      if (refreshConversations) refreshConversations();
    } catch (error) {
      console.error(error);
      throw error;
    }
  };

  return (
    <div className="flex-1 flex flex-col h-full bg-zinc-50/50">
      {/* Mobile header */}
      <div className="md:hidden h-16 border-b border-zinc-200 bg-white flex items-center px-4 shrink-0">
        <Button variant="ghost" size="icon" onClick={() => navigate({ to: '/admin/chat' })}>
          <ChevronLeft className="h-5 w-5" />
        </Button>
        <span className="ml-2 font-bold text-zinc-900">Conversation</span>
      </div>

      <MessageThread 
        messages={messages} 
        currentUserUid={currentUserUid} 
        isLoading={isLoading} 
      />
      
      <MessageInput onSend={handleSend} disabled={isLoading} />
    </div>
  );
}
