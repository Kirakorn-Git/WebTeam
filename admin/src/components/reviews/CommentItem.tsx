import { Comment } from '@/lib/reviews';
import { formatDistanceToNow } from 'date-fns';
import { Button } from '@/components/ui/button';
import { Trash2, Reply } from 'lucide-react';
import { useState } from 'react';
import { CommentInput } from './CommentInput';

interface CommentItemProps {
  comment: Comment;
  replies: Comment[];
  currentUserUid?: string;
  canReply: boolean;
  canDelete: boolean;
  onReply: (body: string, parentId: string) => Promise<void>;
  onDelete: (commentId: string) => Promise<void>;
  isReply?: boolean;
}

export function CommentItem({ 
  comment, 
  replies, 
  currentUserUid, 
  canReply, 
  canDelete, 
  onReply, 
  onDelete,
  isReply = false
}: CommentItemProps) {
  const [showReplyForm, setShowReplyForm] = useState(false);
  const isDeleted = !!comment.deleted_at;

  const handleReplySubmit = async (body: string) => {
    // If we are already a reply, we shouldn't allow deeper nesting, 
    // but the CommentThread enforces this by passing canReply=false to replies.
    await onReply(body, comment.comment_id);
    setShowReplyForm(false);
  };

  const getInitial = (name?: string) => name ? name.charAt(0).toUpperCase() : '?';

  return (
    <div className="mt-4 flex gap-3">
      {/* Avatar */}
      <div className={`shrink-0 rounded-full bg-zinc-100 flex items-center justify-center font-bold text-zinc-500 ${isReply ? 'h-6 w-6 text-xs' : 'h-8 w-8 text-sm'}`}>
        {isDeleted ? '-' : getInitial(comment.author_profile?.name)}
      </div>

      <div className="flex-1">
        <div className="bg-zinc-50 border border-zinc-100 rounded-2xl rounded-tl-none p-3 px-4">
          <div className="flex items-center justify-between gap-4 mb-1">
            <div className="font-bold text-sm text-zinc-900">
              {isDeleted ? '[Deleted User]' : comment.author_profile?.name}
              {!isDeleted && comment.author_profile?.role === 'tn' && (
                <span className="ml-2 text-[10px] uppercase tracking-wider bg-primary/10 text-primary px-1.5 py-0.5 rounded font-bold">Owner</span>
              )}
            </div>
            <div className="text-xs text-zinc-400 shrink-0">
              {formatDistanceToNow(new Date(comment.created_at), { addSuffix: true })}
            </div>
          </div>
          
          <div className={`text-sm ${isDeleted ? 'text-zinc-400 italic' : 'text-zinc-700'}`}>
            {isDeleted ? "[This comment was removed]" : comment.body}
          </div>
        </div>

        <div className="flex items-center gap-4 mt-1.5 px-2">
          {!isDeleted && canReply && (
            <button 
              onClick={() => setShowReplyForm(!showReplyForm)}
              className="text-xs font-bold text-zinc-500 hover:text-primary flex items-center gap-1"
            >
              <Reply className="h-3 w-3" /> Reply
            </button>
          )}
          {!isDeleted && canDelete && (
            <button 
              onClick={() => onDelete(comment.comment_id)}
              className="text-xs font-bold text-zinc-400 hover:text-destructive flex items-center gap-1"
            >
              <Trash2 className="h-3 w-3" /> Delete
            </button>
          )}
        </div>

        {showReplyForm && (
          <div className="mt-2 ml-2">
            <CommentInput 
              onSubmit={handleReplySubmit} 
              onCancel={() => setShowReplyForm(false)} 
              placeholder={`Replying to ${comment.author_profile?.name}...`}
            />
          </div>
        )}

        {/* Replies */}
        {replies.length > 0 && (
          <div className="mt-2 space-y-2 border-l-2 border-zinc-100 pl-4">
            {replies.map(reply => (
              <CommentItem
                key={reply.comment_id}
                comment={reply}
                replies={[]} // Enforce 2 levels: no replies to replies
                currentUserUid={currentUserUid}
                canReply={false} // Enforce 2 levels
                canDelete={canDelete || currentUserUid === reply.author_uid}
                onReply={onReply}
                onDelete={onDelete}
                isReply={true}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
