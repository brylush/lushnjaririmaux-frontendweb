import { useRef } from 'react';
import useSWRMutation from 'swr/mutation';
import { toast } from 'sonner';
import { ImagePlus, Trash2 } from 'lucide-react';
import { deleteImage, uploadImage } from '../../api';
import Error from '../Error';
import { Button } from '@/components/ui/button';

// zelfde grenzen als de API (FileTypeValidator en 5 MB in RecipeController)
const ACCEPTED_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const MAX_SIZE = 5 * 1024 * 1024;

interface ImageUploadProps {
  recipeId: number;
  hasImage: boolean;
}

export default function ImageUpload({ recipeId, hasImage }: ImageUploadProps) {
  // het echte file-input is verborgen achter een mooiere knop
  const inputRef = useRef<HTMLInputElement>(null);

  // zelfde sleutel als RecipeDetail: na de mutatie haalt SWR het recept opnieuw op
  const key = `recipes/${recipeId}`;
  const {
    trigger: upload,
    isMutating: uploading,
    error: uploadError,
  } = useSWRMutation(key, uploadImage);
  const {
    trigger: remove,
    isMutating: removing,
    error: removeError,
  } = useSWRMutation(key, deleteImage);

  const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    // zelfde bestand opnieuw kiezen moet ook een change geven
    e.target.value = '';
    if (!file) return;

    // snelle controle in de browser; de API controleert het bestand zelf nog eens
    if (!ACCEPTED_TYPES.includes(file.type)) {
      toast.error('Kies een JPEG-, PNG- of WebP-afbeelding');
      return;
    }
    if (file.size > MAX_SIZE) {
      toast.error('De foto mag maximaal 5 MB groot zijn');
      return;
    }

    await upload(file, {
      throwOnError: false,
      onSuccess: () => toast.success('Foto opgeslagen'),
    });
  };

  const handleRemove = async () => {
    await remove(undefined, {
      throwOnError: false,
      onSuccess: () => toast.success('Foto verwijderd'),
    });
  };

  return (
    <div className='space-y-2'>
      <Error error={uploadError ?? removeError} />
      <input
        ref={inputRef}
        type='file'
        accept={ACCEPTED_TYPES.join(',')}
        className='hidden'
        data-testid='image-input'
        onChange={handleFile}
      />
      <div className='flex flex-wrap gap-2'>
        <Button
          variant='secondary'
          size='sm'
          disabled={uploading}
          onClick={() => inputRef.current?.click()}
        >
          <ImagePlus /> {uploading ? 'Uploaden…' : hasImage ? 'Foto wijzigen' : 'Foto toevoegen'}
        </Button>
        {hasImage && (
          <Button
            variant='ghost'
            size='sm'
            disabled={removing}
            onClick={handleRemove}
          >
            <Trash2 /> Foto verwijderen
          </Button>
        )}
      </div>
    </div>
  );
}
