import { Link } from 'react-router';
import { Pencil, Trash2, Users } from 'lucide-react';
import { Button, buttonVariants } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { Card, CardContent, CardFooter } from '@/components/ui/card';
import RecipeImage from './RecipeImage';
import TagBadge from '../tags/TagBadge';
import type { Recipe } from '../../types';

interface RecipeCardProps extends Recipe {
  onDelete: (id: number) => void;
}

export default function RecipeCard({
  id,
  name,
  description,
  servings,
  imageUrl,
  tags,
  onDelete,
}: RecipeCardProps) {
  const handleDelete = () => {
    onDelete(id);
  };

  return (
    <Card
      data-testid='recipe'
      className='group gap-0 overflow-hidden pt-0 transition-shadow hover:shadow-lg'
    >
      <Link to={`/recipes/${id}`} tabIndex={-1} aria-hidden>
        <RecipeImage
          name={name}
          imageUrl={imageUrl}
          className='aspect-[4/3] w-full transition-transform duration-300 group-hover:scale-[1.03]'
        />
      </Link>
      <CardContent className='flex flex-1 flex-col gap-2 pt-4'>
        <h2 className='font-heading text-lg leading-tight font-semibold'>
          <Link to={`/recipes/${id}`} className='hover:text-primary'>
            {name}
          </Link>
        </h2>
        <p className='line-clamp-2 text-sm text-muted-foreground'>
          {description}
        </p>
        {tags.length > 0 && (
          <div className='flex flex-wrap gap-1'>
            {tags.map((tag) => (
              <TagBadge key={tag.id} name={tag.name} />
            ))}
          </div>
        )}
      </CardContent>
      <CardFooter className='mt-4 justify-between py-2'>
        <span className='flex items-center gap-1 text-sm text-muted-foreground'>
          <Users className='size-4' aria-hidden /> {servings} porties
        </span>
        <div className='flex gap-1'>
          <Link
            to={`/recipes/edit/${id}`}
            className={cn(buttonVariants({ variant: 'ghost', size: 'icon' }))}
            aria-label={`Bewerk ${name}`}
          >
            <Pencil />
          </Link>
          <Button
            variant='ghost'
            size='icon'
            onClick={handleDelete}
            aria-label={`Verwijder ${name}`}
          >
            <Trash2 />
          </Button>
        </div>
      </CardFooter>
    </Card>
  );
}
