import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Loader2 } from 'lucide-react';

interface CommentInputProps {
  onSubmit: (body: string) => Promise<void>;
  onCancel?: () => void;
  placeholder?: string;
}

export function CommentInput({ onSubmit, onCancel, placeholder = "Write a comment..." }: CommentInputProps) {
  const [body, setBody] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async () => {
    if (!body.trim()) return;
    try {
      setIsSubmitting(true);
      await onSubmit(body);
      setBody("");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-3 mt-3">
      <Textarea
        value={body}
        onChange={(e) => setBody(e.target.value)}
        placeholder={placeholder}
        className="min-h-[80px] text-sm resize-none"
        disabled={isSubmitting}
      />
      <div className="flex items-center gap-2">
        <Button 
          size="sm" 
          onClick={handleSubmit} 
          disabled={!body.trim() || isSubmitting}
          className="bg-primary text-white"
        >
          {isSubmitting ? <Loader2 className="h-4 w-4 animate-spin mr-1" /> : null}
          Post
        </Button>
        {onCancel && (
          <Button size="sm" variant="ghost" onClick={onCancel} disabled={isSubmitting}>
            Cancel
          </Button>
        )}
      </div>
    </div>
  );
}
