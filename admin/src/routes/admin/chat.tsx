import { createFileRoute, Outlet, useNavigate, useRouterState } from '@tanstack/react-router';
import { useEffect, useState } from 'react';
import { adminSupabase } from '@/lib/adminAuth';
import { Conversation, fetchConversations } from '@/lib/chat';
import { ConversationList } from '@/components/chat/ConversationList';
import { Loader2, MessageSquare } from 'lucide-react';

export const Route = createFileRoute('/admin/chat')({
  component: AdminChatLayout,
});

function ChatLayout() {
  const [session, setSession] = useState<any>(null);
  const [role, setRole] = useState<string>("");
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const navigate = useNavigate();
  const routerState = useRouterState();
  
  // Adjusted path matching for admin chat
  const isIndex = routerState.location.pathname === '/admin/chat' || routerState.location.pathname === '/admin/chat/';
  const match = routerState.location.pathname.match(/\/admin\/chat\/([^\/]+)/);
  const activeId = match ? match[1] : null;

  useEffect(() => {
    adminSupabase.auth.getSession().then(({ data: { session } }) => {
      if (!session) {
        navigate({ to: '/admin/login' });
        return;
      }
      setSession(session);
      adminSupabase.from('users').select('role').eq('uid', session.user.id).single().then(({ data }) => {
        if (data) {
          setRole(data.role);
        }
      });
    });
  }, [navigate]);

  useEffect(() => {
    if (session && role) {
      loadConversations();
      
      const channel = adminSupabase.channel('global-messages')
        .on('postgres_changes', {
          event: 'INSERT',
          schema: 'public',
          table: 'messages'
        }, () => {
          loadConversations();
        })
        .subscribe();

      return () => {
        adminSupabase.removeChannel(channel);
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
      <div className="min-h-[60vh] flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="h-[calc(100vh-64px)] bg-zinc-50 flex items-center justify-center p-0 sm:p-6">
      <div className="w-full h-full max-w-7xl bg-white sm:rounded-3xl shadow-xl border-x sm:border border-zinc-200 overflow-hidden flex">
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
            onSelect={(id) => navigate({ to: `/admin/chat/${id}` })} 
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

function AdminChatLayout() {
    return <ChatLayout />;
}
