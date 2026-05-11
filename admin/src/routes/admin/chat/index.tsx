import { createFileRoute } from '@tanstack/react-router';
import { MessageSquare } from 'lucide-react';

export const Route = createFileRoute('/admin/chat/')({
  component: AdminChatIndex,
});

function AdminChatIndex() {
  return (
    <div className="flex-1 flex flex-col items-center justify-center p-8 text-center text-zinc-500">
      <div className="w-16 h-16 rounded-full bg-zinc-100 flex items-center justify-center mb-4">
        <MessageSquare className="w-8 h-8 text-zinc-300" />
      </div>
      <h2 className="text-xl font-bold text-zinc-900">Your Messages</h2>
      <p className="mt-2 max-w-xs mx-auto">
        Select a conversation from the list to start chatting with SMEs or Trainees.
      </p>
    </div>
  );
}
