import { Comment } from '@/lib/reviews';
import { CommentItem } from './CommentItem';

interface CommentThreadProps {
  comments: Comment[];
  currentUserUid?: string;
  serviceOwnerUid: string;
  onReply: (body: string, parentId: string) => Promise<void>;
  onDelete: (commentId: string) => Promise<void>;
  canComment: boolean;
}

export function CommentThread({ comments, currentUserUid, serviceOwnerUid, onReply, onDelete, canComment }: CommentThreadProps) {
  // Group comments into top-level and replies
  const topLevelComments = comments.filter(c => !c.parent_id);
  const replies = comments.filter(c => c.parent_id);

  // Group replies by parent_id
  const repliesByParent = replies.reduce((acc, reply) => {
    // If a reply somehow has a parent_id that is also a reply (which we prevent on insert),
    // we should flatten it to the top-level parent. For simplicity, we just group by parent_id.
    const pid = reply.parent_id!;
    if (!acc[pid]) acc[pid] = [];
    acc[pid].push(reply);
    return acc;
  }, {} as Record<string, Comment[]>);

  if (comments.length === 0) return null;

  return (
    <div className="mt-4 pt-4 border-t border-zinc-100">
      <h4 className="text-xs font-bold uppercase tracking-widest text-zinc-400 mb-2">Comments</h4>
      <div className="space-y-1">
        {topLevelComments.map(comment => (
          <CommentItem
            key={comment.comment_id}
            comment={comment}
            replies={repliesByParent[comment.comment_id] || []}
            currentUserUid={currentUserUid}
            canReply={canComment}
            canDelete={currentUserUid === comment.author_uid || currentUserUid === serviceOwnerUid}
            onReply={onReply}
            onDelete={onDelete}
          />
        ))}
      </div>
    </div>
  );
}
