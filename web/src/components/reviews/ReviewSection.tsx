import { useState } from 'react';
import { Review, Comment, submitReview, submitComment, deleteComment } from '@/lib/reviews';
import { ReviewCard } from './ReviewCard';
import { StarRating } from './StarRating';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Loader2, MessageSquareHeart } from 'lucide-react';
import { toast } from 'sonner';

interface ReviewSectionProps {
  serviceId: string;
  serviceOwnerUid: string;
  reviews: Review[];
  comments: Comment[];
  currentUserUid?: string;
  currentUserRole?: string;
  onReviewAdded: () => void;
}

export function ReviewSection({ 
  serviceId, 
  serviceOwnerUid,
  reviews, 
  comments, 
  currentUserUid, 
  currentUserRole,
  onReviewAdded 
}: ReviewSectionProps) {
  const [isWriting, setIsWriting] = useState(false);
  const [rating, setRating] = useState(0);
  const [body, setBody] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const existingReview = reviews.find(r => r.sme_uid === currentUserUid);
  
  const handleWriteClick = () => {
    if (existingReview) {
      setRating(existingReview.rating);
      setBody(existingReview.body);
    } else {
      setRating(0);
      setBody("");
    }
    setIsWriting(true);
  };

  const handleSubmitReview = async () => {
    if (rating === 0) {
      toast.error("Please select a rating");
      return;
    }
    if (!body.trim()) {
      toast.error("Please write a review");
      return;
    }

    try {
      setIsSubmitting(true);
      await submitReview(serviceId, currentUserUid!, rating, body);
      toast.success(existingReview ? "Review updated!" : "Review submitted!");
      setIsWriting(false);
      onReviewAdded(); // Refresh data
    } catch (error: any) {
      toast.error(error.message || "Failed to submit review");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handlePostComment = async (reviewId: string, text: string, parentId?: string | null) => {
    if (!currentUserUid) return;
    try {
      await submitComment(reviewId, currentUserUid, text, parentId || null);
      toast.success("Comment posted");
      onReviewAdded(); // Refresh data
    } catch (error: any) {
      toast.error(error.message || "Failed to post comment");
    }
  };

  const handleDeleteComment = async (commentId: string) => {
    try {
      await deleteComment(commentId);
      toast.success("Comment deleted");
      onReviewAdded();
    } catch (error: any) {
      toast.error("Failed to delete comment");
    }
  };

  const averageRating = reviews.length > 0 
    ? (reviews.reduce((acc, r) => acc + r.rating, 0) / reviews.length).toFixed(1) 
    : 0;

  const canComment = !!currentUserUid && (currentUserRole === 'SME' || currentUserUid === serviceOwnerUid);
  const canReview = currentUserRole === 'SME';

  return (
    <div className="mt-16 pt-12 border-t border-zinc-200">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 mb-8">
        <div>
          <h2 className="text-2xl font-black text-zinc-900 mb-2">Reviews</h2>
          <div className="flex items-center gap-3">
            <StarRating rating={Number(averageRating)} size="lg" />
            <div className="text-xl font-bold text-zinc-900">{averageRating}</div>
            <div className="text-sm font-medium text-zinc-500">({reviews.length} reviews)</div>
          </div>
        </div>

        {canReview && !isWriting && (
          <Button 
            onClick={handleWriteClick} 
            className="rounded-xl shadow-md text-white hover:scale-105 transition-transform"
            style={{ background: "var(--gradient-hero)" }}
          >
            {existingReview ? "Edit Your Review" : "Write a Review"}
          </Button>
        )}
      </div>

      {isWriting && (
        <div className="bg-zinc-50 rounded-3xl p-6 border border-zinc-200 mb-8 animate-in fade-in slide-in-from-top-4">
          <h3 className="font-bold text-zinc-900 mb-4">{existingReview ? "Edit Review" : "Write a Review"}</h3>
          <div className="mb-4">
            <label className="block text-sm font-bold text-zinc-600 mb-2">Rating</label>
            <StarRating rating={rating} interactive onChange={setRating} size="lg" />
          </div>
          <div className="mb-4">
            <label className="block text-sm font-bold text-zinc-600 mb-2">Your Review</label>
            <Textarea 
              value={body}
              onChange={(e) => setBody(e.target.value)}
              placeholder="Share your experience working with this provider..."
              className="min-h-[120px] bg-white resize-none"
              disabled={isSubmitting}
            />
          </div>
          <div className="flex gap-3">
            <Button 
              onClick={handleSubmitReview} 
              disabled={isSubmitting || rating === 0 || !body.trim()}
              className="text-white"
              style={{ background: "var(--gradient-hero)" }}
            >
              {isSubmitting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
              {existingReview ? "Update Review" : "Submit Review"}
            </Button>
            <Button variant="ghost" onClick={() => setIsWriting(false)} disabled={isSubmitting}>
              Cancel
            </Button>
          </div>
        </div>
      )}

      {reviews.length > 0 ? (
        <div className="space-y-6">
          {reviews.map(review => (
            <ReviewCard
              key={review.review_id}
              review={review}
              comments={comments.filter(c => c.review_id === review.review_id)}
              currentUserUid={currentUserUid}
              serviceOwnerUid={serviceOwnerUid}
              canComment={canComment}
              onPostComment={handlePostComment}
              onDeleteComment={handleDeleteComment}
            />
          ))}
        </div>
      ) : (
        <div className="text-center py-12 bg-zinc-50 rounded-3xl border-2 border-dashed border-zinc-200">
          <MessageSquareHeart className="mx-auto h-12 w-12 text-zinc-300 mb-3" />
          <h3 className="font-bold text-zinc-900">No reviews yet</h3>
          <p className="text-sm text-zinc-500 mt-1">Be the first to review this service.</p>
        </div>
      )}
    </div>
  );
}
