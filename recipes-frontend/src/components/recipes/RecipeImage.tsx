import { CookingPot } from 'lucide-react';
import { cn } from '@/lib/utils';

interface RecipeImageProps {
  name: string;
  imageUrl: string | null;
  className?: string;
}

// foto van het recept, of een neutrale placeholder als er (nog) geen is
export default function RecipeImage({
  name,
  imageUrl,
  className,
}: RecipeImageProps) {
  if (!imageUrl) {
    return (
      <div
        className={cn(
          'flex items-center justify-center bg-gradient-to-br from-primary/15 to-accent text-primary/60',
          className,
        )}
      >
        <CookingPot className='size-12' aria-hidden />
      </div>
    );
  }

  return (
    <img
      src={imageUrl}
      alt={name}
      loading='lazy'
      className={cn('object-cover', className)}
    />
  );
}
