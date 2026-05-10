import { Star } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useState } from 'react';

interface StarRatingProps {
  rating: number;
  max?: number;
  interactive?: boolean;
  onChange?: (rating: number) => void;
  className?: string;
  size?: 'sm' | 'md' | 'lg';
}

export function StarRating({ rating, max = 5, interactive = false, onChange, className, size = 'md' }: StarRatingProps) {
  const [hoverRating, setHoverRating] = useState(0);

  const sizeClasses = {
    sm: 'h-4 w-4',
    md: 'h-5 w-5',
    lg: 'h-8 w-8'
  };

  const handleMouseEnter = (index: number) => {
    if (interactive) setHoverRating(index);
  };

  const handleMouseLeave = () => {
    if (interactive) setHoverRating(0);
  };

  const handleClick = (index: number) => {
    if (interactive && onChange) onChange(index);
  };

  const displayRating = hoverRating > 0 ? hoverRating : rating;

  return (
    <div className={cn("flex items-center", className)} onMouseLeave={handleMouseLeave}>
      {Array.from({ length: max }).map((_, i) => {
        const val = i + 1;
        const filled = val <= displayRating;
        return (
          <Star
            key={i}
            className={cn(
              sizeClasses[size],
              "transition-colors",
              filled ? "fill-amber-400 text-amber-400" : "fill-zinc-100 text-zinc-200",
              interactive ? "cursor-pointer hover:scale-110" : ""
            )}
            onMouseEnter={() => handleMouseEnter(val)}
            onClick={() => handleClick(val)}
          />
        );
      })}
    </div>
  );
}
