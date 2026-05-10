import { createFileRoute, Outlet, useNavigate, useRouterState } from '@tanstack/react-router';
import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { Conversation, fetchConversations } from '@/lib/chat';
import { ConversationList } from '@/components/chat/ConversationList';
import { Loader2, MessageSquare } from 'lucide-react';

export const Route = createFileRoute('/chat')({
  component: ChatLayout,
});

function ChatLayout() {
  const [session, setSession] = useState<any>(null);
  const [role, setRole] = useState<string>("");
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const navigate = useNavigate();
  const routerState = useRouterState();
  const isIndex = routerState.location.pathname === '/chat' || routerState.location.pathname === '/chat/';
  
  const match = routerState.location.pathname.match(/\/chat\/([^\/]+)/);
  const activeId = match ? match[1] : null;

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (!session) {
        navigate({ to: '/login' });
        return;
      }
      setSession(session);
      supabase.from('users').select('role').eq('uid', session.user.id).single().then(({ data }) => {
        if (data) {
          setRole(data.role);
        }
      });
    });
  }, [navigate]);

  useEffect(() => {
    if (session && role) {
      loadConversations();
      
      const channel = supabase.channel('global-messages')
        .on('postgres_changes', {
          event: 'INSERT',
          schema: 'public',
          table: 'messages'
        }, () => {
          loadConversations();
        })
        .subscribe();

      return () => {
        supabase.removeChannel(channel);
      };
    }
  }, [session, role]);

  const loadConversations = async () => {
    try {
      const convs = await fetchConversations(session.user.id, role);
      setConversations(convs);
    } catch (error) {
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading || !session) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-zinc-50">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="min-h-[calc(100vh-64px)] bg-zinc-50 flex items-center justify-center p-0 sm:p-6">
      <div className="w-full h-[calc(100vh-64px)] sm:h-[800px] max-w-6xl sm:max-h-[85vh] bg-white sm:rounded-3xl shadow-xl border-x sm:border border-zinc-200 overflow-hidden flex">
        {/* Sidebar */}
        <div className={`w-full md:w-[350px] flex-col border-r border-zinc-200 bg-white z-10 shrink-0 ${!isIndex ? 'hidden md:flex' : 'flex'}`}>
          <div className="h-16 border-b border-zinc-200 flex items-center px-6">
            <h1 className="text-xl font-black text-zinc-900 flex items-center gap-2">
              <MessageSquare className="h-5 w-5 text-primary" />
              Messages
            </h1>
          </div>
          <ConversationList 
            conversations={conversations} 
            activeId={activeId} 
            onSelect={(id) => navigate({ to: `/chat/${id}` })} 
            currentUserUid={session.user.id}
          />
        </div>

        {/* Main Content */}
        <div className={`flex-1 flex-col bg-zinc-50/50 ${isIndex ? 'hidden md:flex' : 'flex'}`}>
          <Outlet context={{ currentUserUid: session.user.id, role, refreshConversations: loadConversations }} />
        </div>
      </div>
    </div>
  );
}
