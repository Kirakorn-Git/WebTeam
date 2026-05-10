import { useState, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Send, Loader2 } from 'lucide-react';

interface MessageInputProps {
  onSend: (content: string) => Promise<void>;
  disabled?: boolean;
}

export function MessageInput({ onSend, disabled }: MessageInputProps) {
  const [content, setContent] = useState("");
  const [isPending, setIsPending] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const handleSend = async () => {
    if (!content.trim() || isPending || disabled) return;
    
    try {
      setIsPending(true);
      await onSend(content.trim());
      setContent("");
      setTimeout(() => {
        if (textareaRef.current) {
          textareaRef.current.style.height = 'auto';
        }
      }, 0);
    } finally {
      setIsPending(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleInput = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setContent(e.target.value);
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 150)}px`;
    }
  };

  return (
    <div className="p-4 bg-white border-t border-zinc-200 flex items-end gap-3 z-10 relative">
      <div className="flex-1 bg-zinc-50 border border-zinc-200 rounded-2xl flex items-center px-2 py-1 focus-within:ring-2 focus-within:ring-primary/20 focus-within:border-primary transition-all shadow-inner">
        <Textarea
          ref={textareaRef}
          value={content}
          onChange={handleInput}
          onKeyDown={handleKeyDown}
          placeholder="Type a message..."
          className="min-h-[40px] max-h-[150px] border-0 focus-visible:ring-0 bg-transparent resize-none py-3 px-2 shadow-none"
          disabled={isPending || disabled}
          rows={1}
        />
      </div>
      <Button 
        onClick={handleSend} 
        disabled={!content.trim() || isPending || disabled}
        size="icon"
        className="h-12 w-12 rounded-2xl shrink-0 text-white"
        style={{ background: content.trim() && !isPending && !disabled ? "var(--gradient-hero)" : undefined }}
      >
        {isPending ? <Loader2 className="h-5 w-5 animate-spin" /> : <Send className="h-5 w-5" />}
      </Button>
    </div>
  );
}
