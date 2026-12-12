import { Link } from 'react-router';
import { Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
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
        <CardAction>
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
