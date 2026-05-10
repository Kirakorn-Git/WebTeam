import { createFileRoute } from '@tanstack/react-router';
import { MessageSquare } from 'lucide-react';

export const Route = createFileRoute('/chat/')({
  component: ChatEmptyState,
});

function ChatEmptyState() {
  return (
    <div className="flex-1 flex flex-col items-center justify-center bg-zinc-50/50 p-8 text-center h-full">
      <div className="h-20 w-20 bg-white border border-zinc-200 rounded-full flex items-center justify-center mx-auto mb-4 shadow-sm">
        <MessageSquare className="h-8 w-8 text-zinc-300" />
      </div>
      <h2 className="text-xl font-bold text-zinc-900 mb-2">Your Messages</h2>
      <p className="text-zinc-500">Select a conversation from the sidebar to start chatting.</p>
    </div>
  );
}
