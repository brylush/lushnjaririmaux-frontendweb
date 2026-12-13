import { Link } from 'react-router';
import { Pencil, Trash2 } from 'lucide-react';
import { Button, buttonVariants } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import type { Recipe } from '../../types';

interface RecipeCardProps extends Recipe {
  onDelete: (id: number) => void;
}

export default function RecipeCard({
  id,
  name,
  description,
  servings,
  onDelete,
}: RecipeCardProps) {
  const handleDelete = () => {
    onDelete(id);
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>
          <Link to={`/recipes/${id}`} className='hover:underline'>
            {name}
          </Link>
        </CardTitle>
        <CardDescription>{description}</CardDescription>
        <CardAction className='flex gap-1'>
          <Link
            to={`/recipes/edit/${id}`}
            className={cn(buttonVariants({ variant: 'outline', size: 'icon' }))}
            aria-label={`Bewerk ${name}`}
          >
            <Pencil />
          </Link>
          <Button
            variant='outline'
            size='icon'
            onClick={handleDelete}
            aria-label={`Verwijder ${name}`}
          >
            <Trash2 />
          </Button>
        </CardAction>
      </CardHeader>
      <CardContent>
        <p className='text-sm'>{servings} porties</p>
      </CardContent>
    </Card>
  );
}
