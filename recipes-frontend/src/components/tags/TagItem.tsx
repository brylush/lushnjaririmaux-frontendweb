import { useState } from 'react';
import { Pencil, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import TagForm, { type TagFormValues } from './TagForm';
import TagBadge from './TagBadge';
import type { Tag } from '../../types';

interface TagItemProps extends Tag {
  onSave: (id: number, values: TagFormValues) => Promise<boolean>;
  onDelete: (id: number) => void;
}

export default function TagItem({ id, name, onSave, onDelete }: TagItemProps) {
  // lokale state: enkel deze rij weet of ze in bewerkmodus staat
  const [isEditing, setIsEditing] = useState(false);

  if (isEditing) {
    return (
      <li className='py-3'>
        <TagForm
          initialName={name}
          submitLabel='Opslaan'
          onSave={async (values) => {
            const saved = await onSave(id, values);
            if (saved) setIsEditing(false);
            return saved;
          }}
          onCancel={() => setIsEditing(false)}
        />
      </li>
    );
  }

  return (
    <li data-testid='tag' className='flex items-center justify-between gap-2 py-2'>
      <TagBadge name={name} />
      <div className='flex gap-1'>
        <Button
          variant='ghost'
          size='icon'
          onClick={() => setIsEditing(true)}
          aria-label={`Bewerk ${name}`}
        >
          <Pencil />
        </Button>
        <Button
          variant='ghost'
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
