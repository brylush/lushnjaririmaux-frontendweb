import { Link } from 'react-router';
import { Pencil, Trash2 } from 'lucide-react';
import { Button, buttonVariants } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import type { Ingredient } from '../../types';

interface IngredientItemProps extends Ingredient {
  onDelete: (id: number) => void;
}

export default function IngredientItem({
  id,
  name,
  onDelete,
}: IngredientItemProps) {
  return (
    <li className='flex items-center justify-between gap-2 py-2'>
      <span>{name}</span>
      <div className='flex gap-1'>
        <Link
          to={`/ingredients/edit/${id}`}
          className={cn(buttonVariants({ variant: 'outline', size: 'icon' }))}
          aria-label={`Bewerk ${name}`}
        >
          <Pencil />
        </Link>
        <Button
          variant='outline'
          size='icon'
          onClick={() => onDelete(id)}
          aria-label={`Verwijder ${name}`}
        >
          <Trash2 />
        </Button>
      </div>
    </li>
  );
}
