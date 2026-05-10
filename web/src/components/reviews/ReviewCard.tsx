import { Review, Comment } from '@/lib/reviews';
import { StarRating } from './StarRating';
import { formatDistanceToNow } from 'date-fns';
import { MessageSquare } from 'lucide-react';
import { useState } from 'react';
import { CommentInput } from './CommentInput';
import { CommentThread } from './CommentThread';

interface ReviewCardProps {
  review: Review;
  comments: Comment[];
  currentUserUid?: string;
  serviceOwnerUid: string;
  canComment: boolean;
  onPostComment: (reviewId: string, body: string, parentId?: string | null) => Promise<void>;
  onDeleteComment: (commentId: string) => Promise<void>;
}

export function ReviewCard({ 
  review, 
  comments, 
  currentUserUid, 
  serviceOwnerUid,
  canComment, 
  onPostComment,
  onDeleteComment
}: ReviewCardProps) {
  const [showCommentForm, setShowCommentForm] = useState(false);

  const handleCommentSubmit = async (body: string) => {
    await onPostComment(review.review_id, body, null);
    setShowCommentForm(false);
  };

  const handleReplySubmit = async (body: string, parentId: string) => {
    await onPostComment(review.review_id, body, parentId);
  };

  const getInitial = (name?: string) => name ? name.charAt(0).toUpperCase() : '?';

  return (
    <div className="bg-white rounded-3xl p-6 border border-zinc-200 shadow-sm">
      <div className="flex justify-between items-start mb-4">
        <div className="flex gap-4">
          <div className="h-10 w-10 shrink-0 rounded-full bg-zinc-100 flex items-center justify-center font-black text-zinc-400 text-lg">
            {getInitial(review.sme_profile?.company_name)}
          </div>
          <div>
            <div className="font-bold text-zinc-900">{review.sme_profile?.company_name}</div>
            <div className="flex items-center gap-2 mt-0.5">
              <StarRating rating={review.rating} size="sm" />
              <span className="text-xs font-bold text-zinc-400">
                {formatDistanceToNow(new Date(review.created_at), { addSuffix: true })}
              </span>
            </div>
          </div>
        </div>
      </div>
      
      <p className="text-zinc-700 leading-relaxed text-sm mb-4">
        {review.body}
      </p>

      <div className="flex items-center gap-4">
        <button 
          onClick={() => setShowCommentForm(!showCommentForm)}
          className="text-xs font-bold text-zinc-500 hover:text-primary flex items-center gap-1.5 transition-colors"
        >
          <MessageSquare className="h-4 w-4" /> 
          {comments.length > 0 ? `${comments.length} Comments` : 'Add Comment'}
        </button>
      </div>

      {showCommentForm && canComment && (
        <CommentInput 
          onSubmit={handleCommentSubmit}
          onCancel={() => setShowCommentForm(false)}
        />
      )}

      <CommentThread 
        comments={comments}
        currentUserUid={currentUserUid}
        serviceOwnerUid={serviceOwnerUid}
        onReply={handleReplySubmit}
        onDelete={onDeleteComment}
        canComment={canComment}
      />
    </div>
  );
}
